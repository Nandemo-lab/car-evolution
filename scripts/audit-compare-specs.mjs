import { readdir } from 'node:fs/promises'
import { availableComparisonSpecs, compareSelection } from '../src/compare-selection.js'

const catalogCars = {
  alphard: ['ALPHARD', 'ALPHARD_G', 'ALPHARD_HYBRID', 'ALPHARD_PHEV'],
  harrier: ['HARRIER', 'HARRIER_HYBRID', 'HARRIER_PHEV'], prius: ['PRIUS', 'PRIUS_PHV'],
  rav4: ['RAV4', 'RAV4J', 'RAV4L', 'RAV4_PHV'], vellfire: ['VELLFIRE', 'VELLFIRE_HYBRID', 'VELLFIRE_PHEV'],
  yaris: ['YARIS', 'VITZ'],
  'corolla-cross': ['COROLLA_CROSS'],
}
const suzukiGradeTables = {
  hustler: ['hustler/206.pdf', '2020年1月'],
  spacia: ['palette/215.pdf', '2023年11月'],
  solio: ['wagonrsolio/207.pdf', '2020年12月'],
  'wagon-r-smile': ['wagonr/77.pdf', '2021年8月'],
}

// The UI may omit an unverified field. A populated field must describe one
// explicit catalog grade, not a whole generation or a mix of specifications.
export function validateExactSpec(spec, generation, label) {
  const errors = []
  const report = message => errors.push(`${label}: ${message}`)
  if (!/^\d{4}年\d{1,2}月\s+\S/.test(spec.grade ?? '')) report('catalog month and grade missing')
  if (!/^[A-Z0-9]+-[A-Z0-9]+(?:-[A-Z0-9]+)?$/.test(spec.code ?? '')) report('exact type code missing')
  const bareCode = (spec.code ?? '').split('-')[1]
  if (bareCode && !generation.code?.includes(bareCode) && !generation.comparisonCodes?.includes(bareCode)) report('type code differs from generation')
  if ((spec.code ?? '').split('-').length === 3 && !generation.code?.includes(spec.code) && !generation.comparisonCodes?.includes(spec.code)) report('grade-specific type differs from generation')
  const gradeYear = Number((spec.grade ?? '').match(/^\d{4}/)?.[0])
  if (Number.isFinite(gradeYear) && Number(generation.startYear) > gradeYear) report('grade predates generation')
  for (const [key, min, max] of [
    ['length', 2500, 6000], ['width', 1200, 2300], ['height', 1000, 2600],
    ['wheelbase', 1800, 4000], ['turningRadius', 3, 9], ['seats', 2, 11], ['weight', 500, 3500],
  ]) {
    if (spec[key] !== undefined && (typeof spec[key] !== 'number' || !Number.isFinite(spec[key]) || spec[key] < min || spec[key] > max)) report(`${key} out of range`)
  }
  if (!['length', 'width', 'height', 'seats'].some(key => Number.isFinite(spec[key]))) report('no verified comparable dimensions or capacity')
  for (const key of ['source', 'doorSource']) {
    if (key === 'doorSource' && spec.slidingDoors === undefined) continue
    if (key === 'doorSource' && !spec[key]) { report('sliding-door source missing'); continue }
    let url
    try { url = new URL(spec[key]) } catch { report(`${key} URL invalid`); continue }
    if (url.protocol !== 'https:' || !/^(?:(?:[a-z0-9-]+\.)*(?:toyota\.jp|global\.toyota|honda\.co\.jp|nissan\.co\.jp|autech\.co\.jp|suzuki\.co\.jp|mazda\.co\.jp|subaru\.jp|daihatsu\.co\.jp|mitsubishi-motors\.(?:co\.jp|com))|newsroom\.mazda\.com|www-asia\.nissan-cdn\.net)$/.test(url.hostname)) report(`${key} must be an official HTTPS source`)
  }
  // Catalog pages identify one model and release month. A valid Toyota URL
  // for another sibling car must never certify this grade's measurements.
  if (spec.source) {
    const catalog = /^https:\/\/toyota\.jp\/ucar\/catalog\/brand-TOYOTA\/car-([A-Z0-9_]+)\/(\d{4})(\d{2})\/\d+\/?$/.exec(spec.source)
    const slug = label.split(':')[0]
    if (slug === 'stepwgn' && spec.id === 'honda-202610-stepwgn-air-gas-ff-seven-phase-q') {
      if (spec.grade !== '2026年10月 AIR・1.5Lガソリン・FF・7人乗り' ||
          spec.code !== '5BA-RP6' || spec.drive !== 'FF' || spec.seats !== 7 ||
          spec.length !== 4800 || spec.width !== 1750 || spec.height !== 1840 ||
          spec.wheelbase !== 2890 || spec.weight !== 1710 ||
          spec.powertrain !== 'L15C 1.496L ガソリン・CVT' ||
          spec.fuelEconomy?.cycle !== 'WLTC' || spec.fuelEconomy.kmPerL !== 13.2 ||
          spec.source !== 'https://www.honda.co.jp/STEPWGN/common/pdf/stepwgn_spec_list.pdf#page=1' ||
          spec.releaseSource !== 'https://www.honda.co.jp/STEPWGN/catalog/' ||
          spec.sourceTableColumn !== 'AIR / 2WD / 5BA-RP6 / 7 / 1710kg / WLTC13.2') {
        report('Honda STEP WGN 2026 gasoline AIR FF official column differs')
      }
    }
    if (slug === 'serena' && spec.id === 'nissan-202602-serena-c28-x-gas-awd-eight') {
      if (spec.grade !== '2026年2月 X MR20DDガソリン・4WD・8人乗り（改良後標準仕様）' ||
          spec.code !== '5BA-NC28' || spec.drive !== '4WD' || spec.seats !== 8 ||
          spec.length !== 4690 || spec.width !== 1695 || spec.height !== 1895 ||
          spec.wheelbase !== 2870 || spec.turningRadius !== 5.7 || spec.weight !== 1780 ||
          spec.fuelEconomy?.cycle !== 'WLTC' || spec.fuelEconomy.kmPerL !== 11.6 ||
          spec.source !== 'https://www3.nissan.co.jp/content/dam/Nissan/jp/vehicles/serena/2603/pdf/serena_2603_specsheet.pdf#page=3' ||
          spec.sourceTableColumn !== 'X / 4WD / 5BA-NC28 / 8 / 2026年3月版 4WD 1列目（オートコントロール4WD）' ||
          spec.releaseSource !== 'https://global.nissannews.com/ja-JP/releases/251218-01-j') {
        report('Nissan SERENA 2026 X gasoline 4WD PDF column differs')
      }
    }
    if (slug === 'forester' && /^subaru-phase33-\d{6}-forester-.*-(?:4at|5mt)$/.test(spec.id)) {
      const rows = {
        'subaru-phase33-199702-forester-c-tb-4at': ['1997年2月 C/tb・2.0Lターボ・4AT・4WD・5人乗り', 'E-SF5', 4450, 1735, 1580, 2525, 5.4, 1370, 'EJ20 1.994L ガソリンICターボ・4AT', 4501797],
        'subaru-phase33-199804-forester-s-tb-5mt': ['1998年4月 S/tb・2.0Lターボ・5MT・4WD・5人乗り', 'E-SF5', 4450, 1735, 1580, 2525, 5.4, 1350, 'EJ20 1.994L ガソリンICターボ・5MT', 4502347],
        'subaru-phase33-200501-forester-20xt-5mt': ['2005年1月 2.0XT・2.0Lターボ・5MT・4WD・5人乗り', 'TA-SG5', 4485, 1735, 1585, 2525, 5.4, 1430, 'EJ20 1.994L ガソリンICターボ・5MT', 10026047],
        'subaru-phase33-200512-forester-20xs-4at': ['2005年12月 2.0XS・2.0L自然吸気・4AT・4WD・5人乗り', 'CBA-SG5', 4485, 1735, 1590, 2525, 5.4, 1390, 'EJ20 1.994L ガソリン・4AT', 10031547],
        'subaru-phase33-200712-forester-20xs-5mt': ['2007年12月 2.0XS・2.0L自然吸気・5MT・4WD・5人乗り', 'DBA-SH5', 4560, 1780, 1675, 2615, 5.3, 1430, 'EJ20 1.994L ガソリン・5MT', 10045172],
        'subaru-phase33-200712-forester-20xt-4at': ['2007年12月 2.0XT・2.0Lターボ・4AT・4WD・5人乗り', 'CBA-SH5', 4560, 1780, 1675, 2615, 5.3, 1480, 'EJ20 1.994L ガソリンICターボ・4AT', 10045171],
      }
      const [grade, code, length, width, height, wheelbase, radius, weight, powertrain, catalogId] = rows[spec.id] ?? []
      if (!grade || spec.source !== `https://ucar.subaru.jp/php/catalog/grade.php?cat_id=${catalogId}` ||
          spec.grade !== grade || spec.code !== code || spec.length !== length ||
          spec.width !== width || spec.height !== height || spec.wheelbase !== wheelbase ||
          spec.turningRadius !== radius || spec.seats !== 5 || spec.weight !== weight ||
          spec.drive !== '4WD' || spec.powertrain !== powertrain || spec.fuelEconomy !== undefined ||
          !spec.sourceCondition?.includes('燃費欄が10モード／10・15モード複合表示')) {
        report('SUBARU FORESTER old U-Car individual grade or economy cycle differs')
      }
    }
    if (slug === 'forester' && /^subaru-phase36-forester-/.test(spec.id)) {
      const rows = {
        '4501803': ['1998年1月 S/20', 'E-SF5', 4450, 1595, 1300, '5MT'],
        '4501792': ['1998年9月 C/20', 'GF-SF5', 4450, 1595, 1350, '4AT'],
        '10026042': ['2005年1月 2.0XS', 'CBA-SG5', 4485, 1590, 1370, '5MT'],
      }
      const id = spec.id.replace('subaru-phase36-forester-', '')
      const [grade, code, length, height, weight, gearbox] = rows[id] ?? []
      if (!grade || spec.source !== `https://ucar.subaru.jp/php/catalog/grade.php?cat_id=${id}` ||
          spec.grade !== `${grade}・2.0L自然吸気・${gearbox}・4WD・5人乗り` ||
          spec.code !== code || spec.length !== length || spec.width !== 1735 ||
          spec.height !== height || spec.wheelbase !== 2525 || spec.turningRadius !== 5.4 ||
          spec.seats !== 5 || spec.weight !== weight || spec.drive !== '4WD' ||
          spec.powertrain !== `EJ20 1.994L ガソリン・${gearbox}` ||
          spec.fuelEconomy !== undefined || !spec.sourceCondition?.includes('10モード／10・15モード')) {
        report('SUBARU FORESTER phase36 individual U-Car grade differs')
      }
    }
    if (slug === 'forester' && /^subaru-phase-r-forester-sh-/.test(spec.id)) {
      // Every new row maps to one manufacturer catalog page with a measured
      // weight and a distinct date/grade/gearbox; do not reuse a source row.
      const rows = {
        '10045169': ['2007年12月', '2.0XT', 'CBA-SH5', 1460, 'EJ20', '5MT', 1675],
        '10049807': ['2008年8月', '2.0XT ブラックレザーリミテッド', 'CBA-SH5', 1510, 'EJ20', '4AT', 1675],
        '10062700': ['2010年4月', '2.0XT', 'DBA-SH5', 1470, 'EJ20', '5MT', 1675],
        '10065700': ['2010年10月', '2.0X', 'DBA-SHJ', 1450, 'FB20', '4AT', 1675],
        '10065702': ['2010年10月', '2.0XS', 'DBA-SHJ', 1460, 'FB20', '4AT', 1675],
        '10065703': ['2010年10月', '2.0XS', 'DBA-SHJ', 1440, 'FB20', '5MT', 1675],
        '10065704': ['2010年10月', '2.0XS プラチナセレクション', 'DBA-SHJ', 1480, 'FB20', '4AT', 1675],
        '10065705': ['2010年10月', '2.0XS プレミアムセレクション', 'DBA-SHJ', 1520, 'FB20', '4AT', 1675],
        '10065707': ['2010年10月', '2.0XT', 'DBA-SH5', 1490, 'EJ20', '5MT', 1675],
        '10065720': ['2010年12月', 'tS', 'CBA-SH9', 1540, 'EJ25', '5AT', 1660],
      }
      const id = spec.id.replace('subaru-phase-r-forester-sh-', '')
      const [month, trim, code, weight, engine, gearbox, height] = rows[id] ?? []
      const grade = `${month} ${trim}・${engine === 'FB20' || trim === '2.0X' ? '2.0L自然吸気' : engine === 'EJ25' ? '2.5Lターボ' : '2.0Lターボ'}・${gearbox}・4WD・5人乗り`
      const powertrain = `${engine} ${engine === 'FB20' ? '1.995L ガソリン' : engine === 'EJ25' ? '2.457L ガソリンICターボ' : trim === '2.0X' ? '1.994L ガソリン' : '1.994L ガソリンICターボ'}・${gearbox}`
      if (!month || spec.source !== `https://ucar.subaru.jp/php/catalog/grade.php?cat_id=${id}` ||
          spec.grade !== grade || spec.code !== code || spec.weight !== weight ||
          spec.length !== 4560 || spec.width !== 1780 || spec.height !== height ||
          spec.wheelbase !== 2615 || spec.turningRadius !== 5.3 || spec.seats !== 5 ||
          spec.drive !== '4WD' || spec.powertrain !== powertrain ||
          spec.fuelEconomy !== undefined || !spec.sourceCondition?.includes('10モード／10・15モード')) {
        report('SUBARU FORESTER SH individual U-Car catalog differs')
      }
    }
    if (slug === 'forester' && /^subaru-phase38-forester-sj-/.test(spec.id)) {
      const rows = {
        '10079762': ['2012年11月 2.0i-L', 4595, 1695, 1480, 'CVT', 15.2, true],
        '10094330': ['2014年11月 2.0i-L', 4595, 1715, 1440, '6MT', 13.4, true],
        '10100330': ['2015年11月 2.0i', 4610, 1715, 1450, '6MT', 13.4, true],
        '10100341': ['2015年11月 X-BREAK', 4610, 1735, 1510, 'CVT', 16.0, false],
        '10100343': ['2015年11月 S-Limited', 4595, 1715, 1510, 'CVT', 16.0, false],
      }
      const id = spec.id.replace('subaru-phase38-forester-sj-', '')
      const [grade, length, height, weight, gearbox, economy, mobile] = rows[id] ?? []
      if (!grade || spec.source !== `https://ucar.subaru.jp/php/catalog/grade.php?${mobile ? 'baitai=iphone&' : ''}cat_id=${id}` ||
          spec.grade !== `${grade}・2.0L自然吸気・${gearbox}・4WD・5人乗り` ||
          spec.code !== 'DBA-SJ5' || spec.length !== length || spec.width !== 1795 ||
          spec.height !== height || spec.wheelbase !== 2640 || spec.turningRadius !== 5.3 ||
          spec.seats !== 5 || spec.weight !== weight || spec.drive !== '4WD' ||
          spec.powertrain !== `FB20 1.995L ガソリン・${gearbox}` ||
          spec.fuelEconomy?.cycle !== 'JC08' || spec.fuelEconomy.kmPerL !== economy) {
        report('SUBARU FORESTER SJ individual U-Car grade or JC08 differs')
      }
    }
    if (catalog) {
      const expected = catalogCars[slug] ?? [slug.replaceAll('-', '_').toUpperCase()]
      if (!expected.includes(catalog[1])) report('catalog vehicle differs from selected car')
      const month = (spec.grade ?? '').match(/^(\d{4})年(\d{1,2})月/)
      if (!month || +month[1] !== +catalog[2] || +month[2] !== +catalog[3]) report('catalog release month differs from stated grade')
    }
    if (slug === 'prius' && spec.id === 'representative' && spec.source === 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-PRIUS/199712/1003891/' &&
        (spec.code !== 'HK-NHW10' || !spec.grade.startsWith('1997年12月 ') ||
          spec.fuelEconomy?.cycle !== '10・15' || spec.fuelEconomy.kmPerL !== 28.0)) {
      report('Toyota PRIUS 1997 launch 10・15 fuel economy differs from grade catalog')
    }
    // Additional manufacturer PDFs retain their actual table-column identity
    // separately from the older sourceColumn matrices below. Check the
    // identity and preserve it for duplicate-source detection in the full audit.
    if (spec.sourceTableColumn !== undefined) {
      const column = /^(.+?) \/ (2WD|4WD) \/ ([A-Z0-9-]+) \/ (\d+)(?: \/ .+)?$/.exec(spec.sourceTableColumn)
      if (!/\.pdf#page=\d+$/.test(spec.source)) report('manufacturer table column requires a page-specific PDF source')
      if (!column || !spec.grade.includes(column[1]) ||
          (spec.drive === 'FF' ? '2WD' : spec.drive) !== column[2] ||
          spec.code !== column[3] || spec.seats !== +column[4]) {
        report('manufacturer PDF table column differs from grade, drive, type or seating')
      }
      if (slug === 'roox' && /^nissan-201301-roox-phase30-/.test(spec.id)) {
        const rows = {
          'x-ff': ['X アイドリングストップ', 'FF', 'DBA-ML21S', 1735, 940, 4.5, 22.2, '3', false, 'G23'],
          'x-4wd': ['X', '4WD', 'DBA-ML21S', 1745, 980, 4.5, 18.6, '4', false, 'G24'],
          'highwaystar-turbo-4wd': ['ハイウェイスター ターボ', '4WD', 'CBA-ML21S', 1745, 1010, 4.5, 17.2, '9', true],
        }
        const id = spec.id.replace('nissan-201301-roox-phase30-', '')
        const [trim, drive, code, height, weight, radius, economy, number, turbo, gradeId] = rows[id] ?? []
        if (!trim || spec.source !== 'https://history.nissan.co.jp/ROOX/VA0/0912/PDF/roox_specification.pdf#page=1' ||
            (gradeId && !spec.gradeSource?.includes(`gradeID=${gradeId}&model=ROOX`)) ||
            spec.sourceTableColumn !== `${trim} / ${drive === 'FF' ? '2WD' : drive} / ${code} / 4 / 2013年1月版 column ${number}` ||
            !spec.grade.startsWith(`2013年1月 ${trim}・${drive === 'FF' ? '2WD' : drive}・CVT・4人乗り`) ||
            spec.code !== code || spec.drive !== drive || spec.seats !== 4 ||
            spec.length !== 3395 || spec.width !== 1475 || spec.height !== height ||
            spec.wheelbase !== 2400 || spec.turningRadius !== radius || spec.weight !== weight ||
            spec.powertrain !== `K6A 0.658L ガソリン${turbo ? 'ICターボ' : ''}・CVT` ||
            spec.fuelEconomy?.cycle !== 'JC08' || spec.fuelEconomy.kmPerL !== economy) {
          report('Nissan ROOX 2013 archived grade column differs')
        }
      }
      if (slug === 'roox' && /^nissan-201301-roox-phase34-/.test(spec.id)) {
        const rows = {
          '5': ['ハイウェイスター', 'FF', 1735, 930, 20.8, 'G03'],
          '6': ['ハイウェイスター', '4WD', 1745, 980, 18.6, 'G07'],
          '7': ['ハイウェイスター アイドリングストップ', 'FF', 1735, 940, 22.2, 'G25'],
        }
        const number = spec.id.replace('nissan-201301-roox-phase34-', '')
        const [trim, drive, height, weight, economy, gradeId] = rows[number] ?? []
        if (!trim || spec.source !== 'https://history.nissan.co.jp/ROOX/VA0/0912/PDF/roox_specification.pdf#page=1' ||
            !spec.gradeSource?.includes(`gradeID=${gradeId}&model=ROOX`) ||
            !spec.grade.startsWith(`2013年1月 ${trim}・${drive === 'FF' ? '2WD' : drive}・CVT・4人乗り`) ||
            spec.code !== 'DBA-ML21S' || spec.drive !== drive || spec.seats !== 4 ||
            spec.length !== 3395 || spec.width !== 1475 || spec.height !== height ||
            spec.wheelbase !== 2400 || spec.turningRadius !== 4.5 || spec.weight !== weight ||
            spec.fuelEconomy?.cycle !== 'JC08' || spec.fuelEconomy.kmPerL !== economy) {
          report('Nissan ROOX 2013 Highway Star grade column differs')
        }
      }
      if (slug === 'roox' && /^nissan-201610-dayz-roox-phase31-/.test(spec.id)) {
        const rows = {
          'x-ff': ['X', 'FF', 930, 4.4, 22.0, false, 2],
          'x-4wd': ['X', '4WD', 980, 4.4, 20.6, false, 8],
          'highwaystar-x-ff': ['ハイウェイスターX', 'FF', 940, 4.4, 22.0, false, 4],
          'highwaystar-x-4wd': ['ハイウェイスターX', '4WD', 990, 4.4, 20.6, false, 10],
          'highwaystar-x-g-ff': ['ハイウェイスターX Gパッケージ', 'FF', 950, 4.7, 22.0, false, 5],
          'highwaystar-x-g-4wd': ['ハイウェイスターX Gパッケージ', '4WD', 1000, 4.7, 20.6, false, 11],
          'highwaystar-turbo-ff': ['ハイウェイスター ターボ', 'FF', 960, 4.7, 22.0, true, 6],
          'highwaystar-turbo-4wd': ['ハイウェイスター ターボ', '4WD', 1010, 4.7, 20.2, true, 12],
        }
        const id = spec.id.replace('nissan-201610-dayz-roox-phase31-', '')
        const [trim, drive, weight, radius, economy, turbo, columnNumber] = rows[id] ?? []
        if (!trim || spec.source !== 'https://history.nissan.co.jp/DAYZROOX/BA0/1402/PDF/dayzroox_specification.pdf#page=1' ||
            spec.sourceTableColumn !== `${trim} / ${drive === 'FF' ? '2WD' : drive} / DBA-B21A / 4 / 2016年10月版 column ${columnNumber}` ||
            !spec.grade.startsWith(`2016年10月 デイズ ルークス ${trim}・${drive === 'FF' ? '2WD' : drive}・CVT・4人乗り`) ||
            spec.code !== 'DBA-B21A' || spec.drive !== drive || spec.seats !== 4 ||
            spec.length !== 3395 || spec.width !== 1475 || spec.height !== 1775 ||
            spec.wheelbase !== 2430 || spec.turningRadius !== radius || spec.weight !== weight ||
            spec.powertrain !== `3B20 0.659L ガソリン${turbo ? 'ICターボ' : ''}・CVT` ||
            spec.fuelEconomy?.cycle !== 'JC08' || spec.fuelEconomy.kmPerL !== economy) {
          report('Nissan DAYZ ROOX 2016 archived grade column differs')
        }
      }
    }
    // The 1998 AUTECH heritage page provides an explicit, non-PDF four-row
    // matrix. Tie each historical E50 type to that official row without
    // allowing the PDF-only sourceTableColumn to mask an HTML source.
    if (spec.sourceHistoryRow !== undefined) {
      const columns = [
        ['KD-AVE50', '2WD', 1925, '3.2L ディーゼルターボ・4速AT'],
        ['E-ALWE50', '4WD', 1930, '3.3L ガソリン・4速AT'],
        ['KD-AVWE50', '4WD', 1930, '3.2L ディーゼルターボ・4速AT'],
      ]
      const row = columns.find(([code]) => spec.code === code)
      const [code, drive, height, powertrain] = row ?? []
      if (label.split(':')[0] !== 'elgrand' ||
          spec.source !== 'https://www.autech.co.jp/history/sv/elgrand_rider_1998.html' ||
          spec.sourceTableColumn !== undefined || spec.sourceColumn !== undefined ||
          !row || spec.sourceHistoryRow !== `ライダー / ${drive} / ${code} / 8 / 1998-10 AUTECH history` ||
          !spec.grade.startsWith(`1998年10月 ライダー ${powertrain.includes('ディーゼル') ? '3.2Lディーゼルターボ' : '3.3Lガソリン'}・${drive}・8人乗り`) ||
          spec.drive !== drive || spec.length !== 4800 || spec.width !== 1775 ||
          spec.height !== height || spec.seats !== 8 || spec.powertrain !== powertrain ||
          spec.weight !== undefined || spec.fuelEconomy !== undefined) {
        report('AUTECH history row differs from verified type, drive or dimensions')
      }
    }
    if (spec.sourceColumn !== undefined) {
      if (slug === 'levorg' && spec.id === 'subaru-201708-levorg-sti-20-awd') {
        if (spec.source !== 'https://ucar.subaru.jp/img/catalog/201707_lev_sti.pdf#page=4' ||
            spec.releaseSource !== 'https://ucar.subaru.jp/php/catalog/grade.php?cat_id=10110618' ||
            spec.sourceColumn !== '2.0STI Sport EyeSight / AWD / DBA-VMG / 5 / no sunroof' ||
            !spec.grade.startsWith('2017年8月 2.0STI Sport EyeSight ') ||
            spec.code !== 'DBA-VMG' || spec.drive !== 'AWD' || spec.seats !== 5 ||
            spec.weight !== 1570 || spec.fuelEconomy?.cycle !== 'JC08' ||
            spec.fuelEconomy.kmPerL !== 13.2) {
          report('Subaru LEVORG STI catalog column differs from stated engine or condition')
        }
      } else if (spec.source === 'https://www.honda.co.jp/auto-archive/freed/2016/webcatalog/performance/pdf/freed-spec-list.pdf#page=1' && slug === 'freed') {
        if (spec.sourceColumn !== 'Hybrid / FF / DAA-GP3 / 6' ||
            !spec.grade.startsWith('2016年8月 Hybrid ') || spec.drive !== 'FF' ||
            spec.code !== 'DAA-GP3' || spec.seats !== 6 || spec.fuelEconomy?.cycle !== 'JC08') {
          report('Honda FREED first-generation IMA PDF column differs from type and drive')
        }
      } else if (spec.source === 'https://www.honda.co.jp/factbook/auto/FREED/201609/P32.pdf#page=1' &&
          slug === 'freed' && /^honda-201609-freed-awd-/.test(spec.id)) {
        const columns = [
          ['B', 'DBA-GB6', 17.6],
          ['G Honda SENSING', 'DBA-GB6', 17.6],
        ]
        const row = /^honda-201609-freed-awd-(\d+)$/.exec(spec.id)
        const [trim, code, economy] = columns[Number(row?.[1]) - 1] ?? []
        if (!trim || spec.sourceColumn !== `${trim} / 4WD / ${code} / 6` ||
            !spec.grade.startsWith(`2016年9月 ${trim} `) || spec.drive !== '4WD' ||
            spec.code !== code || spec.seats !== 6 || spec.height !== 1735 ||
            spec.fuelEconomy?.cycle !== 'JC08' || spec.fuelEconomy.kmPerL !== economy) {
          report('Honda FREED 2016 AWD table column differs')
        }
      } else if (spec.source === 'https://www.honda.co.jp/factbook/auto/FREED/201609/P32.pdf#page=1' && slug === 'freed') {
        const match = /^HYBRID G Honda SENSING \/ (FF|4WD) \/ (DAA-GB[78]) \/ 6$/.exec(spec.sourceColumn)
        if (!match || !spec.grade.startsWith('2016年9月 HYBRID G Honda SENSING ') ||
            spec.drive !== match[1] || spec.code !== match[2] || spec.seats !== 6 ||
            match[2] !== (match[1] === 'FF' ? 'DAA-GB7' : 'DAA-GB8')) {
          report('Honda FREED 2016 hybrid PDF column differs from type and drive')
        }
      } else if (spec.source === 'https://www.honda.co.jp/factbook/auto/FREED/202406/4240627-freed.pdf' && slug === 'freed') {
        const match = /^(AIR ガソリン|e:HEV AIR) \/ FF \/ (5BA-GT1|6AA-GT5)$/.exec(spec.sourceColumn)
        if (!match || !spec.grade.startsWith('2024年6月 ') || !spec.grade.includes(match[1]) || spec.drive !== 'FF' || spec.code !== match[2]) report('Honda grade table column differs from selected grade')
      } else if (slug === 'insight' && spec.source === 'https://www.honda.co.jp/auto-archive/insight/2022/common/pdf/insight_spec_list.pdf#page=1') {
        if (spec.sourceColumn !== 'EX・BLACK STYLE / FF / 6AA-ZE4 / 5 / 235/40R18' ||
            !spec.grade.startsWith('2020年5月 EX・BLACK STYLE ') || spec.drive !== 'FF' ||
            spec.code !== '6AA-ZE4' || spec.seats !== 5 || spec.weight !== 1400 ||
            spec.length !== 4675 || spec.width !== 1820 || spec.height !== 1410 ||
            spec.wheelbase !== 2700 || spec.turningRadius !== 5.5 ||
            spec.fuelEconomy?.cycle !== 'WLTC' || spec.fuelEconomy.kmPerL !== 24.4 ||
            spec.releaseSource !== 'https://global.honda/jp/news/2020/4200529-insight.html') {
          report('Honda INSIGHT 2020 EX BLACK STYLE tire and economy column differs')
        }
      } else if (slug === 'insight' && spec.id === 'honda-200410-insight-5mt-ff') {
        if (spec.source !== 'https://www.honda.co.jp/auto-archive/insight/2006/grade-data/index.html' ||
            spec.sourceColumn !== 'IMA 5MT / FF / AAA-ZE1 / 2 / standard' ||
            !spec.grade.startsWith('2004年10月 1.0L IMA 5MT FF・2人乗り') ||
            spec.code !== 'AAA-ZE1' || spec.drive !== 'FF' || spec.seats !== 2 ||
            spec.weight !== 820 || spec.length !== 3940 || spec.width !== 1695 ||
            spec.height !== 1355 || spec.wheelbase !== 2400 || spec.turningRadius !== 4.8 ||
            spec.fuelEconomy?.cycle !== '10・15' || spec.fuelEconomy.kmPerL !== 36.0) {
          report('Honda INSIGHT October 2004 5MT archived column differs')
        }
      } else if (slug === 'insight' && /^https:\/\/www\.honda\.co\.jp\/factbook\/auto\/INSIGHT\/(?:199909\/020\.html|200902\/19\.html|201812\/P28\.pdf)$/.test(spec.source)) {
        const match = /^(IMA (?:5MT|CVT)|G|LS|LX|EX) \/ FF \/ (HN-ZE1|DAA-ZE2|6AA-ZE4) \/ ([25])$/.exec(spec.sourceColumn)
        const year = spec.source.includes('/199909/') ? '1999年9月 ' : spec.source.includes('/200902/') ? '2009年2月 ' : '2018年12月 '
        const types = year === '1999年9月 ' ? ['IMA 5MT', 'IMA CVT'] : year === '2009年2月 ' ? ['G', 'LS'] : ['LX', 'EX']
        if (!match || !types.includes(match[1]) || !spec.grade.startsWith(year) ||
            !(match[1].startsWith('IMA ') ? spec.grade.includes(match[1].slice(4)) : spec.grade.includes(' ' + match[1] + ' ')) ||
            spec.drive !== 'FF' || spec.code !== match[2] || spec.seats !== +match[3] ||
            (year === '1999年9月 ' ? match[2] !== 'HN-ZE1' || match[3] !== '2' :
              year === '2009年2月 ' ? match[2] !== 'DAA-ZE2' || match[3] !== '5' : match[2] !== '6AA-ZE4' || match[3] !== '5')) {
          report('Honda INSIGHT grade table column differs from selected grade')
        }
      } else if (slug === 'n-one' && /^https:\/\/www\.honda\.co\.jp\/factbook\/auto\/n-one\/(?:201211\/20121101_N-ONE\.pdf#page=20|202011\/202011_N-ONE\.pdf#page=20)$/.test(spec.source)) {
        const old = spec.source.includes('/201211/')
        const expected = old ? 'Premium Tourer / FF / DBA-JG1 / 4' : 'RS / FF / 6BA-JG3 / 4'
        if (spec.sourceColumn !== expected || !spec.grade.startsWith(old ? '2012年11月 Premium Tourer ' : '2020年11月 RS ') ||
            spec.code !== (old ? 'DBA-JG1' : '6BA-JG3') || spec.drive !== 'FF' || spec.seats !== 4) {
          report('Honda N-ONE PDF grade table column differs from selected grade')
        }
      } else if (slug === 'n-one' && spec.source === 'https://www.honda.co.jp/N-ONE/common/pdf/n-one_spec_list.pdf#page=1') {
        const allowed = new Set(['RS / FF / 6MT / 5BA-JG3 / 4', 'Premium Tourer / FF / CVT / 5BA-JG3 / 4', 'Premium Tourer / 4WD / CVT / 5BA-JG4 / 4'])
        const match = /^(RS|Premium Tourer) \/ (FF|4WD) \/ (6MT|CVT) \/ (5BA-JG[34]) \/ 4$/.exec(spec.sourceColumn)
        if (!allowed.has(spec.sourceColumn) || !match ||
            !spec.grade.startsWith(`2025年11月 ${match[1]} `) || spec.drive !== match[2] ||
            !spec.powertrain.endsWith(match[3]) || spec.code !== match[4] || spec.seats !== 4 ||
            spec.releaseSource !== 'https://global.honda/jp/news/2025/4251120-n-one.html') {
          report('Honda N-ONE 2025 transmission or grade column differs')
        }
      } else if (slug === 'cx-5' && /^mazda-201202-cx5-phase30-/.test(spec.id)) {
        const columns = {
          '20c-ff': ['20C', 'FF', 'DBA-KEEFW', 1460, 16.0, 'PE-VPS'],
          'xd-l-ff': ['XD L Package', 'FF', 'LDA-KE2FW', 1530, 18.6, 'SH-VPTS'],
          'xd-l-4wd': ['XD L Package', '4WD', 'LDA-KE2AW', 1620, 18.0, 'SH-VPTS'],
        }
        const column = spec.id.replace('mazda-201202-cx5-phase30-', '')
        const [trim, drive, code, weight, economy, engine] = columns[column] ?? []
        if (!trim || spec.source !== 'https://newsroom.mazda.com/ja/publicity/release/2012/201202/120216a.html' ||
            spec.codeSource !== 'https://www2.mazda.co.jp/service/recall/ima/20151203113/' ||
            spec.sourceColumn !== `${trim} / ${drive === 'FF' ? '2WD（FF）' : drive} / 6EC-AT / ${weight}kg / JC08 ${economy.toFixed(1)}` ||
            !spec.grade.startsWith(`2012年2月 ${trim} SKYACTIV-`) || spec.code !== code ||
            spec.drive !== drive || spec.seats !== 5 || spec.length !== 4540 || spec.width !== 1840 ||
            spec.height !== 1705 || spec.wheelbase !== 2700 || spec.turningRadius !== undefined ||
            spec.weight !== weight || !spec.powertrain.startsWith(engine) ||
            spec.fuelEconomy?.cycle !== 'JC08' || spec.fuelEconomy.kmPerL !== economy) {
          report('Mazda CX-5 KE 2012 extra launch column differs')
        }
      } else if (slug === 'cx-5' && /^mazda-201202-cx5-ke-/.test(spec.id)) {
        const columns = [
          ['20S', 'FF', 'DBA-KEEFW', 1440, 16.0],
          ['XD', 'FF', 'LDA-KE2FW', 1510, 18.6],
          ['XD', '4WD', 'LDA-KE2AW', 1610, 18.0],
          ['20S', '4WD', 'DBA-KEEAW', 1510, 15.6],
        ]
        const row = columns.find(([trim, drive, code]) => spec.grade.startsWith(`2012年2月 ${trim} SKYACTIV-`) && drive === spec.drive && code === spec.code)
        const [trim, drive, code, weight, economy] = row ?? []
        if (!row || spec.source !== 'https://newsroom.mazda.com/ja/publicity/release/2012/201202/120216a.html' ||
            spec.codeSource !== 'https://www2.mazda.co.jp/service/recall/ima/20151203113/' ||
            !spec.grade.startsWith(`2012年2月 ${trim} SKYACTIV-`) || !spec.grade.includes('6EC-AT・5人乗り') ||
            spec.sourceColumn !== `${trim} / ${drive === 'FF' ? '2WD（FF）' : '4WD'} / 6EC-AT / ${weight}kg / JC08 ${economy.toFixed(1)}` ||
            spec.drive !== drive || spec.code !== code || spec.seats !== 5 ||
            spec.length !== 4540 || spec.width !== 1840 || spec.height !== 1705 ||
            spec.wheelbase !== 2700 || spec.weight !== weight ||
            spec.fuelEconomy?.cycle !== 'JC08' || spec.fuelEconomy.kmPerL !== economy) {
          report('Mazda CX-5 KE 2012 release and type code column differ')
        }
      } else if (slug === 'cx-5' && spec.source === 'https://www.mazda.co.jp/globalassets/assets/cars/cx-5/common/pdf/cx-5_specification_201810.pdf#page=1') {
        const columns = new Map([
          ['20S / 2WD / 6EC-AT / 6BA-KFEP / 5', ['20S', 'FF', '6BA-KFEP', 14.6]],
          ['25T L Package / 2WD / 6EC-AT / 5BA-KF5P / 5', ['25T L Package', 'FF', '5BA-KF5P', 12.6]],
          ['25T L Package / 4WD / 6EC-AT / 5BA-KF5P / 5', ['25T L Package', '4WD', '5BA-KF5P', 12.2]],
          ['XD / 2WD / 6MT / 3DA-KF2P / 5 / no i-ELOOP', ['XD', 'FF', '3DA-KF2P', 19.4]],
          ['XD / 4WD / 6MT / 3DA-KF2P / 5 / no i-ELOOP', ['XD', '4WD', '3DA-KF2P', 18.6]],
        ])
        const [trim, drive, code, economy] = columns.get(spec.sourceColumn) ?? []
        if (!trim || !spec.grade.startsWith(`2018年11月 ${trim} `) || spec.code !== code ||
            spec.drive !== drive || spec.seats !== 5 || spec.length !== 4545 ||
            spec.width !== 1840 || spec.height !== 1690 || spec.wheelbase !== 2700 ||
            spec.turningRadius !== 5.5 || spec.fuelEconomy?.cycle !== 'WLTC' ||
            spec.fuelEconomy.kmPerL !== economy ||
            spec.releaseSource !== 'https://newsroom.mazda.com/ja/publicity/release/2018/201810/181011a.html') {
          report('Mazda CX-5 2018 engine or transmission PDF column differs')
        }
      } else if (slug === 'cx-5' && spec.source === 'https://www.mazda.co.jp/content/dam/mazda/official/mazda-co-jp/cars/passenger/cx-5/catalog_spec/cx-5_catalog.pdf#page=63') {
        const columns = new Map([['G / 4WD / 5AA-KMYSDP / 5', ['G', '4WD']], ['S / 2WD / 5AA-KMYSDP / 5', ['S', 'FF']], ['S / 4WD / 5AA-KMYSDP / 5', ['S', '4WD']], ['L / 2WD / no panoramic roof / 5AA-KMYSDP / 5', ['L', 'FF']], ['L / 4WD / no panoramic roof / 5AA-KMYSDP / 5', ['L', '4WD']]])
        const column = columns.get(spec.sourceColumn)
        if (!column || !spec.grade.startsWith(`2026年5月 ${column[0]} `) ||
            spec.drive !== column[1] || spec.code !== '5AA-KMYSDP' || spec.seats !== 5 ||
            spec.codeSource !== 'https://www.mazda.co.jp/content/dam/mazda/official/mazda-co-jp/cars/passenger/cx-5/catalog_spec/cx-5_catalog.pdf#page=74') {
          report('Mazda CX-5 PDF grade table column differs from selected grade')
        }
      } else if (slug === 'stepwgn' && spec.source === 'https://www.honda.co.jp/factbook/auto/STEPWGN/220526/P34.pdf#page=1') {
        if (spec.sourceColumn !== 'STEP WGN AIR / FF / 5BA-RP6 / 7' || !spec.grade.startsWith('2022年5月 STEP WGN AIR ') ||
            spec.drive !== 'FF' || spec.code !== '5BA-RP6' || spec.seats !== 7) {
          report('Honda STEP WGN PDF grade table column differs from selected grade')
        }
      } else if (slug === 'stepwgn' && spec.source === 'https://www.honda.co.jp/auto-archive/stepwgn/normal/2022/common/pdf/stepwgn_spec_list.pdf#page=1') {
        if (spec.sourceColumn !== 'e:HEV SPADA G Honda SENSING / FF / 6AA-RP5 / 7' ||
            !spec.grade.startsWith('2020年1月 e:HEV SPADA G Honda SENSING ') ||
            spec.drive !== 'FF' || spec.code !== '6AA-RP5' || spec.seats !== 7 ||
            spec.codeSource !== 'https://www.honda.co.jp/auto-archive/stepwgn/normal/2019/common/pdf/stepwgn_spec_list.pdf#page=1') {
          report('Honda STEP WGN 2020 hybrid grade table or type corroboration differs')
        }
      } else if (slug === 'vezel' && spec.source === 'https://www.honda.co.jp/auto-archive/vezel/2018/common/pdf/vezel_spec_list.pdf#page=1') {
        const columns = [
          ['HYBRID', 'FF', 1270, 27.0, 'DAA-RU3'],
          ['HYBRID', '4WD', 1350, 23.2, 'DAA-RU4'],
          ['HYBRID X Honda SENSING', 'FF', 1280, 26.0, 'DAA-RU3'],
          ['HYBRID X Honda SENSING', '4WD', 1370, 23.2, 'DAA-RU4'],
          ['HYBRID Z Honda SENSING', 'FF', 1320, 23.4, 'DAA-RU3'],
          ['HYBRID Z Honda SENSING', '4WD', 1390, 21.6, 'DAA-RU4'],
          ['HYBRID RS Honda SENSING', 'FF', 1310, 25.6, 'DAA-RU3'],
          ['X Honda SENSING', 'FF', 1190, 20.6, 'DBA-RU1'],
          ['X Honda SENSING', '4WD', 1270, 19.0, 'DBA-RU2'],
          ['RS Honda SENSING', 'FF', 1210, 19.8, 'DBA-RU1'],
        ]
        const row = /^honda-201802-vezel-(\d+)$/.exec(spec.id)
        const [trim, drive, weight, economy, code] = columns[Number(row?.[1]) - 1] ?? []
        const rsHybrid = trim === 'HYBRID RS Honda SENSING'
        if (!trim || spec.sourceColumn !== `${trim} / ${drive} / ${code} / 5 / standard wheels` ||
            !spec.grade.startsWith(`2018年2月 ${trim} ${drive}・`) ||
            spec.code !== code || spec.drive !== drive || spec.seats !== 5 ||
            spec.length !== (rsHybrid ? 4305 : 4295) ||
            spec.width !== (rsHybrid ? 1790 : 1770) ||
            spec.weight !== weight || spec.fuelEconomy?.cycle !== 'JC08' ||
            spec.fuelEconomy.kmPerL !== economy) {
          report('Honda VEZEL 2018 facelift table column differs')
        }
      } else if (slug === 'vezel' && /^honda-201312-vezel-(?:hybrid-x|hybrid-z|x-ff|s-ff)/.test(spec.id) && spec.source === 'https://www.honda.co.jp/factbook/auto/VEZEL/201312/P26.pdf#page=1') {
        const known = [
          ['honda-201312-vezel-hybrid-x-ff', 'HYBRID X', 'FF', 'DAA-RU3', 1280, 26.0],
          ['honda-201312-vezel-hybrid-x-lpackage-4wd', 'HYBRID X Lパッケージ', '4WD', 'DAA-RU4', 1370, 21.6],
          ['honda-201312-vezel-hybrid-z-ff', 'HYBRID Z', 'FF', 'DAA-RU3', 1300, 24.2],
          ['honda-201312-vezel-x-ff', 'X', 'FF', 'DBA-RU1', 1190, 20.6],
          ['honda-201312-vezel-s-ff', 'S', 'FF', 'DBA-RU1', 1210, 19.2],
        ]
        const row = known.find(([id]) => id === spec.id)
        if (!row || spec.sourceColumn !== `${row[1]} / ${row[2]} / ${row[3]} / 5 / standard wheel` ||
            !spec.grade.startsWith(`2013年12月 ${row[1]} `) ||
            spec.drive !== row[2] || spec.code !== row[3] || spec.weight !== row[4] ||
            spec.fuelEconomy?.cycle !== 'JC08' || spec.fuelEconomy?.kmPerL !== row[5] ||
            spec.length !== 4295 || spec.width !== 1770 || spec.height !== 1605 ||
            spec.wheelbase !== 2610 || spec.turningRadius !== 5.3 || spec.seats !== 5) {
          report('Honda VEZEL launch grade source differs from measured grade column')
        }
      } else if (slug === 'vezel' && /^https:\/\/www\.honda\.co\.jp\/factbook\/auto\/VEZEL\/(?:201312\/P26|202104\/P29)\.pdf#page=1$/.test(spec.source)) {
        const month = spec.source.includes('/201312/') ? '2013年12月 ' : '2021年4月 '
        const allowed = month === '2013年12月 ' ? [
          'G / 4WD / DBA-RU2 / 5', 'HYBRID / FF / DAA-RU3 / 5', 'HYBRID / 4WD / DAA-RU4 / 5',
        ] :
          ['G / FF / 6BA-RV3 / 5', 'G / 4WD / 6BA-RV4 / 5',
            'e:HEV X / 4WD / 6AA-RV6 / 5', 'e:HEV Z / FF / 6AA-RV5 / 5',
            'e:HEV Z / 4WD / 6AA-RV6 / 5']
        const match = /^(.+?) \/ (FF|4WD) \/ ([A-Z0-9-]+) \/ (\d+)$/.exec(spec.sourceColumn)
        const launch2021 = new Map([
          ['G / FF / 6BA-RV3 / 5', [1580, 1250, 17.0, 5.3]],
          ['G / 4WD / 6BA-RV4 / 5', [1580, 1330, 15.6, 5.3]],
          ['e:HEV X / 4WD / 6AA-RV6 / 5', [1580, 1430, 22.0, 5.3]],
          ['e:HEV Z / FF / 6AA-RV5 / 5', [1590, 1380, 24.8, 5.5]],
          ['e:HEV Z / 4WD / 6AA-RV6 / 5', [1590, 1450, 22.0, 5.5]],
        ])
        const [height, weight, economy, turning] = month === '2021年4月 ' ? launch2021.get(spec.sourceColumn) ?? [] : []
        if (!allowed.includes(spec.sourceColumn) || !match || !spec.grade.startsWith(month + match[1] + ' ') ||
            spec.code !== match[3] || spec.drive !== match[2] || spec.seats !== +match[4] ||
            (month === '2021年4月 ' && (spec.height !== height || spec.weight !== weight ||
              spec.fuelEconomy?.cycle !== 'WLTC' || spec.fuelEconomy.kmPerL !== economy ||
              (spec.turningRadius !== undefined && spec.turningRadius !== turning)))) {
          report('Honda VEZEL PDF grade table column differs from selected grade')
        }
      } else if (slug === 'forester' && /^subaru-202404-forester-/.test(spec.id)) {
        const rows = {
          Touring: ['5AA-SKE', 1715, 1620, 'FB20 1.995L ガソリン＋モーター・e-BOXER（マイルドハイブリッド）・CVT', 14.0],
          'X-EDITION': ['5AA-SKE', 1730, 1630, 'FB20 1.995L ガソリン＋モーター・e-BOXER（マイルドハイブリッド）・CVT', 14.0],
          'X-BREAK': ['5AA-SKE', 1715, 1640, 'FB20 1.995L ガソリン＋モーター・e-BOXER（マイルドハイブリッド）・CVT', 14.0],
          Advance: ['5AA-SKE', 1730, 1640, 'FB20 1.995L ガソリン＋モーター・e-BOXER（マイルドハイブリッド）・CVT', 14.0],
          SPORT: ['4BA-SK5', 1715, 1570, 'CB18 1.795L 直噴ターボガソリン・CVT', 13.6],
        }
        const [, trim] = /^2024\.04 \/ (.+?) \/ AWD \/ (?:5AA-SKE|4BA-SK5) \/ 5 \/ standard$/.exec(spec.sourceColumn) ?? []
        const [code, height, weight, powertrain, economy] = rows[trim] ?? []
        if (!code || spec.source !== 'https://www.subaru.jp/forester/forester/grade/docs/forester_specifications.pdf#page=1' ||
            spec.id !== `subaru-202404-forester-${trim.toLowerCase().replaceAll(/[^a-z]+/g, '-')}-standard` ||
            spec.sourceColumn !== `2024.04 / ${trim} / AWD / ${code} / 5 / standard` ||
            spec.grade !== `2024年4月 ${trim}・AWD・CVT・5人乗り（標準装備値）` ||
            spec.code !== code || spec.drive !== 'AWD' || spec.seats !== 5 ||
            spec.length !== 4640 || spec.width !== 1815 || spec.height !== height ||
            spec.wheelbase !== 2670 || spec.turningRadius !== 5.4 || spec.weight !== weight ||
            spec.powertrain !== powertrain || spec.fuelEconomy?.cycle !== 'WLTC' ||
            spec.fuelEconomy.kmPerL !== economy ||
            !spec.sourceCondition?.includes('オプションの最大車両重量（山括弧内）を除く標準装備値')) {
          report('SUBARU FORESTER 2024 grade or standard-option column differs')
        }
      } else if (slug === 'forester' && spec.source === 'https://www.subaru.jp/forester/specification/docs/specifications.pdf#page=1') {
        if (spec.sourceColumn !== '2026.05 / X-BREAK S:HEV / AWD / 5AA-SLG / 5' ||
            !spec.grade.startsWith('2026年5月 X-BREAK S:HEV ') || spec.drive !== 'AWD' ||
            spec.code !== '5AA-SLG' || spec.seats !== 5 ||
            spec.codeSource !== 'https://ucar.subaru.jp/php/catalog/grade.php?baitai=iphone&cat_id=10163393') {
          report('Subaru FORESTER PDF grade table column differs from selected grade')
        }
      } else if (slug === 'elgrand' && spec.source === 'https://www-asia.nissan-cdn.net/content/dam/Nissan/jp/vehicles/elgrand/2607/pdf/elgrand_2607_specsheet_01_v1.pdf#page=2') {
        if (spec.sourceColumn !== 'G e-4ORCE / 4WD / 6AA-NE53 / 7 / ProPILOT 2.0' ||
            !spec.grade.startsWith('2026年7月 G e-4ORCE ') ||
            !spec.grade.includes('プロパイロット 2.0装備車') ||
            spec.code !== '6AA-NE53' || spec.drive !== '4WD' || spec.seats !== 7 ||
            spec.length !== 4995 || spec.width !== 1895 || spec.height !== 1970 ||
            spec.wheelbase !== 3000 || spec.turningRadius !== 5.8 ||
            spec.weight !== undefined || spec.fuelEconomy !== undefined ||
            !spec.sourceCondition?.includes('車重・燃費は資料にないため非表示')) {
          report('Nissan ELGRAND 2026 ProPILOT 2.0 height or option condition differs')
        }
      } else if (slug === 'elgrand' && spec.source === 'https://history.nissan.co.jp/ELGRAND/E52/1008/PDF/elgrand_specification.pdf#page=2') {
        const match = /^(250XG|350Highway STAR Premium) \/ (QR25DE|VQ35DE) \/ 4WD \/ (DBA-TNE52|DBA-PNE52) \/ ([78])$/.exec(spec.sourceColumn)
        if (!match || !spec.grade.startsWith('2010年8月 ' + match[1] + ' ') || spec.drive !== '4WD' ||
            !spec.powertrain.startsWith(match[2] + ' ') || spec.code !== match[3] || spec.seats !== +match[4] ||
            (match[1] === '250XG' ? match[2] !== 'QR25DE' || match[3] !== 'DBA-TNE52' || match[4] !== '8' :
              match[2] !== 'VQ35DE' || match[3] !== 'DBA-PNE52' || match[4] !== '7')) {
          report('Nissan ELGRAND E52 4WD PDF column differs from grade, engine or seating')
        }
      } else if (slug === 'kicks' && /^https:\/\/history\.nissan\.co\.jp\/ARCHIVES\/PDF\/KICKS\/(?:P15\/20240516|P16\/20260617)\/kicks_specsheet\.pdf#page=2$/.test(spec.source)) {
        const old = spec.source.includes('/P15/')
        const isG = spec.sourceColumn === 'G / 2WD / 6AA-P16 / 5 / without options'
        const isGAwd = spec.sourceColumn === 'G e-4ORCE / 4WD / 6AA-SNP16 / 5 / without options'
        const grade = old ? 'X FOUR' : isG ? 'G' : isGAwd ? 'G e-4ORCE' : 'X e-4ORCE シンプルパッケージ'
        const code = old ? '6AA-SNP15' : isG ? '6AA-P16' : '6AA-SNP16'
        if (spec.sourceColumn !== (isG ? 'G / 2WD / 6AA-P16 / 5 / without options' : isGAwd ? 'G e-4ORCE / 4WD / 6AA-SNP16 / 5 / without options' : `${grade} / 4WD / ${code} / 5`) ||
            !spec.grade.startsWith(old ? '2024年5月 X FOUR ' : `2026年6月 ${grade} `) ||
            (old && (isG || isGAwd)) || spec.code !== code || spec.drive !== (isG ? 'FF' : '4WD') || spec.seats !== 5) {
          report('Nissan KICKS PDF grade table column differs from selected grade')
        }
      } else if (slug === 'serena' && /^nissan-(?:201908|202008)-serena-c27-/.test(spec.id)) {
        const columns = [
          ['201908', 'e-POWER X', 'FF', 'DAA-HC27', 4685, 1695, 1865, 1740, 7, 5.5, 26.2, 'series'],
          ['201908', 'e-POWER ハイウェイスターG', 'FF', 'DAA-HFC27', 4770, 1740, 1865, 1780, 7, 5.7, 23.4, 'series'],
          ['201908', 'X', 'FF', 'DAA-GC27', 4685, 1695, 1865, 1650, 8, 5.5, 17.2, 'mild'],
          ['201908', 'ハイウェイスターG', 'FF', 'DAA-GFC27', 4770, 1740, 1865, 1710, 8, 5.7, 16.6, 'mild'],
          ['201908', 'X', '4WD', 'DAA-GNC27', 4685, 1695, 1875, 1750, 8, 5.5, 15.8, 'mild'],
          ['201908', 'ハイウェイスターV', '4WD', 'DAA-GFNC27', 4770, 1740, 1875, 1790, 8, 5.5, 15.0, 'mild'],
          ['202008', 'e-POWER X', 'FF', '6AA-HC27', 4685, 1695, 1865, 1740, 7, 5.5, 18.0, 'series'],
          ['202008', 'e-POWER ハイウェイスターG', 'FF', '6AA-HFC27', 4770, 1740, 1865, 1780, 7, 5.7, 17.2, 'series'],
          ['202008', 'X', 'FF', '5AA-GC27', 4685, 1695, 1865, 1650, 8, 5.5, 13.2, 'mild'],
          ['202008', 'ハイウェイスターV', 'FF', '5AA-GFC27', 4770, 1740, 1865, 1720, 8, 5.7, 13.2, 'mild'],
          ['202008', 'X', '4WD', '5AA-GNC27', 4685, 1695, 1875, 1750, 8, 5.5, 11.8, 'mild'],
          ['202008', 'ハイウェイスターV', '4WD', '5AA-GFNC27', 4770, 1740, 1875, 1790, 8, 5.5, 11.8, 'mild'],
        ]
        const month = spec.id.match(/^nissan-(\d{6})-serena-c27-/)?.[1]
        const index = Number(spec.id.match(/-(\d+)$/)?.[1]) - 1
        const [expectedMonth, trim, drive, code, length, width, height, weight, seats, radius, economy, kind] = columns[index] ?? []
        const source = `https://history.nissan.co.jp/ARCHIVES/PDF/SERENA/C27/${month === '201908' ? '20190801' : '20200817'}/serena_specsheet.pdf#page=3`
        const release = `https://global.nissannews.com/ja-JP/releases/${month === '201908' ? '190801-02' : '200817-01'}-j`
        if (!trim || month !== expectedMonth || spec.source !== source || spec.releaseSource !== release ||
            spec.sourceColumn !== `${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / ${seats} / ${month} no options` ||
            !spec.grade.startsWith(`${month.slice(0, 4)}年${+month.slice(4)}月 ${trim} ${drive}・${seats}人乗り`) ||
            spec.code !== code || spec.drive !== drive || spec.length !== length || spec.width !== width ||
            spec.height !== height || spec.wheelbase !== 2860 || spec.turningRadius !== radius ||
            spec.seats !== seats || spec.weight !== weight || spec.fuelEconomy?.cycle !== (month === '201908' ? 'JC08' : 'WLTC') ||
            spec.fuelEconomy.kmPerL !== economy ||
            !spec.powertrain.includes(kind === 'series' ? 'シリーズ式' : 'マイルド式')) {
          report('Nissan SERENA C27 2019 facelift or 2020 WLTC exact PDF column differs')
        }
      } else if (slug === 'serena' && /^nissan-201809-serena-c27-/.test(spec.id)) {
        const columns = [
          ['e-POWER X', 'FF', 'DAA-HC27', 4690, 1695, 1865, 1730, 7, 5.5, 26.2, 'series'],
          ['e-POWER ハイウェイスター V', 'FF', 'DAA-HFC27', 4770, 1740, 1865, 1760, 7, 5.5, 26.2, 'series'],
          ['S', 'FF', 'DBA-C27', 4690, 1695, 1865, 1630, 8, 5.5, 15.0, 'gas'],
          ['X', 'FF', 'DAA-GC27', 4690, 1695, 1865, 1650, 8, 5.5, 17.2, 'mild'],
          ['X', '4WD', 'DAA-GNC27', 4690, 1695, 1875, 1740, 8, 5.5, 15.8, 'mild'],
          ['ハイウェイスター', 'FF', 'DAA-GFC27', 4770, 1740, 1865, 1650, 8, 5.5, 17.2, 'mild'],
          ['ハイウェイスター', '4WD', 'DAA-GFNC27', 4770, 1740, 1875, 1740, 8, 5.5, 15.8, 'mild'],
          ['ハイウェイスター G', 'FF', 'DAA-GFC27', 4770, 1740, 1865, 1700, 8, 5.7, 16.6, 'mild'],
        ]
        const index = Number(spec.id.match(/-(\d+)$/)?.[1]) - 1
        const [trim, drive, code, length, width, height, weight, seats, radius, economy, kind] = columns[index] ?? []
        if (!trim || spec.source !== 'https://history.nissan.co.jp/SERENA/C27/1608/www3.nissan.co.jp/content/dam/Nissan/jp/vehicles/serena/1809/specifications/pdf/serena_specsheet.pdf#page=3' ||
            spec.releaseSource !== 'https://global.nissannews.com/ja-JP/releases/180906-02-j' ||
            spec.sourceColumn !== `${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / ${seats} / 2018-09 no options` ||
            !spec.grade.startsWith(`2018年9月 ${trim} ${drive}・${seats}人乗り`) ||
            spec.code !== code || spec.drive !== drive || spec.length !== length || spec.width !== width ||
            spec.height !== height || spec.wheelbase !== 2860 || spec.turningRadius !== radius ||
            spec.seats !== seats || spec.weight !== weight || spec.fuelEconomy?.cycle !== 'JC08' ||
            spec.fuelEconomy.kmPerL !== economy ||
            !spec.powertrain.includes(kind === 'series' ? 'シリーズ式' : kind === 'mild' ? 'マイルド式' : 'ガソリン・CVT')) {
          report('Nissan SERENA 2018 exact C27 trim, powertrain or official PDF column differs')
        }
      } else if (slug === 'serena' && /^nissan-201511-serena-c26-/.test(spec.id)) {
        // Each November 2015 grade detail is independently cross-referenced
        // with the matching chassis column in Nissan's archived PDF.
        const columns = {
          '01': ['20S', 'FF', 'DBA-C26', 4685, 1695, 1865, 1610, 5.5, 13.8],
          '23': ['20X', 'FF', 'DAA-HC26', 4685, 1695, 1865, 1650, 5.5, 16.0],
          '24': ['20G', 'FF', 'DAA-HC26', 4685, 1695, 1865, 1660, 5.5, 15.4],
          '26': ['ハイウェイスターG', 'FF', 'DAA-HFC26', 4770, 1735, 1865, 1680, 5.7, 15.4],
          '05': ['20S', '4WD', 'DBA-NC26', 4685, 1695, 1875, 1700, 5.5, 12.6],
          '06': ['20X', '4WD', 'DBA-NC26', 4685, 1695, 1875, 1720, 5.5, 13.6],
          '08': ['ハイウェイスター', '4WD', 'DBA-FNC26', 4770, 1735, 1875, 1730, 5.5, 13.6],
        }
        const n = /^nissan-201511-serena-c26-(\d{2})$/.exec(spec.id)?.[1]
        const [trim, drive, code, length, width, height, weight, radius, economy] = columns[n] ?? []
        if (!trim || spec.source !== 'https://history.nissan.co.jp/SERENA/C26/1312/PDF/serena_specification.pdf#page=1' ||
            spec.gradeSource !== `https://history.nissan.co.jp/SERENA/C26/1312/c261011g${n}.html?gradeID=G${n}&model=SERENA` ||
            spec.sourceColumn !== `${trim} / ${drive === 'FF' ? '2WD' : drive} / ${code} / 8 / no options / November 2015` ||
            !spec.grade.startsWith(`2015年11月 ${trim} ${drive}・8人乗り`) || spec.code !== code ||
            spec.drive !== drive || spec.length !== length || spec.width !== width || spec.height !== height ||
            spec.wheelbase !== 2860 || spec.turningRadius !== radius || spec.seats !== 8 ||
            spec.weight !== weight || spec.fuelEconomy?.cycle !== 'JC08' || spec.fuelEconomy.kmPerL !== economy)
          report('Nissan SERENA C26 November 2015 grade differs from official PDF and grade page')
      } else if (slug === 'serena' && spec.source === 'https://history.nissan.co.jp/SERENA/C26/1011/PDF/serena_specification.pdf#page=1') {
        if (spec.sourceColumn !== '20X S-HYBRID / 2WD / DAA-HC26 / 8' ||
            !spec.grade.startsWith('2012年8月 20X S-HYBRID ') || spec.drive !== 'FF' ||
            spec.code !== 'DAA-HC26' || spec.seats !== 8 ||
            spec.gradeSource !== 'https://history.nissan.co.jp/SERENA/C26/1011/c261011g23.html?gradeID=G23&model=SERENA' ||
            spec.releaseSource !== 'https://global.nissannews.com/ja-JP/releases/120801-01-j') {
          report('Nissan SERENA C26 S-HYBRID column, grade or release differs')
        }
      } else if (slug === 'serena' && spec.source === 'https://history.nissan.co.jp/ARCHIVES/PDF/SERENA/C27/20211124/serena_specsheet.pdf#page=3') {
        if (spec.sourceColumn !== 'X / 2WD / 5AA-GC27 / 8' ||
            !spec.grade.startsWith('2021年11月 X 2.0L S-HYBRID・FF・8人乗り') ||
            spec.drive !== 'FF' || spec.code !== '5AA-GC27' || spec.seats !== 8) {
          report('Nissan SERENA C27 X grade table column differs')
        }
      } else if (slug === 'serena' && spec.source === 'https://history.nissan.co.jp/ARCHIVES/PDF/SERENA/C28/20241003/serena_specsheet.pdf#page=3') {
        const cols = new Map([
          ['X / 4WD（オートコントロール4WD） / 5BA-NC28 / 8', ['5BA-NC28', 8, 4690, 1695, 1895, 1780, 11.6, '2024年10月 X ', false]],
          ['XV / 4WD（オートコントロール4WD） / 5BA-NC28 / 8', ['5BA-NC28', 8, 4690, 1695, 1895, 1790, 11.6, '2024年10月 XV ', false]],
          ['e-4ORCE X / 4WD / 6AA-SNC28 / 7', ['6AA-SNC28', 7, 4690, 1695, 1885, 1900, 17.0, '2024年11月 e-4ORCE X ', true]],
          ['e-4ORCE XV / 4WD / 6AA-SNC28 / 7', ['6AA-SNC28', 7, 4690, 1695, 1885, 1920, 16.2, '2024年11月 e-4ORCE XV ', true]],
        ])
        const expected = cols.get(spec.sourceColumn)
        if (!expected || !spec.grade.startsWith(expected[7]) ||
            spec.code !== expected[0] || spec.seats !== expected[1] ||
            spec.length !== expected[2] || spec.width !== expected[3] || spec.height !== expected[4] ||
            spec.weight !== expected[5] || spec.fuelEconomy?.cycle !== 'WLTC' ||
            spec.fuelEconomy.kmPerL !== expected[6] || spec.drive !== '4WD' ||
            spec.turningRadius !== 5.7 || spec.wheelbase !== 2870 ||
            (expected[8] && spec.releaseSource !== 'https://global.nissannews.com/ja-JP/releases/241101-01-j')) {
          report('Nissan SERENA C28 4WD grade or release differs')
        }
      } else if (slug === 'serena' && spec.source === 'https://history.nissan.co.jp/ARCHIVES/PDF/SERENA/C28/20221128/serena_specsheet.pdf#page=3') {
        const launchColumns = new Map([
          ['X / 2WD / 5BA-C28 / 8 / standard 205/65R16', ['5BA-C28', 8, 1670, 13.4, '2022年11月 X ', null]],
          ['XV / 2WD / 5BA-C28 / 8', ['5BA-C28', 8, 1680, 13.0, '2022年12月 XV ', 'https://global.nissannews.com/ja-JP/releases/221221-00-j']],
          ['e-POWER X / 2WD / 6AA-GC28 / 8', ['6AA-GC28', 8, 1790, 20.6, '2023年4月 e-POWER X ', 'https://global.nissannews.com/ja-JP/releases/230413-01-j']],
          ['e-POWER XV / 2WD / 6AA-GC28 / 8', ['6AA-GC28', 8, 1810, 19.3, '2023年4月 e-POWER XV ', 'https://global.nissannews.com/ja-JP/releases/230413-01-j']],
        ])
        const launch = launchColumns.get(spec.sourceColumn ?? spec.sourceTableColumn)
        if (launch && (spec.code !== launch[0] || spec.seats !== launch[1] ||
            spec.weight !== launch[2] || spec.fuelEconomy?.cycle !== 'WLTC' ||
            spec.fuelEconomy.kmPerL !== launch[3] || !spec.grade.startsWith(launch[4]) ||
            (launch[5] && spec.releaseSource !== launch[5]) || spec.drive !== 'FF' ||
            spec.length !== 4690 || spec.width !== 1695 || spec.height !== 1870 ||
            spec.turningRadius !== 5.7)) {
          report('Nissan SERENA 2022 launch XV/X grade column measurements differ')
        }
        const gas = spec.sourceColumn === 'ハイウェイスターV / 2WD / 5BA-FC28 / 8'
        const match = /^(e-POWER X|e-POWER LUXION|e-POWER ハイウェイスターV) \/ 2WD \/ (6AA-GC28|6AA-GFC28) \/ ([78])$/.exec(spec.sourceColumn)
        if (launch) {
          // Launch X and XV rows have exact column checks above.
        } else if (gas) {
          if (!spec.grade.startsWith('2022年12月 ハイウェイスターV ') || spec.drive !== 'FF' ||
              spec.code !== '5BA-FC28' || spec.seats !== 8 ||
              spec.releaseSource !== 'https://global.nissannews.com/ja-JP/releases/221221-00-j') {
            report('Nissan SERENA gasoline grade table or release differs')
          }
        } else if (!match || !spec.grade.startsWith('2023年4月 ' + match[1] + ' ') ||
            spec.drive !== 'FF' || spec.code !== match[2] || spec.seats !== +match[3] ||
            (match[1] === 'e-POWER LUXION' ? match[2] !== '6AA-GC28' || match[3] !== '7' :
              match[1] === 'e-POWER X' ? match[2] !== '6AA-GC28' || match[3] !== '8' :
                match[2] !== '6AA-GFC28' || match[3] !== '8') ||
            spec.releaseSource !== 'https://global.nissannews.com/ja-JP/releases/230413-01-j') {
          report('Nissan SERENA PDF grade table or e-POWER release differs')
        }
      } else if (slug === 'roox' && !/^nissan-202306-roox-phase38-/.test(spec.id) && spec.source === 'https://history.nissan.co.jp/ARCHIVES/PDF/ROOX/BA1/20230417/roox_specsheet.pdf#page=3') {
        const columns = new Map([
          ['S / 2WD / 5AA-B44A / 4', ['S', 'FF', '5AA-B44A', 1780, 950]],
          ['Xターボ / 2WD / 4AA-B45A / 4', ['Xターボ', 'FF', '4AA-B45A', 1780, 970]],
          ['S / 4WD / 5AA-B47A / 4', ['S', '4WD', '5AA-B47A', 1800, 1010]],
        ])
        const [trim, drive, code, height, weight] = columns.get(spec.sourceColumn) ?? []
        if (!trim || !spec.grade.startsWith(`2023年6月 ${trim} `) ||
            spec.drive !== drive || spec.code !== code || spec.seats !== 4 ||
            spec.length !== 3395 || spec.width !== 1475 || spec.height !== height ||
            spec.wheelbase !== 2495 || spec.weight !== weight ||
            spec.releaseSource !== 'https://global.nissannews.com/ja-JP/releases/230417-01-j') {
          report('Nissan ROOX 2023 catalog grade, drive or standard weight differs')
        }
      } else if (slug === 'roox' && /^nissan-202509-roox-phase30-/.test(spec.id)) {
        const columns = {
          'x-pp-ff': ['ハイウェイスターX プロパイロットエディション', 'FF', '5BA-BB1A', 970, false],
          'turbo-pp-ff': ['ハイウェイスターGターボ プロパイロットエディション', 'FF', '4BA-BB2A', 990, true],
          'x-4wd': ['ハイウェイスターX', '4WD', '5BA-BB5A', 1020, false],
          'x-pp-4wd': ['ハイウェイスターX プロパイロットエディション', '4WD', '5BA-BB5A', 1030, false],
          'turbo-pp-4wd': ['ハイウェイスターGターボ プロパイロットエディション', '4WD', '4BA-BB6A', 1040, true],
        }
        const column = spec.id.replace('nissan-202509-roox-phase30-', '')
        const [trim, drive, code, weight, turbo] = columns[column] ?? []
        if (!trim || spec.source !== 'https://history.nissan.co.jp/ARCHIVES/PDF/ROOX/BA2/20250919/roox_specsheet.pdf#page=3' ||
            spec.sourceColumn !== `${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / ${column} / standard` ||
            !spec.grade.startsWith(`2025年9月 ${trim}・${drive}・CVT・4人乗り`) ||
            spec.code !== code || spec.drive !== drive || spec.seats !== 4 ||
            spec.length !== 3395 || spec.width !== 1475 || spec.height !== (drive === 'FF' ? 1785 : 1805) ||
            spec.wheelbase !== 2495 || spec.weight !== weight ||
            spec.powertrain !== `BR06 0.659L ガソリン${turbo ? 'ICターボ' : ''}・CVT` ||
            spec.turningRadius !== (turbo ? 4.8 : 4.5) ||
            spec.fuelEconomy?.cycle !== 'WLTC' ||
            spec.fuelEconomy.kmPerL !== (drive === 'FF' ? (turbo ? 19.3 : 21.0) : (turbo ? 17.4 : 18.8))) {
          report('Nissan ROOX BA2 equipment and grade weight column differs')
        }
      } else if (slug === 'roox' && /^nissan-202509-roox-phase35-/.test(spec.id)) {
        const columns = {
          'ff-2': ['X', 'FF', '5BA-BB1A', 960, 1785, 21.0],
          'ff-3': ['ハイウェイスターX', 'FF', '5BA-BB1A', 960, 1785, 21.0],
          '4wd-2': ['X', '4WD', '5BA-BB5A', 1010, 1805, 18.8],
        }
        const number = spec.id.replace('nissan-202509-roox-phase35-', '')
        const [trim, drive, code, weight, height, economy] = columns[number] ?? []
        if (!trim || spec.source !== 'https://history.nissan.co.jp/ARCHIVES/PDF/ROOX/BA2/20250919/roox_specsheet.pdf#page=3' ||
            spec.sourceColumn !== `${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / ${number.split('-')[1]} / ${weight}kg / standard` ||
            !spec.grade.startsWith(`2025年9月 ${trim}・${drive}・CVT・4人乗り`) ||
            spec.code !== code || spec.drive !== drive || spec.seats !== 4 ||
            spec.length !== 3395 || spec.width !== 1475 || spec.height !== height ||
            spec.wheelbase !== 2495 || spec.turningRadius !== 4.5 || spec.weight !== weight ||
            spec.fuelEconomy?.cycle !== 'WLTC' || spec.fuelEconomy.kmPerL !== economy) {
          report('Nissan ROOX BA2 additional grade column differs')
        }
      } else if (slug === 'roox' && /^nissan-202002-roox-phase37-/.test(spec.id)) {
        const columns = {
          'ff-2': ['X', 'FF', '5AA-B44A', 950, false, 20.8, 1780],
          'ff-4': ['ハイウェイスターX プロパイロットエディション', 'FF', '5AA-B44A', 970, false, 20.8, 1780],
          'ff-5': ['ハイウェイスターGターボ プロパイロットエディション', 'FF', '4AA-B45A', 1000, true, 18.8, 1780],
          '4wd-6': ['S', '4WD', '5AA-B47A', 1000, false, 18.2, 1800],
          '4wd-7': ['X', '4WD', '5AA-B47A', 1010, false, 18.2, 1800],
          '4wd-9': ['ハイウェイスターX プロパイロットエディション', '4WD', '5AA-B47A', 1030, false, 18.2, 1800],
          '4wd-10': ['ハイウェイスターGターボ プロパイロットエディション', '4WD', '4AA-B48A', 1050, true, 16.4, 1800],
        }
        const number = spec.id.replace('nissan-202002-roox-phase37-', '')
        const [trim, drive, code, weight, turbo, economy, height] = columns[number] ?? []
        if (!trim || spec.source !== 'https://history.nissan.co.jp/ARCHIVES/PDF/ROOX/BA1/20200225/roox_specsheet.pdf#page=2' ||
            spec.sourceColumn !== `${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / ${number.split('-')[1]} / ${weight}kg / 2020 launch standard` ||
            spec.grade !== `2020年2月 ${trim}・${drive}・CVT・4人乗り（メーカーオプション非装着）` ||
            spec.code !== code || spec.drive !== drive || spec.seats !== 4 ||
            spec.length !== 3395 || spec.width !== 1475 || spec.height !== height ||
            spec.wheelbase !== 2495 || spec.turningRadius !== (turbo ? 4.8 : 4.5) || spec.weight !== weight ||
            spec.powertrain !== `BR06 0.659L ガソリン${turbo ? 'ICターボ' : ''}＋SM21マイルドハイブリッド・CVT` ||
            spec.fuelEconomy?.cycle !== 'WLTC' || spec.fuelEconomy.kmPerL !== economy) {
          report('Nissan ROOX 2020 launch grade column differs')
        }
      } else if (slug === 'roox' && /^nissan-202306-roox-phase38-/.test(spec.id)) {
        const columns = {
          'ff-4': ['ハイウェイスターX', 'FF', '5AA-B44A', 960, false, 20.9],
          'ff-5': ['ハイウェイスターX プロパイロットエディション', 'FF', '5AA-B44A', 980, false, 20.9],
          'ff-6': ['ハイウェイスターGターボ', 'FF', '4AA-B45A', 990, true, 19.2],
          'ff-7': ['ハイウェイスターGターボ プロパイロットエディション', 'FF', '4AA-B45A', 1010, true, 19.2],
          '4wd-4': ['ハイウェイスターX', '4WD', '5AA-B47A', 1020, false, 19.0],
          '4wd-5': ['ハイウェイスターX プロパイロットエディション', '4WD', '5AA-B47A', 1040, false, 19.0],
          '4wd-6': ['ハイウェイスターGターボ', '4WD', '4AA-B48A', 1040, true, 17.5],
          '4wd-7': ['ハイウェイスターGターボ プロパイロットエディション', '4WD', '4AA-B48A', 1060, true, 17.5],
        }
        const number = spec.id.replace('nissan-202306-roox-phase38-', '')
        const [trim, drive, code, weight, turbo, economy] = columns[number] ?? []
        if (!trim || spec.source !== 'https://history.nissan.co.jp/ARCHIVES/PDF/ROOX/BA1/20230417/roox_specsheet.pdf#page=3' ||
            spec.releaseSource !== 'https://global.nissannews.com/ja-JP/releases/230417-01-j' ||
            spec.sourceColumn !== `${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / ${number.split('-')[1]} / ${weight}kg / 2023 facelift standard` ||
            spec.grade !== `2023年6月 ${trim}・${drive}・CVT・4人乗り（2023年4月発表、メーカーオプション非装着）` ||
            spec.code !== code || spec.drive !== drive || spec.seats !== 4 ||
            spec.length !== 3395 || spec.width !== 1475 || spec.height !== (drive === 'FF' ? 1780 : 1800) ||
            spec.wheelbase !== 2495 || spec.turningRadius !== (turbo ? 4.8 : 4.5) || spec.weight !== weight ||
            spec.powertrain !== `BR06 0.659L ガソリン${turbo ? 'ICターボ' : ''}＋SM21マイルドハイブリッド・CVT` ||
            spec.fuelEconomy?.cycle !== 'WLTC' || spec.fuelEconomy.kmPerL !== economy) {
          report('Nissan ROOX 2023 facelift grade column differs')
        }
      } else if (slug === 'roox' && /^https:\/\/history\.nissan\.co\.jp\/ARCHIVES\/PDF\/ROOX\/(?:BA1\/20200225\/roox_specsheet\.pdf#page=2|BA2\/20250919\/roox_specsheet\.pdf#page=3)$/.test(spec.source)) {
        const old = spec.source.includes('/BA1/')
        const ff = spec.sourceColumn === 'ハイウェイスターGターボ / 2WD / 4BA-BB2A / 4'
        const code = old ? '4AA-B48A' : ff ? '4BA-BB2A' : '4BA-BB6A'
        const drive = ff ? 'FF' : '4WD'
        if (spec.sourceColumn !== `ハイウェイスターGターボ / ${ff ? '2WD' : '4WD'} / ${code} / 4` ||
            !spec.grade.startsWith(old ? '2020年2月 ハイウェイスターGターボ・4WD' : `2025年9月 ハイウェイスターGターボ・${ff ? '2WD' : '4WD'}`) ||
            (old && ff) || spec.code !== code || spec.drive !== drive || spec.seats !== 4) {
          report('Nissan ROOX PDF grade table column differs from selected grade')
        }
      } else if (slug === 'delica-d5' && /^https:\/\/www\.mitsubishi-motors\.co\.jp\/lineup\/delica_d5\/spec\/pdf\/delica_d5_(?:roadest_)?spec\.pdf#page=[12]$/.test(spec.source)) {
        const match = /^(ROADEST (?:G|D)-Power package|P|URBAN GEAR G-Power Package) \/ (2WD|4WD) \/ (DBA-CV[25]W|LDA-CV1W|3DA-CV1W) \/ ([78])$/.exec(spec.sourceColumn)
        const isRoadest = spec.source.includes('roadest_')
        if (!match || !spec.grade.startsWith(isRoadest ? '2016年9月 ' : '2024年11月 ') ||
            !spec.grade.includes(match[1]) || spec.drive !== match[2] || spec.code !== match[3] || spec.seats !== +match[4] ||
            (isRoadest ? !['ROADEST G-Power package', 'ROADEST D-Power package'].includes(match[1]) || spec.source.split('#')[1] !== 'page=1' ||
              (match[1] === 'ROADEST D-Power package' && (spec.code !== 'LDA-CV1W' || spec.weight !== 1890 || !spec.grade.includes('電動テールゲート非装着') || spec.fuelEconomy?.cycle !== 'JC08')) :
              match[1] === 'P' ? spec.source.split('#')[1] !== 'page=1' : spec.source.split('#')[1] !== 'page=2')) {
          report('Mitsubishi PDF grade table column differs from selected grade')
        }
      } else if (slug === 'cr-v' && spec.id === 'honda-202602-crv-ehev-rs-awd' &&
                 spec.source === 'https://www.honda.co.jp/CR-V/common/pdf/cr-v_spec_list.pdf#page=1') {
        if (spec.sourceColumn !== 'e:HEV RS / 4WD / 6AA-RS6 / 5 / standard' ||
            !spec.grade.startsWith('2026年2月 e:HEV RS 4WD・') ||
            spec.code !== '6AA-RS6' || spec.drive !== '4WD' || spec.seats !== 5 ||
            spec.length !== 4700 || spec.width !== 1865 || spec.height !== 1680 ||
            spec.wheelbase !== 2700 || spec.turningRadius !== 5.5 || spec.weight !== 1800 ||
            spec.fuelEconomy?.cycle !== 'WLTC' || spec.fuelEconomy.kmPerL !== 18.2 ||
            !spec.sourceCondition?.includes('BLACK EDITIONではない')) {
          report('Honda CR-V 2026 RS AWD column differs from manufacturer specification')
        }
      } else if (slug === 'cr-v' && spec.source === 'https://www.honda.co.jp/factbook/auto/CR-V/200610/18.html') {
        const columns = [
          ['ZX', '4WD', 'DBA-RE4', 1550, 11.6],
          ['X', '4WD', 'DBA-RE4', 1530, 11.6],
          ['ZLi', 'FF', 'DBA-RE3', 1500, 12.2],
        ]
        const row = /^honda-200610-crv-(\d+)$/.exec(spec.id)
        const [trim, drive, code, weight, economy] = columns[Number(row?.[1]) - 1] ?? []
        if (!trim || spec.sourceColumn !== `${trim} / ${drive} / ${code} / standard equipment` ||
            !spec.grade.startsWith(`2006年10月 ${trim} 2.4L`) || spec.code !== code ||
            spec.drive !== drive || spec.weight !== weight || spec.seats !== 5 ||
            spec.fuelEconomy?.cycle !== '10・15' || spec.fuelEconomy.kmPerL !== economy) {
          report('Honda CR-V 2006 release grade differs from official table')
        }
      } else if (slug === 'cr-v' && spec.source === 'https://www.honda.co.jp/factbook/auto/CR-V/201808/P33.pdf#page=1') {
        const match = /^(HYBRID EX|EX) \/ (FF|4WD) \/ (6AA-RT[56]|DBA-RW[12]) \/ ([57])$/.exec(spec.sourceColumn)
        if (!match || !spec.grade.startsWith(match[1] === 'HYBRID EX' ? '2018年11月 ' : '2018年8月 ') ||
            !spec.grade.includes(match[1]) || spec.drive !== match[2] || spec.code !== match[3] || spec.seats !== +match[4] ||
            (/^honda-201808-crv-ex-gas-4wd-/.test(spec.id) &&
              (spec.sourceColumn !== `EX / 4WD / DBA-RW2 / ${spec.seats}` ||
                ![5, 7].includes(spec.seats) || spec.weight !== (spec.seats === 5 ? 1570 : 1640) ||
                spec.length !== 4605 || spec.width !== 1855 || spec.height !== 1690 ||
                spec.wheelbase !== 2660 || spec.fuelEconomy !== undefined))) {
          report('Honda CR-V PDF grade table column differs from selected grade')
        }
      } else if (slug === 'cr-v' && spec.source === 'https://www.honda.co.jp/auto-archive/cr-v/2022/common/pdf/crv_spec_list.pdf#page=1' && spec.sourceColumn !== undefined) {
        const match = /^(e:HEV EX・BLACK EDITION|EX・BLACK EDITION) \/ (FF|4WD) \/ (6AA-RT[56]|6BA-RW[12]) \/ ([57])$/.exec(spec.sourceColumn)
        const hybrid = match?.[1].startsWith('e:HEV')
        if (!match || !spec.grade.startsWith(`2022年12月 ${match[1]} `) ||
            spec.drive !== match[2] || spec.code !== match[3] || spec.seats !== +match[4] ||
            hybrid !== spec.code.startsWith('6AA-') || (hybrid ? spec.seats !== 5 : spec.seats !== 7) ||
            spec.fuelEconomy?.cycle !== 'WLTC' || spec.fuelEconomy.kmPerL !==
              (hybrid ? (spec.drive === 'FF' ? 21.2 : 20.2) : (spec.drive === 'FF' ? 14.2 : 13.6)) ||
            spec.releaseSource !== 'https://global.honda/jp/news/2020/4200618-cr-v.html') {
          report('Honda CR-V 2022 BLACK EDITION column differs from registered grade')
        }
      } else if (slug === 'n-box' && spec.id === 'honda-202409-nbox-slope-ff') {
        if (spec.source !== 'https://www.honda.co.jp/factbook/auto/nbox/202409/4240926-n-box.pdf#page=12' ||
            spec.sourceColumn !== 'N-BOX スロープ / FF / 6BA-JF5 / 4 / standard' ||
            !spec.grade.startsWith('2024年9月 N-BOX スロープ・FF・CVT・4人乗り') ||
            spec.code !== '6BA-JF5' || spec.drive !== 'FF' || spec.seats !== 4 ||
            spec.length !== 3395 || spec.width !== 1475 || spec.height !== 1790 ||
            spec.wheelbase !== 2520 || spec.weight !== 960 ||
            spec.fuelEconomy?.cycle !== 'WLTC' || spec.fuelEconomy.kmPerL !== 21.1) {
          report('Honda N-BOX September 2024 slope FF factbook column differs')
        }
      } else if (slug === 'n-box' && spec.source === 'https://www.honda.co.jp/auto-archive/nbox/2017/common/pdf/nbox_spec_list.pdf#page=1') {
        const columns = [
          ['N-BOX C', '4WD', 1000, 23.6, 4.7],
          ['N-BOX G', 'FF', 950, 25.6, 4.5],
          ['N-BOX G', '4WD', 1000, 23.6, 4.7],
          ['N-BOX G・Lパッケージ', 'FF', 950, 25.6, 4.5],
          ['N-BOX G・Lパッケージ', '4WD', 1000, 23.6, 4.7],
          ['N-BOX G・ターボLパッケージ', 'FF', 960, 23.8, 4.5],
          ['N-BOX Custom G', 'FF', 960, 25.6, 4.5],
          ['N-BOX Custom G・ターボLパッケージ', 'FF', 980, 22.0, 4.7],
        ]
        const row = /^honda-201708-nbox-end-(\d+)$/.exec(spec.id)
        const [trim, drive, weight, economy, radius] = columns[Number(row?.[1]) - 1] ?? []
        const code = drive === 'FF' ? 'DBA-JF1' : 'DBA-JF2'
        if (!trim || spec.sourceColumn !== `${trim} / ${drive} / ${code} / 4 / standard seat` ||
            !spec.grade.startsWith(`2017年8月 ${trim} ${drive}・CVT`) ||
            spec.code !== code || spec.drive !== drive || spec.seats !== 4 ||
            spec.weight !== weight || spec.turningRadius !== radius ||
            spec.fuelEconomy?.cycle !== 'JC08' || spec.fuelEconomy.kmPerL !== economy) {
          report('Honda N-BOX first-generation archive grade column differs')
        }
      } else if (slug === 'n-box' && spec.source === 'https://www.honda.co.jp/auto-archive/nbox/2015-10/webcatalog/performance/spec/pdf/spec_nbox.pdf#page=1') {
        if (spec.sourceColumn !== 'N-BOX ターボLパッケージ / 4WD / DBA-JF2 / 4' ||
            !spec.grade.startsWith('2015年10月 N-BOX ターボLパッケージ') ||
            spec.drive !== '4WD' || spec.code !== 'DBA-JF2' || spec.seats !== 4 ||
            spec.fuelEconomy?.cycle !== 'JC08') {
          report('Honda N-BOX first-generation turbo 4WD PDF column differs from selected configuration')
        }
      } else if (slug === 'n-box' && /^honda-201708-nbox-second-/.test(spec.id)) {
        const columns = [
          ['G Honda SENSING', '4WD', 950, 25.4, false],
          ['G・EX Honda SENSING', 'FF', 930, 27.0, false],
          ['G・EX Honda SENSING', '4WD', 990, 24.2, false],
          ['G・Lターボ Honda SENSING', 'FF', 910, 25.6, false],
          ['G・EXターボ Honda SENSING', 'FF', 940, 25.6, false],
          ['G・EXターボ Honda SENSING', '4WD', 1000, 23.4, false],
          ['G・EX Honda SENSING', 'FF', 930, 27.0, true],
          ['G・EX Honda SENSING', '4WD', 1000, 24.2, true],
          ['G・Lターボ Honda SENSING', '4WD', 990, 23.0, true],
          ['G・EXターボ Honda SENSING', 'FF', 960, 25.0, true],
          ['G・EXターボ Honda SENSING', '4WD', 1020, 23.0, true],
        ]
        const row = /^honda-201708-nbox-second-(\d+)$/.exec(spec.id)
        const [trim, drive, weight, economy, custom] = columns[Number(row?.[1]) - 1] ?? []
        const code = drive === 'FF' ? 'DBA-JF3' : 'DBA-JF4'
        if (!trim || spec.source !== 'https://www.honda.co.jp/factbook/auto/nbox/201708/P26.pdf#page=1' ||
            spec.sourceColumn !== `${custom ? 'N-BOX Custom ' : ''}${trim} / ${drive} / ${code} / 4` ||
            !spec.grade.startsWith(`2017年8月 N-BOX${custom ? ' Custom' : ''} ${trim} ${drive}`) ||
            spec.code !== code || spec.drive !== drive || spec.seats !== 4 || spec.weight !== weight ||
            spec.fuelEconomy?.cycle !== 'JC08' || spec.fuelEconomy.kmPerL !== economy) {
          report('Honda N-BOX second-generation launch grade differs')
        }
      } else if (slug === 'n-box' && /^honda-202310-nbox-phase30-/.test(spec.id)) {
        const columns = {
          'slope-4wd': ['N-BOX スロープ', '4WD', 1020, 19.1, 4.8, false],
          'custom-ff': ['N-BOX CUSTOM', 'FF', 920, 21.5, 4.5, false],
          'custom-4wd': ['N-BOX CUSTOM', '4WD', 980, 19.4, 4.8, false],
          'custom-slope-4wd': ['N-BOX CUSTOM スロープ', '4WD', 1030, 19.0, undefined, false],
        }
        const column = spec.id.replace('honda-202310-nbox-phase30-', '')
        const [trim, drive, weight, economy, radius, turbo] = columns[column] ?? []
        const code = drive === 'FF' ? '6BA-JF5' : '6BA-JF6'
        if (!trim || spec.source !== 'https://www.honda.co.jp/factbook/auto/nbox/202310/4231005-n-box.pdf#page=37' ||
            spec.sourceColumn !== `${trim} / ${drive} / ${code} / 4 / ${column.replace(/-(?:ff|4wd)$/, '')} / standard` ||
            !spec.grade.startsWith(`2023年10月 ${trim}・${drive}・CVT・4人乗り`) ||
            spec.code !== code || spec.drive !== drive || spec.seats !== 4 ||
            spec.length !== 3395 || spec.width !== 1475 || spec.height !== (drive === 'FF' ? 1790 : 1815) ||
            spec.wheelbase !== 2520 || spec.turningRadius !== radius || spec.weight !== weight ||
            spec.powertrain !== `S07B 0.658L ガソリン${turbo ? 'ターボ' : ''}・CVT` ||
            spec.fuelEconomy?.cycle !== 'WLTC' || spec.fuelEconomy.kmPerL !== economy) {
          report('Honda N-BOX 2023 launch grade or WLTC column differs')
        }
      } else if (slug === 'n-box' && /^https:\/\/www\.honda\.co\.jp\/factbook\/auto\/nbox\/(?:201708\/P26\.pdf#page=1|202310\/4231005-n-box\.pdf#page=37)$/.test(spec.source)) {
        const match = /^(G・Lターボ Honda SENSING|N-BOX Custom G・Lターボ Honda SENSING|N-BOX|N-BOX CUSTOM ターボ) \/ (FF|4WD) \/ (DBA-JF[34]|6BA-JF[56]) \/ 4$/.exec(spec.sourceColumn)
        const year = spec.source.includes('/201708/') ? '2017年8月 ' : '2023年10月 '
        if (!match || !spec.grade.startsWith(year) || !spec.grade.includes(match[1]) ||
            spec.drive !== match[2] || spec.code !== match[3] || spec.seats !== 4 ||
            (year === '2017年8月 ' ? !match[3].startsWith('DBA-') : !match[3].startsWith('6BA-'))) {
          report('Honda N-BOX PDF grade table column differs from selected grade')
        }
      } else if (slug === 'solio' && spec.source === 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/wagonrsolio/173.pdf' &&
          /-awd-cvt$/.test(spec.id)) {
        const match = /^(HYBRID MZ|G) \/ 4WD \/ (DAA-MA36S|DBA-MA26S)$/.exec(spec.sourceColumn)
        if (!match || !spec.grade.startsWith('2015年8月 ' + match[1] + ' ') ||
            spec.drive !== '4WD' || spec.code !== match[2] || spec.seats !== 5 ||
            match[2] !== (match[1] === 'G' ? 'DBA-MA26S' : 'DAA-MA36S')) {
          report('Suzuki SOLIO 2015 mild hybrid and gasoline 4WD PDF columns differ')
        }
      } else if (slug === 'solio' && spec.source === 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/wagonrsolio/175.pdf') {
        if (spec.sourceColumn !== 'HYBRID SZ / 2WD / DAA-MA46S' ||
            !spec.grade.startsWith('2016年11月 HYBRID SZ ') || spec.drive !== '2WD' ||
            spec.code !== 'DAA-MA46S' || spec.seats !== 5) {
          report('Suzuki SOLIO 2016 parallel hybrid PDF column differs')
        }
      } else if (slug === 'spacia' && spec.source === 'https://www.suzuki.co.jp/car/spacia_gear/detail/pdf/detail.pdf#page=1') {
        const match = /^(HYBRID XZ(?:ターボ)?) \/ (2WD|4WD) \/ (5AA-MK94S|4AA-MK54S) \/ 4$/.exec(spec.sourceColumn)
        const turbo = match?.[1].endsWith('ターボ')
        if (!match || !spec.grade.startsWith(`2024年9月 スペーシア ギア ${match[1]}`) ||
            spec.drive !== match[2] || spec.code !== match[3] || spec.seats !== 4 ||
            match[3] !== (turbo ? '4AA-MK54S' : '5AA-MK94S') ||
            spec.releaseSource !== 'https://www.suzuki.co.jp/release/a/2024/0920/') {
          report('Suzuki Spacia Gear powertrain or drive column differs')
        }
      } else if (slug === 'wagon-r-smile' && /^suzuki-202108-smile-hybrid-s-/.test(spec.id)) {
        const row = /^suzuki-202108-smile-hybrid-s-(\d+)$/.exec(spec.id)
        const [drive, machine, weight, economy] = [['FF', 'SBSB', 860, 25.1], ['4WD', 'SBSP', 910, 23.6]][Number(row?.[1]) - 1] ?? []
        if (!drive || spec.source !== 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/wagonr/77.pdf' ||
            spec.sourceColumn !== `HYBRID S / ${drive === 'FF' ? '2WD' : drive} / ${machine}` ||
            !spec.grade.startsWith('2021年8月 HYBRID S ') || spec.code !== '5AA-MX91S' ||
            spec.drive !== drive || spec.seats !== 4 || spec.weight !== weight ||
            spec.fuelEconomy?.cycle !== 'WLTC' || spec.fuelEconomy.kmPerL !== economy) {
          report('Suzuki WAGON R SMILE 2021 HYBRID S column differs')
        }
      } else if (slug === 'jimny' && spec.source === 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/jimnysmall/195.pdf') {
        const columns = [
          ['JC', '4AT', 'GJCR-J', 1090, 13.6],
          ['JL', '5MT', 'GJLU', 1070, 15.0],
          ['JL', '4AT', 'GJLR', 1090, 13.6],
        ]
        const row = /^suzuki-201807-sierra-(\d+)$/.exec(spec.id)
        const [trim, gearbox, machine, weight, economy] = columns[Number(row?.[1]) - 1] ?? []
        if (!trim || spec.sourceColumn !== `${trim} / 4WD / ${gearbox} / ${machine}` ||
            !spec.grade.startsWith(`2018年7月 ジムニーシエラ ${trim} ${gearbox} `) ||
            spec.drive !== '4WD' || spec.code !== '3BA-JB74W' ||
            spec.seats !== 4 || spec.weight !== weight ||
            spec.fuelEconomy?.cycle !== 'WLTC' || spec.fuelEconomy.kmPerL !== economy) {
          report('Suzuki Jimny Sierra 2018 grade/gearbox column differs')
        }
      } else if (slug === 'solio' && /^https:\/\/www\.suzuki\.co\.jp\/suzuki_digital_library\/pdf\/1_auto\/wagonrsolio\/(171|172|173|174)\.pdf$/.test(spec.source)) {
        // Explicit archived column matrix guards against adjacent PDF columns
        // shifting the code, weight or fuel cycle. Option packages excluded.
        const sheet = Number(/wagonrsolio\/(\d+)\.pdf$/.exec(spec.source)[1])
        const columns = {
          171: [
            ['X', 'FF', 'FBXE-A', 'DBA-MA15S', 1030, 20.0],
            ['X', '4WD', 'FBXQ-A', 'DBA-MA15S', 1080, 18.8],
            ['S', 'FF', 'FBSE-A', 'DBA-MA15S', 1040, 20.0],
            ['S', '4WD', 'FBSQ-A', 'DBA-MA15S', 1090, 18.0],
          ],
          172: [
            ['BANDIT', 'FF', 'FSSE-A2', 'DBA-MA15S', 1040, 20.6],
            ['BANDIT', '4WD', 'FSSQ-A2', 'DBA-MA15S', 1090, 18.0],
            ['BANDIT アイドリングストップ', 'FF', 'FSSE-CA2', 'DBA-MA15S', 1050, 21.8],
          ],
          173: [
            ['HYBRID MZ', 'FF', 'FBZB', 'DAA-MA36S', 950, 27.8],
            ['HYBRID MX', '4WD', 'FBXP', 'DAA-MA36S', 990, 23.8],
            ['G', 'FF', 'FBGE', 'DBA-MA26S', 930, 24.8],
          ],
          174: [
            ['BANDIT HYBRID MV', 'FF', 'FSVB', 'DAA-MA36S', 950, 27.8],
            ['BANDIT HYBRID MV', '4WD', 'FSVP', 'DAA-MA36S', 990, 23.8],
          ],
        }
        const row = /suzuki-(201101|201206|201508)-solio-(grade|bandit)-(\d+)$/.exec(spec.id)
        const [trim, drive, machine, code, weight, economy] = columns[sheet][Number(row?.[3]) - 1] ?? []
        const month = sheet === 171 ? '2011年1月' : sheet === 172 ? '2012年6月' : '2015年8月'
        if (!trim || spec.sourceColumn !== `${trim} / ${drive} / ${machine}` ||
            !spec.grade.startsWith(`${month} ${trim} ${drive}・CVT`) ||
            spec.code !== code || spec.drive !== drive || spec.seats !== 5 ||
            spec.weight !== weight || spec.fuelEconomy?.cycle !== 'JC08' ||
            spec.fuelEconomy.kmPerL !== economy ||
            (sheet < 173 && spec.powertrain.includes('ハイブリッド')) ||
            (sheet >= 173 && (trim.startsWith('HYBRID') || trim.includes('HYBRID')) !== spec.powertrain.includes('マイルドハイブリッド'))) {
          report('Suzuki Solio launch column differs from official archive')
        }
      } else if (slug === 'spacia' && /^suzuki-202311-spacia-custom-\d+$/.test(spec.id)) {
        const columns = [
          ['HYBRID GS', 'FF', 'ZSGB', '5AA-MK94S', 890, 23.9, 4.4],
          ['HYBRID GS', '4WD', 'ZSGP', '5AA-MK94S', 940, 22.4, 4.4],
        ]
        const row = /^suzuki-202311-spacia-custom-(\d+)$/.exec(spec.id)
        const [trim, drive, machine, code, weight, economy, radius] = columns[Number(row?.[1]) - 1] ?? []
        if (!trim || spec.source !== 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/palette/215.pdf' ||
            spec.sourceColumn !== `${trim} / ${drive === 'FF' ? '2WD' : drive} / ${machine}` ||
            !spec.grade.startsWith(`2023年11月 スペーシア カスタム ${trim} ${drive}`) ||
            spec.code !== code || spec.drive !== drive || spec.seats !== 4 ||
            spec.weight !== weight || spec.turningRadius !== radius ||
            spec.fuelEconomy?.cycle !== 'WLTC' || spec.fuelEconomy.kmPerL !== economy) {
          report('Suzuki Spacia Custom 2023 grade column differs')
        }
      } else if (slug === 'spacia' && /^https:\/\/www\.suzuki\.co\.jp\/suzuki_digital_library\/pdf\/1_auto\/palette\/(84|86|87)\.pdf$/.test(spec.source)) {
        const sheet = /palette\/(84|86|87)\.pdf$/.exec(spec.source)[1]
        const expected = {
          84: [
            ['ZSGE', 'FF', 860, 27.8], ['ZSGQ', '4WD', 910, 26.8],
            ['ZSXE', 'FF', 870, 27.8], ['ZSXE-R', 'FF', 880, 27.8],
            ['ZSXQ', '4WD', 920, 26.8], ['ZSXQ-R', '4WD', 930, 26.8],
            ['ZSTE', 'FF', 900, 26.0], ['ZSTQ', '4WD', 950, 25.0],
          ],
          86: [['ZBXB-J', '2WD', 870, 28.2], ['ZBXP-J', '4WD', 920, 26.4], ['ZBGP-J', '4WD', 900, 26.4]],
          87: [
            ['ZTXB-J', '2WD', 900, 25.6], ['ZTXP-J', '4WD', 950, 24.0],
            ['ZSXB-J', '2WD', 890, 28.2], ['ZSXP-J', '4WD', 940, 26.4],
            ['ZSGB-J', '2WD', 880, 28.2], ['ZSGP-J', '4WD', 930, 26.4],
          ],
        }
        const group = sheet === '86' ? 'normal' : 'custom'
        const month = sheet === '84' ? '2013年6月 ' : '2017年12月 '
        const row = new RegExp(`^suzuki-${sheet === '84' ? '201306' : '201712'}-spacia-${group}-(\\d+)$`).exec(spec.id)
        const [machine, drive, weight, economy] = expected[sheet][Number(row?.[1]) - 1] ?? []
        if (!machine || !spec.grade.startsWith(month + 'スペーシア ') ||
            !spec.grade.includes(`機種記号${machine}`) || !spec.sourceColumn.endsWith(` / ${drive} / ${machine}`) ||
            spec.drive !== drive || spec.code !== (sheet === '84' ? 'DBA-MK32S' : 'DAA-MK53S') ||
            spec.seats !== 4 || spec.weight !== weight || spec.fuelEconomy?.cycle !== 'JC08' ||
            spec.fuelEconomy.kmPerL !== economy) {
          report('Suzuki Spacia archive column differs from registered grade, drive or equipment')
        }
      } else if (slug === 'hustler' && spec.source === 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/hustler/90.pdf') {
        const columns = [
          ['A','FF','5MT','HBAF',750,23.4], ['A','FF','CVT','HBAE',770,26.0],
          ['A','4WD','5MT','HBAJ',800,23.2], ['A','4WD','CVT','HBAQ',820,25.2],
          ['G','FF','5MT','HBGF-W',770,24.4], ['G','FF','CVT','HBGE-W',790,29.2],
          ['G','4WD','5MT','HBGJ',820,24.2], ['G','4WD','CVT','HBGQ',840,28.0],
          ['Gターボ','FF','CVT','HTGE-W',810,26.8], ['Gターボ','4WD','CVT','HTGQ',860,25.0],
          ['X','FF','CVT','HBXE-W',800,29.2], ['X','4WD','CVT','HBXQ',850,28.0],
          ['Xターボ','FF','CVT','HTXE-W',820,26.8], ['Xターボ','4WD','CVT','HTXQ',870,25.0],
        ]
        const row = /^suzuki-201401-hustler-(\d+)$/.exec(spec.id)
        const [trim, drive, gearbox, machine, weight, economy] = columns[Number(row?.[1]) - 1] ?? []
        if (!trim || +row[1] === 6 || spec.sourceColumn !== `${trim} / ${drive} / ${gearbox} / ${machine}` ||
            !spec.grade.startsWith(`2014年1月 ${trim} `) || !spec.grade.includes(`機種記号${machine}`) ||
            spec.drive !== drive || !spec.powertrain.endsWith(gearbox) || spec.code !== 'DBA-MR31S' ||
            spec.seats !== 4 || spec.weight !== weight || spec.fuelEconomy?.cycle !== 'JC08' ||
            spec.fuelEconomy.kmPerL !== economy ||
            spec.releaseSource !== 'https://www.suzuki.co.jp/release/a/2013/1224/index.html') {
          report('Suzuki HUSTLER 2014 gearbox or grade column differs from official archive')
        }
      } else if (slug === 'stepwgn' && spec.source === 'https://www.honda.co.jp/auto-archive/stepwgn/normal/2017/common/pdf/stepwgn_spec_list.pdf#page=1') {
        // The two bracketed fuel/weight numbers are optional equipment, not
        // another standard grade. Check the explicitly chosen table column.
        const columns = [
          ['SPADA・Cool Spirit Honda SENSING', 'FF', 'DBA-RP3', 1700, 15.4],
          ['SPADA・Cool Spirit Honda SENSING', '4WD', 'DBA-RP4', 1770, 15.0],
          ['SPADA Honda SENSING', 'FF', 'DBA-RP3', 1690, 16.0],
          ['SPADA Honda SENSING', '4WD', 'DBA-RP4', 1770, 15.0],
          ['G・EX Honda SENSING', 'FF', 'DBA-RP1', 1680, 16.2],
          ['G・EX Honda SENSING', '4WD', 'DBA-RP2', 1760, 14.5],
          ['G Honda SENSING', 'FF', 'DBA-RP1', 1670, 16.2],
          ['G Honda SENSING', '4WD', 'DBA-RP2', 1760, 14.5],
          ['B（SENSING非標準）', 'FF', 'DBA-RP1', 1630, 17.0],
          ['B（SENSING非標準）', '4WD', 'DBA-RP2', 1720, 15.4],
        ]
        const row = /^honda-201605-stepwgn-(\d+)$/.exec(spec.id)
        const [trim, drive, code, weight, economy] = columns[Number(row?.[1]) - 1] ?? []
        if (!trim || spec.sourceColumn !== `${trim} / ${drive} / ${code} / 7` ||
            !spec.grade.startsWith(`2016年5月 ${trim} `) || spec.drive !== drive ||
            spec.code !== code || spec.seats !== 7 || spec.weight !== weight ||
            spec.fuelEconomy?.cycle !== 'JC08' || spec.fuelEconomy.kmPerL !== economy ||
            spec.releaseSource !== 'https://global.honda/jp/news/2016/4160512-stepwgn.html') {
          report('Honda STEP WGN 2016 table column differs from registered standard grade')
        }
      } else if (slug === 'stepwgn' && spec.source === 'https://www.honda.co.jp/factbook/auto/STEPWGN/220526/4220526-stepwgn.pdf#page=35') {
        const columns = [
          ['e:HEV SPADA', 'FF', '6AA-RP8', 19.6],
          ['e:HEV SPADA PREMIUM LINE', 'FF', '6AA-RP8', 19.5],
          ['AIR', 'FF', '5BA-RP6', 13.9], ['AIR', '4WD', '5BA-RP7', 13.3],
          ['SPADA', 'FF', '5BA-RP6', 13.7], ['SPADA', '4WD', '5BA-RP7', 13.1],
          ['SPADA PREMIUM LINE', 'FF', '5BA-RP6', 13.2],
          ['SPADA PREMIUM LINE', '4WD', '5BA-RP7', 13.1],
        ]
        const row = /^honda-202205-stepwgn-(\d+)$/.exec(spec.id)
        const [trim, drive, code, economy] = columns[Number(row?.[1]) - 1] ?? []
        if (!trim || spec.sourceColumn !== `${trim} / ${drive} / ${code} / 7` ||
            !spec.grade.startsWith(`2022年5月 ${trim} `) || spec.drive !== drive ||
            spec.code !== code || spec.seats !== 7 || spec.fuelEconomy?.cycle !== 'WLTC' ||
            spec.fuelEconomy.kmPerL !== economy ||
            spec.releaseSource !== 'https://global.honda/jp/news/2022/4220526-stepwgn.html') {
          report('Honda STEP WGN 2022 launch column differs from registered grade')
        }
      } else if (slug === 'freed' && /^honda-202206-freed-archive-/.test(spec.id)) {
        const columns = [
          ['G', 'FF', '5BA-GB5', 6, 1710, 1350, 17.0, 'gas'],
          ['G', '4WD', '5BA-GB6', 7, 1735, 1440, 15.6, 'gas'],
          ['HYBRID G', 'FF', '6AA-GB7', 6, 1710, 1410, 20.9, 'hybrid'],
          ['HYBRID G', '4WD', '6AA-GB8', 6, 1735, 1500, 19.8, 'hybrid'],
          ['CROSSTAR', 'FF', '5BA-GB5', 6, 1710, undefined, 17.0, 'gas'],
          ['HYBRID CROSSTAR', '4WD', '6AA-GB8', 6, 1735, undefined, 19.8, 'hybrid'],
        ]
        const index = Number(spec.id.match(/-(\d+)$/)?.[1]) - 1
        const [trim, drive, code, seats, height, weight, economy, kind] = columns[index] ?? []
        if (!trim || spec.source !== 'https://www.honda.co.jp/auto-archive/freed/2024/common/pdf/freed_spec_list.pdf#page=1' ||
            spec.gradeSource !== 'https://www.honda.co.jp/auto-archive/freed/2024/webcatalog/type/compare/' ||
            spec.releaseSource !== 'https://global.honda/jp/news/2022/4220623-freed.html' ||
            spec.sourceColumn !== `${trim} / ${drive} / ${code} / ${seats} / 2024-05 archive / no options` ||
            !spec.grade.startsWith(`2022年6月 ${trim} ${drive}・${seats}人乗り`) ||
            spec.code !== code || spec.drive !== drive || spec.seats !== seats || spec.weight !== weight ||
            spec.length !== 4265 || spec.width !== 1695 || spec.height !== height || spec.wheelbase !== 2740 ||
            spec.turningRadius !== 5.2 || spec.fuelEconomy?.cycle !== 'WLTC' ||
            spec.fuelEconomy.kmPerL !== economy || !spec.powertrain.includes(kind === 'gas' ? 'CVT' : 'i-DCD')) {
          report('Honda FREED 2022 CROSSTAR/seat/drive grade differs from 2024 archived source')
        }
      } else if (slug === 'cr-v' && /^honda-199812-crv-/.test(spec.id)) {
        const columns = [
          ['フルマーク', 'FF', 'GF-RD2', 4385, '4AT'],
          ['パフォーマ', '4WD', 'GF-RD1', 4480, '5MT'],
        ]
        const [trim, drive, code, length, gearbox] = columns.find(c => spec.id === `honda-199812-crv-${c[1].toLowerCase()}-${c[4].toLowerCase()}`) ?? []
        if (!trim || spec.source !== 'https://www.honda.co.jp/auto-archive/cr-v/2001/shogen98.html' ||
            spec.releaseSource !== 'https://global.honda/jp/news/1998/4981218.html' ||
            spec.sourceColumn !== `${trim} / ${drive} / ${code} / ${gearbox} / 5` ||
            !spec.grade.startsWith(`1998年12月 ${trim} `) || spec.code !== code || spec.drive !== drive ||
            spec.length !== length || spec.width !== 1750 || spec.height !== 1710 || spec.wheelbase !== 2620 ||
            spec.turningRadius !== 5.3 || spec.seats !== 5 || !spec.powertrain.endsWith(gearbox)) {
          report('Honda CR-V 1998 facelift FF/fullmark and 4WD/performa differ from source')
        }
      } else if (slug === 'cr-v' && /^honda-200510-crv-/.test(spec.id) && !spec.id.endsWith('-phase70')) {
        const columns = [
          ['iL', '4WD', 'CBA-RD7', 4540, 1500, 11.6, 5.3],
          ['iL-D', '4WD', 'CBA-RD7', 4420, 1520, 11.0, 5.5],
          ['iL-D', 'FF', 'CBA-RD6', 4420, 1450, 12.0, 5.5],
        ]
        const [trim, drive, code, length, weight, economy, radius] = columns.find(c => spec.id === `honda-200510-crv-${c[0].toLowerCase()}-${c[1].toLowerCase()}`) ?? []
        if (!trim || spec.source !== 'https://www.honda.co.jp/auto-archive/cr-v/2006/grade-data/' ||
            spec.sourceColumn !== `${trim} / ${drive} / ${code} / 5 / no options` ||
            !spec.grade.startsWith(`2005年10月 ${trim} `) || spec.code !== code || spec.drive !== drive ||
            spec.length !== length || spec.width !== 1785 || spec.height !== 1710 || spec.wheelbase !== 2620 ||
            spec.turningRadius !== radius || spec.seats !== 5 || spec.weight !== weight ||
            spec.fuelEconomy?.cycle !== '10・15' || spec.fuelEconomy.kmPerL !== economy) {
          report('Honda CR-V 2005 grade/drivetrain/spare-tire column differs from source')
        }
      } else if (slug === 'stepwgn' && /^honda-199605-stepwgn-/.test(spec.id)) {
        const columns = [
          ['W', '4WD', 'E-RF2', 8, 1520, 9.9, 'デュアルAC・回転対座', 1845],
          ['N', 'FF', 'E-RF1', 5, 1410, 11.2, 'シングルAC・ポップアップ', 1830],
          ['N', '4WD', 'E-RF2', 5, 1460, 10.6, 'シングルAC・ポップアップ', 1845],
        ]
        const [trim, drive, code, seats, weight, economy, equipment, height] = columns.find(c => spec.id === `honda-199605-stepwgn-${c[0].toLowerCase()}-${c[1].toLowerCase()}`) ?? []
        if (!trim || spec.source !== 'https://www.honda.co.jp/factbook/auto/STEPWGN/19960508/st96-014.html' ||
            spec.sourceColumn !== `${trim} / ${drive} / ${code} / ${seats} / ${equipment} / no options` ||
            !spec.grade.startsWith(`1996年5月 ${trim} ${drive}・${seats}人乗り`) ||
            spec.code !== code || spec.drive !== drive || spec.seats !== seats || spec.weight !== weight ||
            spec.length !== 4605 || spec.width !== 1695 || spec.height !== height || spec.wheelbase !== 2800 ||
            spec.turningRadius !== 5.6 || spec.fuelEconomy?.cycle !== '10・15' || spec.fuelEconomy.kmPerL !== economy) {
          report('Honda STEP WGN 1996 launch seat/AC column differs from official table')
        }
      } else if (slug === 'stepwgn' && /^honda-199905-stepwgn-facelift-/.test(spec.id)) {
        const columns = [
          ['G', 'FF', 'GF-RF1', 4610, 1830, 1490, 11.4, '99_g.html', 'デュアルAC・回転対座'],
          ['G', '4WD', 'GF-RF2', 4610, 1845, 1550, 10.2, '99_g.html', 'デュアルAC・回転対座'],
          ['N', 'FF', 'GF-RF1', 4610, 1830, 1440, 11.4, '99_n.html', 'シングルAC・ポップアップ'],
          ['スピーディー', 'FF', 'GF-RF1', 4615, 1915, 1500, 11.4, 'sp.html', 'デュアルAC・リアスポイラー・回転対座'],
          ['スピーディー', '4WD', 'GF-RF2', 4615, 1930, 1560, 10.2, 'sp.html', 'デュアルAC・リアスポイラー・回転対座'],
          ['デラクシー', 'FF', 'GF-RF1', 4610, 1830, 1490, 11.4, '99dx.html', 'デュアルAC・回転対座'],
          ['W', 'FF', 'GF-RF1', 4610, 1830, 1500, 11.4, '99_w.html', 'デュアルAC・回転対座'],
        ]
        const index = Number(spec.id.match(/-(\d+)$/)?.[1]) - 1
        const [trim, drive, code, length, height, weight, economy, page, equipment] = columns[index] ?? []
        const seats = trim === 'N' ? 5 : 8
        if (!trim || spec.source !== `https://www.honda.co.jp/auto-archive/stepwgn/normal/2001/spec/${page}` ||
            spec.releaseSource !== 'https://global.honda/jp/news/1999/4990520a.html' ||
            spec.sourceColumn !== `${trim} / ${drive} / ${code} / ${seats} / ${equipment} / no sunroof` ||
            !spec.grade.startsWith(`1999年5月 ${trim} ${drive}・${seats}人乗り`) ||
            spec.code !== code || spec.drive !== drive || spec.seats !== seats || spec.weight !== weight ||
            spec.length !== length || spec.width !== 1695 || spec.height !== height || spec.wheelbase !== 2800 ||
            spec.turningRadius !== 5.6 || spec.fuelEconomy?.cycle !== '10・15' || spec.fuelEconomy.kmPerL !== economy) {
          report('Honda STEP WGN 1999 facelift grade/seat/AC differs from official archive')
        }
      } else if (slug === 'stepwgn' && /honda-200(?:104|504|505)-stepwgn-/.test(spec.id)) {
        // Independently transcribed Honda press/archive grade columns. The
        // archived SPADA page is an April 2005 state, not a 2003 launch table.
        const columns = {
          'honda-200104-stepwgn-d-4wd': ['D', '4WD', 'LA-RF4', 1540, 11.8, 4670, 1695, 1860, 2805, 5.3, 8, 'standard vehicle', 'https://www.honda.co.jp/factbook/auto/STEPWGN/200104/16.html'],
          'honda-200504-stepwgn-spada-24t-ff': ['SPADA 24T', 'FF', 'CBA-RF7', 1580, 11.2, 4680, 1725, 1845, 2805, 5.5, 8, 'standard equipment', 'https://www.honda.co.jp/auto-archive/stepwgn/spada/2005/shogen.html'],
          'honda-200504-stepwgn-spada-24t-4wd': ['SPADA 24T', '4WD', 'CBA-RF8', 1620, 11.0, 4680, 1725, 1860, 2805, 5.5, 8, 'standard equipment', 'https://www.honda.co.jp/auto-archive/stepwgn/spada/2005/shogen.html'],
          'honda-200504-stepwgn-spada-s-ff': ['SPADA S', 'FF', 'CBA-RF5', 1540, 12.0, 4680, 1725, 1845, 2805, 5.3, 8, 'standard equipment', 'https://www.honda.co.jp/auto-archive/stepwgn/spada/2005/shogen.html'],
          'honda-200504-stepwgn-spada-s-4wd': ['SPADA S', '4WD', 'CBA-RF6', 1600, 11.6, 4680, 1725, 1860, 2805, 5.3, 8, 'standard equipment', 'https://www.honda.co.jp/auto-archive/stepwgn/spada/2005/shogen.html'],
          'honda-200505-stepwgn-g-4wd': ['G', '4WD', 'DBA-RG2', 1590, 11.6, 4630, 1695, 1785, 2855, 5.3, 8, 'no maker option', 'https://www.honda.co.jp/factbook/auto/STEPWGN/200505/4050526-stepwgn.pdf#page=20'],
          'honda-200505-stepwgn-24z-ff': ['24Z', 'FF', 'DBA-RG3', 1570, 12.2, 4630, 1695, 1770, 2855, 5.3, 8, 'no maker option', 'https://www.honda.co.jp/factbook/auto/STEPWGN/200505/4050526-stepwgn.pdf#page=20'],
          'honda-200505-stepwgn-24z-4wd': ['24Z', '4WD', 'DBA-RG4', 1630, 11.2, 4630, 1695, 1785, 2855, 5.3, 8, 'no maker option', 'https://www.honda.co.jp/factbook/auto/STEPWGN/200505/4050526-stepwgn.pdf#page=20'],
          'honda-200505-stepwgn-g-side-lift-ff': ['G サイドリフトアップシート', 'FF', 'DBA-RG1', 1590, 12.2, 4630, 1695, 1770, 2855, 5.3, 7, 'no maker option', 'https://www.honda.co.jp/factbook/auto/STEPWGN/200505/4050526-stepwgn.pdf#page=20'],
        }
        const [trim, drive, code, weight, economy, length, width, height, wheelbase, radius, seats, condition, source] = columns[spec.id] ?? []
        if (!trim || spec.sourceColumn !== `${trim} / ${drive} / ${code} / ${condition}` ||
            spec.source !== source || spec.drive !== drive || spec.code !== code ||
            spec.weight !== weight || spec.fuelEconomy?.cycle !== '10・15' ||
            spec.fuelEconomy.kmPerL !== economy || spec.length !== length ||
            spec.width !== width || spec.height !== height || spec.wheelbase !== wheelbase ||
            spec.turningRadius !== radius || spec.seats !== seats) report('Honda historical STEP WGN grade column differs from official table')
      } else if (slug === 'stepwgn' && /^honda-201(?:203|409)-stepwgn-/.test(spec.id)) {
        const columns = {
          'honda-201203-stepwgn-g-4wd': ['G', '4WD', 'DBA-RK2', 1650, 11.8, 5.3],
          'honda-201203-stepwgn-l-ff': ['L', 'FF', 'DBA-RK1', 1600, 13.4, 5.3],
          'honda-201203-stepwgn-li-4wd': ['Li', '4WD', 'DBA-RK2', 1710, 11.6, 5.3],
          'honda-201203-stepwgn-smart-style-4wd': ['G スマートスタイル エディション', '4WD', 'DBA-RK2', 1670, 11.6, 5.3],
          'honda-201203-stepwgn-li-ff': ['Li', 'FF', 'DBA-RK1', 1640, 13.4, 5.3],
          'honda-201409-stepwgn-spada-s-ff': ['SPADA S', 'FF', 'DBA-RK5', 1640, 14.8, 5.3],
          'honda-201409-stepwgn-spada-s-4wd': ['SPADA S', '4WD', 'DBA-RK6', 1710, 13.6, 5.6],
          'honda-201409-stepwgn-spada-z-ff': ['SPADA Z', 'FF', 'DBA-RK5', 1650, 14.8, 5.3],
          'honda-201409-stepwgn-spada-z-4wd': ['SPADA Z', '4WD', 'DBA-RK6', 1720, 13.6, 5.6],
          'honda-201409-stepwgn-spada-zi-ff': ['SPADA Zi', 'FF', 'DBA-RK5', 1690, 13.8, 5.3],
          'honda-201409-stepwgn-spada-zi-4wd': ['SPADA Zi', '4WD', 'DBA-RK6', 1750, 13.6, 5.6],
          'honda-201409-stepwgn-e-selection-ff': ['Eセレクション', 'FF', 'DBA-RK1', 1610, 15.0, 5.3],
          'honda-201409-stepwgn-e-selection-4wd': ['Eセレクション', '4WD', 'DBA-RK2', 1700, 13.6, 5.6],
        }
        const [trim, drive, code, weight, economy, radius] = columns[spec.id] ?? []
        const old = spec.id.includes('201203')
        const source = old ? 'https://www.honda.co.jp/auto-archive/stepwgn/normal/2012/webcatalog/spec/pdf/stepwgn_spec0401.pdf#page=1' :
          'https://www.honda.co.jp/auto-archive/stepwgn/normal/2015/webcatalog/performance/spec/pdf/stepwgn_spec140919.pdf#page=1'
        const newArchiveColumn = ['honda-201203-stepwgn-smart-style-4wd', 'honda-201203-stepwgn-li-ff'].includes(spec.id)
        const columnLabel = `${trim} / ${drive} / ${code} / 8 / ${newArchiveColumn ? '15-inch wheels' : 'without options'}`
        const gradePrefix = `${old ? '2012年3月' : '2014年9月'} ${trim}${newArchiveColumn ? '・' : ' '}${drive}`
        if (!trim || spec.source !== source || spec.sourceColumn !== columnLabel ||
            !spec.grade.startsWith(gradePrefix) ||
            spec.code !== code || spec.drive !== drive || spec.weight !== weight ||
            spec.length !== 4690 || spec.width !== 1695 || spec.height !== (drive === '4WD' ? 1830 : 1815) ||
            spec.wheelbase !== 2855 || spec.turningRadius !== radius || spec.seats !== 8 ||
            spec.fuelEconomy?.cycle !== 'JC08' || spec.fuelEconomy.kmPerL !== economy)
          report('Honda STEP WGN archive PDF column differs from official table')
      } else if (slug === 'stepwgn' && /^honda-200702-stepwgn-/.test(spec.id)) {
        const columns = {
          'honda-200702-stepwgn-g-ff': ['G', 'FF', 'DBA-RG1', 1510, 13.2, 1770, 8],
          'honda-200702-stepwgn-g-4wd': ['G', '4WD', 'DBA-RG2', 1600, 11.6, 1785, 8],
          'honda-200702-stepwgn-g-side-lift-ff': ['G サイドリフトアップシート車', 'FF', 'DBA-RG1', 1590, 12.2, 1770, 7],
          'honda-200702-stepwgn-g-side-lift-4wd': ['G サイドリフトアップシート車', '4WD', 'DBA-RG2', 1670, 11.6, 1785, 7],
        }
        const [trim, drive, code, weight, economy, height, seats] = columns[spec.id] ?? []
        if (!trim || spec.source !== 'https://www.honda.co.jp/auto-archive/stepwgn/normal/2007/spec/index.html' ||
            spec.sourceColumn !== `${trim} / ${drive} / ${code} / ${seats} / without options` ||
            !spec.grade.startsWith(`2007年2月 ${trim} ${drive}・${seats}人乗り`) ||
            spec.code !== code || spec.drive !== drive || spec.weight !== weight ||
            spec.length !== 4630 || spec.width !== 1695 || spec.height !== height ||
            spec.wheelbase !== 2855 || spec.turningRadius !== 5.3 || spec.seats !== seats ||
            spec.fuelEconomy?.cycle !== '10・15' || spec.fuelEconomy.kmPerL !== economy)
          report('Honda STEP WGN 2007 facelift column differs from official table')
      } else if (slug === 'stepwgn' && /^honda-201504-stepwgn-launch-/.test(spec.id)) {
        const columns = [
          ['SPADA・Cool Spirit', 'FF', 'DBA-RP3', 4735, 1840, 1700, 15.4, 5.7],
          ['SPADA・Cool Spirit', '4WD', 'DBA-RP4', 4735, 1855, 1770, 15.0, 5.7],
          ['SPADA', 'FF', 'DBA-RP3', 4735, 1840, 1690, 16.0, 5.4],
          ['SPADA', '4WD', 'DBA-RP4', 4735, 1855, 1770, 15.0, 5.4],
          ['G・EX', 'FF', 'DBA-RP1', 4690, 1840, 1670, 16.2, 5.4],
          ['G・EX', '4WD', 'DBA-RP2', 4690, 1855, 1740, 15.4, 5.4],
          ['B', 'FF', 'DBA-RP1', 4690, 1840, 1630, 17.0, 5.4],
          ['B', '4WD', 'DBA-RP2', 4690, 1855, 1720, 15.4, 5.4],
        ]
        const n = Number(/^honda-201504-stepwgn-launch-(\d+)$/.exec(spec.id)?.[1])
        const [trim, drive, code, length, height, weight, economy, radius] = columns[n - 1] ?? []
        if (!trim || spec.source !== 'https://www.honda.co.jp/factbook/auto/STEPWGN/201504/STEPWGN_201504.pdf#page=21' ||
            spec.sourceColumn !== `${trim} / ${drive} / ${code} / 7 / without options` ||
            !spec.grade.startsWith(`2015年4月 ${trim} 1.5Lターボ ${drive}`) ||
            spec.code !== code || spec.drive !== drive || spec.length !== length ||
            spec.width !== 1695 || spec.height !== height || spec.wheelbase !== 2890 ||
            spec.turningRadius !== radius || spec.seats !== 7 || spec.weight !== weight ||
            spec.fuelEconomy?.cycle !== 'JC08' || spec.fuelEconomy.kmPerL !== economy)
          report('Honda STEP WGN 2015 launch PDF column differs from official table')
      } else if (slug === 'stepwgn' && /^honda-201912-stepwgn-(hybrid|gas)-/.test(spec.id)) {
        const hybrids = [
          ['SPADA HYBRID G・EX Honda SENSING', 1820],
          ['SPADA HYBRID G Honda SENSING', 1790],
          ['SPADA HYBRID B Honda SENSING', 1780],
        ]
        const gases = [
          ['G・EX Honda SENSING', 'FF', 'DBA-RP1', 1840, 1680, 16.2],
          ['G・EX Honda SENSING', '4WD', 'DBA-RP2', 1855, 1750, 15.4],
          ['G Honda SENSING', 'FF', 'DBA-RP1', 1840, 1660, 16.2],
          ['G Honda SENSING', '4WD', 'DBA-RP2', 1855, 1740, 15.4],
          ['B Honda SENSING', 'FF', 'DBA-RP1', 1840, 1620, 17.0],
          ['B Honda SENSING', '4WD', 'DBA-RP2', 1855, 1720, 15.4],
        ]
        const row = /^honda-201912-stepwgn-(hybrid|gas)-(\d+)$/.exec(spec.id)
        const hybrid = row?.[1] === 'hybrid'
        const [trim, driveOrWeight, code, height, weight, economy] = (hybrid ? hybrids : gases)[Number(row?.[2]) - 1] ?? []
        const drive = hybrid ? 'FF' : driveOrWeight
        const type = hybrid ? '6AA-RP5' : code
        if (!trim || spec.source !== 'https://www.honda.co.jp/auto-archive/stepwgn/normal/2019/common/pdf/stepwgn_spec_list.pdf#page=1' ||
            spec.sourceColumn !== `${trim} / ${drive} / ${type} / 7 / without options / December 2019 archive` ||
            !spec.grade.startsWith(`2019年12月 ${trim} `) || !spec.grade.includes('2017年9月発表型') ||
            spec.code !== type || spec.drive !== drive || spec.length !== (hybrid ? 4760 : 4690) ||
            spec.width !== 1695 || spec.height !== (hybrid ? 1840 : height) || spec.wheelbase !== 2890 ||
            spec.turningRadius !== 5.4 || spec.seats !== 7 || spec.weight !== (hybrid ? driveOrWeight : weight) ||
            spec.fuelEconomy?.cycle !== (hybrid ? 'WLTC' : 'JC08') ||
            spec.fuelEconomy.kmPerL !== (hybrid ? 20.0 : economy))
          report('Honda STEP WGN 2019 archive grade differs from official table')
      } else if (slug === 'pajero' && spec.id === 'mitsubishi-201904-pajero-final-edition-v98w') {
        if (spec.source !== 'https://www.mitsubishi-motors.com/jp/newsroom/newsrelease/2019/20190424_1.html' ||
            spec.codeSource !== 'https://ucar.mitsubishi-motors.co.jp/ucar/detail/U00053899940/' ||
            spec.sourceColumn !== 'FINAL EDITION / 3.2L DI-D / 5AT / Super Select 4WD-II / 2019-04' ||
            spec.grade !== '2019年4月 FINAL EDITION・ロング・4WD・5AT・7人乗り' ||
            spec.code !== 'LDA-V98W' || spec.seats !== 7 || spec.drive !== '4WD' ||
            spec.powertrain !== '3.2L DOHC 4気筒コモンレール式DI-Dクリーンディーゼル・5速スポーツモードAT' ||
            !spec.sourceCondition?.includes('車体寸法・重量・燃費は両資料にないため非表示') ||
            ['length', 'width', 'height', 'wheelbase', 'turningRadius', 'weight', 'fuelEconomy'].some(key => spec[key] !== undefined)) {
          report('Mitsubishi 2019 FINAL EDITION release or certified vehicle type/seating differs')
        }
      } else if (slug === 'pajero' && /^mitsubishi-1999(?:09|10)-pajero-/.test(spec.id)) {
        const columns = {
          'mitsubishi-199909-pajero-short-v68w': ['1999年9月 ショートホイールベース', 'KH-V68W', 'Pajero short wheelbase / 1999 September / KH-V68W / 5 / 4M41 / 4WD / 4AT', 5, 1940, 10.8, '4M41 3.200L 直噴ディーゼルターボ・4AT'],
          'mitsubishi-199910-pajero-long-v75w': ['1999年10月 ロングホイールベース', 'GH-V75W', 'Pajero long wheelbase / 1999 October / GH-V75W / 7 / 6G74 / 4WD / 4AT', 7, 2020, 8.7, '6G74 3.496L GDI ガソリン・4AT'],
        }
        const [grade, code, column, seats, weight, economy, engine] = columns[spec.id] ?? []
        if (!grade || spec.source !== 'https://www.mitsubishi-motors.com/en/corporate/social/pdf/2000e_all.pdf#page=22' ||
            !spec.grade.startsWith(grade) || spec.code !== code || spec.sourceColumn !== column ||
            spec.drive !== '4WD' || spec.seats !== seats || spec.weight !== weight ||
            spec.powertrain !== engine || spec.fuelEconomy?.cycle !== '10・15' ||
            spec.fuelEconomy.kmPerL !== economy ||
            ['length', 'width', 'height', 'wheelbase', 'turningRadius'].some(key => spec[key] !== undefined)) {
          report('Mitsubishi 1999 environmental report model column or unsupported body dimension differs')
        }
      } else if (slug === 'pajero' && /^mitsubishi-2026(?:10|12)-pajero-/.test(spec.id)) {
        const announced = {
          'mitsubishi-202610-pajero-super-exceed-announced': ['SUPER EXCEED', 1910, 2460],
          'mitsubishi-202610-pajero-gsr-announced': ['GSR', 1900, 2400],
          'mitsubishi-202612-pajero-exceed': ['EXCEED', 1910, 2420],
          'mitsubishi-202612-pajero-gls': ['GLS', 1900, 2390],
        }
        const [trim, height, weight] = announced[spec.id] ?? []
        if (!trim || spec.source !== 'https://www.mitsubishi-motors.co.jp/lineup/pajero/spec/spe_02.html' ||
            spec.releaseSource !== 'https://www.mitsubishi-motors.com/jp/newsroom/newsrelease/2026/20261217_1.html' ||
            spec.sourceColumn !== `${trim} / 4WD / 3DA-LH3W / 7 / no sunroof / domestic launch 2026-12-17` ||
            !spec.grade.startsWith(`2026年12月 ${trim} `) || !spec.grade.includes('国内発売・サンルーフ非装着') ||
            spec.code !== '3DA-LH3W' || spec.length !== 4920 || spec.width !== 1925 ||
            spec.height !== height || spec.wheelbase !== 2870 || spec.turningRadius !== 5.8 ||
            spec.seats !== 7 || spec.weight !== weight || spec.drive !== '4WD' ||
            spec.fuelEconomy?.cycle !== 'WLTC' || spec.fuelEconomy.kmPerL !== 12.1)
          report('Mitsubishi domestic PAJERO grade differs from official table')
      } else if (slug === 'freed' && /^honda-200805-freed-/.test(spec.id)) {
        const column = spec.id === 'honda-200805-freed-g-seven-4wd' ?
          ['G', '4WD', 'DBA-GB4', 7, 1745, 1370, 14.0, '5AT'] :
          spec.id === 'honda-200805-freed-g-eight-ff' ?
            ['G Lパッケージ', 'FF', 'DBA-GB3', 8, 1715, 1300, 16.4, 'CVT'] : []
        const [trim, drive, code, seats, height, weight, economy, gearbox] = column
        if (!trim || spec.source !== 'https://www.honda.co.jp/factbook/auto/FREED/200805/17.html' ||
            spec.sourceColumn !== `${trim} / ${drive} / ${code} / ${seats} / ${gearbox}` ||
            !spec.grade.startsWith(`2008年5月 ${trim} `) || spec.code !== code || spec.drive !== drive ||
            spec.seats !== seats || spec.length !== 4215 || spec.width !== 1695 ||
            spec.height !== height || spec.wheelbase !== 2740 || spec.turningRadius !== 5.2 ||
            spec.weight !== weight || spec.fuelEconomy?.cycle !== '10・15' ||
            spec.fuelEconomy.kmPerL !== economy)
          report('Honda FREED 2008 launch seat configuration differs from official table')
      } else if (slug === 'cr-v' && spec.id === 'honda-201210-crv-20g-ff-standard') {
        if (spec.source !== 'https://www.honda.co.jp/auto-archive/cr-v/2016/webcatalog/driving/pdf/cr_v_spec.pdf#page=1' ||
            spec.releaseSource !== 'https://global.honda/jp/news/2012/4121011-cr-v.html' ||
            spec.sourceColumn !== '20G / FF / DBA-RM1 / 5 / standard no leather' ||
            !spec.grade.startsWith('2012年10月 20G ') || spec.code !== 'DBA-RM1' ||
            spec.drive !== 'FF' || spec.length !== 4535 || spec.width !== 1820 ||
            spec.height !== 1685 || spec.wheelbase !== 2620 || spec.turningRadius !== 5.5 ||
            spec.seats !== 5 || spec.weight !== 1460 || spec.fuelEconomy?.cycle !== 'JC08' ||
            spec.fuelEconomy.kmPerL !== 14.4)
          report('Honda CR-V 2012 20G column differs from archived official table')
      } else if (slug === 'cr-v' && spec.id === 'honda-201210-crv-24g-4wd') {
        if (spec.source !== 'https://www.honda.co.jp/auto-archive/cr-v/2016/webcatalog/driving/pdf/cr_v_spec.pdf#page=1' ||
            spec.releaseSource !== 'https://global.honda/jp/news/2012/4121011-cr-v.html' ||
            spec.sourceColumn !== '24G / 4WD / DBA-RM4 / 5 / standard no leather' ||
            !spec.grade.startsWith('2012年10月 24G ') || spec.code !== 'DBA-RM4' ||
            spec.drive !== '4WD' || spec.length !== 4535 || spec.width !== 1820 ||
            spec.height !== 1685 || spec.wheelbase !== 2620 || spec.turningRadius !== 5.5 ||
            spec.seats !== 5 || spec.weight !== 1540 || spec.fuelEconomy?.cycle !== 'JC08' ||
            spec.fuelEconomy.kmPerL !== 11.6)
          report('Honda CR-V 2012 facelift grade differs from archived official table')
      } else if (slug === 'cx-5' && /^mazda-202512-cx5-/.test(spec.id)) {
        // The KF catalog fixes the 17/19-inch standard wheels and roof condition.
        // Keep each PDF column tied to its engine, drive, weight and WLTC value.
        const columns = [
          ['20S i Selection', 'FF', '6BA-KFEP', 1540, 14.6, 2],
          ['20S i Selection', '4WD', '6BA-KFEP', 1600, 14.0, 2],
          ['25S Sports Appearance', 'FF', '6BA-KF5P', 1590, 13.8, 2],
          ['25S Sports Appearance', '4WD', '6BA-KF5P', 1650, 13.0, 2],
          ['XD i Selection', 'FF', '3DA-KF2P', 1630, 17.4, 3],
          ['XD i Selection', '4WD', '3DA-KF2P', 1690, 16.6, 3],
        ]
        const row = columns.find(([trim, drive]) => spec.id === `mazda-202512-cx5-${trim.toLowerCase().replaceAll(' ', '-')}-${drive.toLowerCase()}`)
        const [trim, drive, code, weight, economy, page] = row ?? []
        if (!trim || spec.source !== `https://www.mazda.co.jp/content/dam/mazda/official/mazda-co-jp/cars/cx-5_kf/common/pdf/cx-5_specification_202510.pdf#page=${page}` ||
            spec.sourceColumn !== `${trim} / ${drive} / 6EC-AT / ${code} / 5 / standard roof and wheel` ||
            !spec.grade.startsWith(`2025年12月 ${trim} ${drive}・`) || spec.code !== code ||
            spec.drive !== drive || spec.seats !== 5 || spec.length !== 4575 || spec.width !== 1845 ||
            spec.height !== 1690 || spec.wheelbase !== 2700 || spec.turningRadius !== 5.5 ||
            spec.weight !== weight || spec.fuelEconomy?.cycle !== 'WLTC' || spec.fuelEconomy.kmPerL !== economy) {
          report('Mazda CX-5 KF catalog PDF column differs from grade, drive or measurement')
        }
      } else if (slug === 'jimny' && /^suzuki-20(?:25|26).*nomade-fc-/.test(spec.id)) {
        const old = spec.id === 'suzuki-202504-nomade-fc-4at'
        const gearbox = old ? '4AT' : /-(5mt|4at)$/.exec(spec.id)?.[1]?.toUpperCase()
        const machine = old ? 'GFCR' : gearbox === '5MT' ? 'GFCU-2' : 'GFCR-2'
        const weight = old ? 1190 : gearbox === '5MT' ? 1200 : 1210
        const economy = gearbox === '5MT' ? 14.9 : 13.6
        const source = old
          ? 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/jimnysmall/214.pdf#page=1'
          : 'https://www.suzuki.co.jp/car/accessory/webbook/jimny_nomade/data/all_page.pdf#page=18'
        const month = old ? '2025年4月' : '2026年7月'
        if (!gearbox || spec.source !== source || spec.sourceColumn !== `FC / 4WD / ${gearbox} / ${machine}` ||
            !spec.grade.startsWith(`${month} ジムニーノマド FC・4WD・${gearbox}・4人乗り`) ||
            spec.code !== '3BA-JC74W' || spec.drive !== '4WD' || spec.seats !== 4 ||
            spec.length !== 3890 || spec.width !== 1645 || spec.height !== 1725 ||
            spec.wheelbase !== 2590 || spec.turningRadius !== 5.7 ||
            spec.weight !== weight || spec.fuelEconomy?.cycle !== 'WLTC' ||
            spec.fuelEconomy.kmPerL !== economy ||
            (!old && spec.releaseSource !== 'https://www.suzuki.co.jp/release/a/2026/0130/')) {
          report('Suzuki Jimny Nomade gearbox or revision differs from archived grade table')
        }
      } else if (slug === 'freed' && /^honda-202611-freed-/.test(spec.id)) {
        const columns = [
          ['e:HEV AIR', 'FF', '6AA-GT5', 1695, 1755, 6],
          ['e:HEV AIR', '4WD', '6AA-GT7', 1695, 1780, 6],
          ['AIR', '4WD', '5BA-GT3', 1695, 1780, 6],
          ['e:HEV CROSSTAR', 'FF', '6AA-GT6', 1720, 1755, 5],
          ['CROSSTAR', '4WD', '5BA-GT4', 1720, 1780, 6],
          ['e:HEV AIR EX', 'FF', '6AA-GT5', 1695, 1755, 5],
          ['e:HEV AIR EX', '4WD', '6AA-GT7', 1695, 1780, 5],
          ['AIR EX', 'FF', '5BA-GT1', 1695, 1755, 5],
          ['AIR EX', '4WD', '5BA-GT3', 1695, 1780, 5],
        ]
        const row = columns.find(([trim, drive, code, , , seats]) =>
          spec.id === `honda-202611-freed-${trim.toLowerCase().replaceAll(/[^a-z0-9]+/g, '-')}-${drive.toLowerCase()}-${seats}`)
        const [trim, drive, code, width, height, seats] = row ?? []
        if (!trim || spec.source !== 'https://www.honda.co.jp/FREED/common/pdf/freed_spec_list.pdf#page=1' ||
            spec.releaseSource !== 'https://global.honda/jp/news/2026/4261119-freed.html' ||
            spec.sourceColumn !== `${trim} / ${drive} / ${code} / ${seats}` ||
            !spec.grade.startsWith(`2026年11月 ${trim}・${drive}・${seats}人乗り`) ||
            spec.code !== code || spec.drive !== drive || spec.seats !== seats ||
            spec.length !== 4310 || spec.width !== width || spec.height !== height ||
            spec.wheelbase !== 2740 || spec.turningRadius !== 5.2 ||
            (trim === 'e:HEV AIR' ? (
              spec.weight !== (drive === 'FF' ? 1460 : 1550) ||
              spec.fuelEconomy?.cycle !== 'WLTC' ||
              spec.fuelEconomy?.kmPerL !== (drive === 'FF' ? 25.6 : 21.3) ||
              spec.sourceCatalog !== `https://toyota.jp/ucar/catalog/brand-HONDA/car-FREED/202611/${drive === 'FF' ? '10165789' : '10165790'}/`
            ) : spec.weight !== undefined || spec.fuelEconomy !== undefined)) {
          report('Honda FREED 2026 grade, drive or measured dimensions differ from official table')
        }
      } else if (slug === 'solio' && spec.id === 'suzuki-200508-solio-13e-4wd-4at') {
        if (spec.source !== 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/wagonrsolio/170.pdf' ||
            spec.sourceColumn !== '1.3E / 4WD / ABA-MA34S / 4AT' ||
            !spec.grade.startsWith('2005年8月 1.3E・フルタイム4WD・4AT・5人乗り') ||
            spec.code !== 'ABA-MA34S' || spec.drive !== '4WD' ||
            spec.length !== 3545 || spec.width !== 1620 || spec.height !== 1665 ||
            spec.weight !== 1010 || spec.fuelEconomy?.cycle !== '10・15' ||
            spec.fuelEconomy.kmPerL !== 16.4) {
          report('Suzuki SOLIO 2005 4WD grade table differs')
        }
      } else if (slug === 'solio' && /^suzuki-202501-solio-hybrid-mz-z12e-/.test(spec.id)) {
        const drive = spec.id.endsWith('-ff') ? 'FF' : '4WD'
        const [weight, economy, machine] = drive === 'FF' ? [1030, 22.0, 'FBZB-3'] : [1070, 20.7, 'FBZP-ZN3']
        if (spec.source !== 'https://www.suzuki.co.jp/car/accessory/webbook/solio/data/all_page.pdf#page=26' ||
            spec.codeSource !== 'https://www.suzuki.co.jp/dealer/sj-admin/sharefiles/2025.01.16%E3%82%BD%E3%83%AA%E3%82%AA_67888b2426275.pdf#page=1' ||
            spec.releaseSource !== 'https://www.suzuki.co.jp/release/a/2025/0116/index.html' ||
            spec.sourceColumn !== `HYBRID MZ / ${drive} / ${machine} / 5AA-MAD7S` ||
            !spec.grade.startsWith(`2025年1月 HYBRID MZ・${drive}・CVT・5人乗り`) ||
            spec.code !== '5AA-MAD7S' || spec.drive !== drive || spec.seats !== 5 ||
            spec.length !== 3810 || spec.width !== 1645 || spec.height !== 1745 ||
            spec.wheelbase !== 2480 || spec.turningRadius !== 4.8 ||
            spec.weight !== weight || spec.fuelEconomy?.cycle !== 'WLTC' ||
            spec.fuelEconomy.kmPerL !== economy || !spec.powertrain.startsWith('Z12E 1.197L')) {
          report('Suzuki SOLIO 2025 engine or drive PDF column differs')
        }
      } else if (slug === 'roomy' && /^toyota-202009-roomy-/.test(spec.id)) {
        const turbo = spec.id === 'toyota-202009-roomy-custom-gt-ff'
        const [trim, drive, fullCode, code, length, radius, weight, economy, engine] = turbo
          ? ['カスタムG-T', 'FF', '4BA-M900A-GBVJ', '4BA-M900A', 3705, 4.7, 1110, 16.8, '1KR-VET']
          : ['G', '4WD', '5BA-M910A-GBGE', '5BA-M910A', 3700, 4.6, 1140, 16.8, '1KR-FE']
        if (spec.source !== 'https://toyota.jp/pages/contents/roomy/001_p_006/4.0/pdf/spec/roomy_spec_202009.pdf#page=1' ||
            spec.releaseSource !== 'https://global.toyota/jp/newsroom/toyota/33670235.html' ||
            spec.sourceColumn !== `${trim} / ${drive === 'FF' ? '2WD' : drive} / ${fullCode}` ||
            !spec.grade.startsWith(`2020年9月 ${trim}・${drive === 'FF' ? '2WD' : drive}・CVT・5人乗り（${fullCode}）`) ||
            spec.code !== code || spec.drive !== drive || spec.seats !== 5 ||
            spec.length !== length || spec.width !== 1670 || spec.height !== 1735 ||
            spec.wheelbase !== 2490 || spec.turningRadius !== radius ||
            spec.weight !== weight || !spec.powertrain.startsWith(`${engine} 0.996L`) ||
            spec.fuelEconomy?.cycle !== 'WLTC' || spec.fuelEconomy.kmPerL !== economy) {
          report('Toyota ROOMY 2020 facelift engine or 4WD PDF column differs')
        }
      } else if (/^https:\/\/u-catch\.daihatsu\.co\.jp\/catalog\/(?:MOVE|TANTO)\/GRADE__\d+\/$/.test(spec.source)) {
        // The Daihatsu catalog supplies one HTML page per release-month grade,
        // rather than a PDF table. Tie the exact source row to its model and
        // type so a valid URL for another grade cannot certify this record.
        const dai = {
          'GRADE__10028545/': ['tanto', '2005年6月', 'カスタムX', 'CBA-L350S', 'FF'],
          'GRADE__10028555/': ['tanto', '2005年6月', 'カスタムX', 'ABA-L360S', '4WD'],
          'GRADE__10028551/': ['tanto', '2005年6月', 'カスタムRS', 'ABA-L350S', 'FF'],
          'GRADE__10028556/': ['tanto', '2005年6月', 'カスタムRS', 'ABA-L360S', '4WD'],
          'GRADE__10094803/': ['move', '2014年12月', 'カスタムX SA', 'DBA-LA160S', '4WD'],
          'GRADE__10094791/': ['move', '2014年12月', 'カスタムRS SA', 'DBA-LA150S', 'FF'],
          'GRADE__10094800/': ['move', '2014年12月', 'カスタムRS', 'DBA-LA160S', '4WD'],
          'GRADE__5001986/': ['move', '1995年8月', 'CA', 'E-L600S', 'FF'],
          'GRADE__5001985/': ['move', '1995年8月', 'CG', 'E-L600S', 'FF'],
          'GRADE__5001982/': ['move', '1995年8月', 'CL', 'E-L600S', 'FF'],
          'GRADE__5002006/': ['move', '1995年8月', 'CS', 'E-L610S', '4WD'],
          'GRADE__5001987/': ['move', '1995年8月', 'Z4', 'E-L610S', '4WD'],
          'GRADE__5001978/': ['move', '1995年8月', 'SR', 'E-L602S', 'FF'],
          'GRADE__5001979/': ['move', '1995年8月', 'SR', 'E-L602S', 'FF'],
          'GRADE__5001336/': ['move', '1998年10月', 'CG', 'GF-L900S', 'FF'],
          'GRADE__5001335/': ['move', '1998年10月', 'CL', 'GF-L900S', 'FF'],
          'GRADE__5001333/': ['move', '1998年10月', 'CX', 'GF-L900S', 'FF'],
          'GRADE__5001342/': ['move', '1998年10月', 'Z4', 'GF-L910S', '4WD'],
          'GRADE__5001330/': ['move', '1998年10月', 'SR-XX', 'GF-L902S', 'FF'],
          'GRADE__5001338/': ['move', '1998年10月', 'エアロダウンカスタム', 'GF-L910S', '4WD'],
          'GRADE__5001341/': ['move', '1998年10月', 'カスタム', 'GF-L910S', '4WD'],
          'GRADE__5003649/': ['move', '2002年10月', 'L', 'UA-L150S', 'FF'],
          'GRADE__5003650/': ['move', '2002年10月', 'L', 'UA-L150S', 'FF'],
          'GRADE__5003659/': ['move', '2002年10月', 'カスタムX', 'UA-L150S', 'FF'],
          'GRADE__5003667/': ['move', '2002年10月', 'カスタムX', 'LA-L160S', '4WD'],
          'GRADE__5003657/': ['move', '2002年10月', 'カスタムR', 'LA-L150S', 'FF'],
          'GRADE__5003656/': ['move', '2002年10月', 'カスタムRS', 'LA-L152S', 'FF'],
          'GRADE__5003662/': ['move', '2002年10月', 'カスタムRS', 'LA-L160S', '4WD'],
          'GRADE__10036481/': ['move', '2006年10月', 'L', 'DBA-L175S', 'FF'],
          'GRADE__10036496/': ['move', '2006年10月', 'L', 'DBA-L185S', '4WD'],
          'GRADE__10066862/': ['move', '2010年12月', 'L', 'DBA-LA100S', 'FF'],
          'GRADE__10066865/': ['move', '2010年12月', 'X', 'DBA-LA110S', '4WD'],
          'GRADE__10066867/': ['move', '2010年12月', 'カスタムRS', 'CBA-LA100S', 'FF'],
          'GRADE__10066860/': ['move', '2010年12月', 'Xリミテッド', 'DBA-LA100S', 'FF'],
          'GRADE__10066874/': ['move', '2010年12月', 'カスタムXリミテッド', 'DBA-LA110S', '4WD'],
          'GRADE__10066872/': ['move', '2010年12月', 'カスタムRS', 'CBA-LA110S', '4WD'],
          'GRADE__10139898/': ['move', '2021年9月', 'カスタムRS ハイパーリミテッドSAIII', '3BA-LA150S', 'FF'],
          'GRADE__10139883/': ['move', '2021年9月', 'L SAIII', '5BA-LA150S', 'FF'],
          'GRADE__10139880/': ['move', '2021年9月', 'Xターボ SAIII', '3BA-LA150S', 'FF'],
          'GRADE__10158403/': ['move', '2025年6月', 'L', '5BA-LA860S', '4WD'],
          'GRADE__10036495/': ['move', '2006年10月', 'X', 'DBA-L175S', 'FF'],
          'GRADE__10036490/': ['move', '2006年10月', 'Xリミテッド', 'DBA-L175S', 'FF'],
          'GRADE__10036487/': ['move', '2006年10月', 'カスタムX', 'DBA-L185S', '4WD'],
          'GRADE__10036485/': ['move', '2006年10月', 'カスタムXリミテッド', 'DBA-L175S', 'FF'],
          'GRADE__10036494/': ['move', '2006年10月', 'カスタムXリミテッド', 'DBA-L185S', '4WD'],
          'GRADE__10036486/': ['move', '2006年10月', 'カスタムR', 'CBA-L175S', 'FF'],
          'GRADE__10036493/': ['move', '2006年10月', 'カスタムR', 'CBA-L185S', '4WD'],
          'GRADE__10036492/': ['move', '2006年10月', 'カスタムRS', 'CBA-L185S', '4WD'],
          'GRADE__10145566/': ['tanto', '2022年10月', 'ファンクロス', '5BA-LA650S', 'FF'],
          'GRADE__10145587/': ['tanto', '2022年10月', 'ファンクロスターボ', '5BA-LA660S', '4WD'],
          'GRADE__10140066/': ['tanto', '2021年9月', 'Xターボ', '5BA-LA650S', 'FF'],
          'GRADE__10140078/': ['tanto', '2021年9月', 'Xターボ', '5BA-LA660S', '4WD'],
          'GRADE__10044866/': ['tanto', '2007年12月', 'Xリミテッド', 'DBA-L375S', 'FF'],
          'GRADE__10044869/': ['tanto', '2007年12月', 'Xリミテッドスペシャル', 'DBA-L375S', 'FF'],
          'GRADE__10065228/': ['tanto', '2010年9月', 'Xスペシャル', 'DBA-L385S', '4WD'],
          'GRADE__10065234/': ['tanto', '2010年9月', 'カスタムX', 'DBA-L385S', '4WD'],
          'GRADE__10065233/': ['tanto', '2010年9月', 'カスタムRS', 'CBA-L385S', '4WD'],
          'GRADE__10073421/': ['tanto', '2011年11月', 'G', 'DBA-L375S', 'FF'],
          'GRADE__10085043/': ['tanto', '2013年10月', 'L SA', 'DBA-LA600S', 'FF'],
          'GRADE__10085046/': ['tanto', '2013年10月', 'G', 'DBA-LA610S', '4WD'],
          'GRADE__10085056/': ['tanto', '2013年10月', 'カスタムRS', 'DBA-LA610S', '4WD'],
          'GRADE__10093263/': ['tanto', '2014年10月', 'L SA', 'DBA-LA610S', '4WD'],
          'GRADE__10093267/': ['tanto', '2014年10月', 'カスタムX SA', 'DBA-LA600S', 'FF'],
        }
        const row = Object.entries(dai).find(([suffix]) => spec.source.endsWith(suffix))?.[1]
        if (!row || slug !== row[0] || !spec.grade.startsWith(`${row[1]} ${row[2]}・`) ||
            spec.code !== row[3] || spec.drive !== row[4] ||
            spec.sourceColumn !== `${row[1]} / ${row[2]} / ${row[3]} / ${row[4]}`) {
          report('Daihatsu catalog page differs from grade, release month, drive or type')
        }
      } else if (/^https:\/\/toyota\.jp\/ucar\/catalog\/brand-TOYOTA\/car-[A-Z0-9_]+\/\d{6}\/\d+\/$/.test(spec.source)) {
        if (new Set([
          'toyota-200005-rav4l-wide-sport-aca20w-4at',
          'toyota-200005-rav4l-wide-sport-aca20w-5mt',
          'toyota-200005-rav4l-wide-sport-aca21w-4at',
          'toyota-200005-rav4l-xg-aca21w-5mt',
          'toyota-200511-rav4-sport-aca31w-4wd',
          'toyota-200511-rav4-x-aca31w-4wd',
          'toyota-200511-rav4-g-aca36w-ff',
        ]).has(spec.id)) {
          const rows = {
            '1000217': ['rav4:3', 'TA-ACA20W', 3750, 1785, 1685, 2280, 5.0, 4, 1300, '4WD', 14.0, '1AZ-FSE', 'RAV4L'],
            '1000216': ['rav4:3', 'TA-ACA20W', 3750, 1785, 1685, 2280, 5.0, 4, 1270, '4WD', 15.0, '1AZ-FSE', 'RAV4L'],
            '1000005': ['rav4:3', 'TA-ACA21W', 4145, 1785, 1705, 2490, 5.3, 5, 1350, '4WD', 14.0, '1AZ-FSE', 'RAV4L'],
            '1000222': ['rav4:3', 'TA-ACA21W', 4145, 1735, 1690, 2490, 5.3, 5, 1300, '4WD', 15.0, '1AZ-FSE', 'RAV4L'],
            '10030650': ['rav4:4', 'DBA-ACA31W', 4335, 1855, 1685, 2560, 5.4, 5, 1530, '4WD', 12.6, '2AZ-FE', 'RAV4'],
            '10030651': ['rav4:4', 'DBA-ACA31W', 4335, 1815, 1685, 2560, 5.1, 5, 1530, '4WD', 12.6, '2AZ-FE', 'RAV4'],
            '10030649': ['rav4:4', 'DBA-ACA36W', 4335, 1815, 1685, 2560, 5.1, 5, 1460, 'FF', 13.4, '2AZ-FE', 'RAV4'],
          }
          const id = spec.source.match(/\/(\d+)\/$/)?.[1]
          const [key, code, length, width, height, wheelbase, radius, seats, weight, drive, economy, engine, model] = rows[id] ?? []
          const launchSource = key === 'rav4:3'
            ? 'https://global.toyota/jp/detail/12743130'
            : 'https://global.toyota/jp/newsroom/toyota/21779736.html'
          if (!key || (label.includes(':') && label.split(':').slice(0, 2).join(':') !== key) ||
              spec.source !== `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-${model}/${key === 'rav4:3' ? '200005' : '200511'}/${id}/` ||
              spec.launchSource !== launchSource || spec.code !== code ||
              spec.length !== length || spec.width !== width || spec.height !== height ||
              spec.wheelbase !== wheelbase || spec.turningRadius !== radius || spec.seats !== seats ||
              spec.weight !== weight || spec.drive !== drive || spec.fuelEconomy?.cycle !== '10・15' ||
              spec.fuelEconomy.kmPerL !== economy || !spec.powertrain.startsWith(engine)) {
            report('Toyota RAV4 source grade, dimensions, drive or fuel table differs')
          }
        }
        const match = /^https:\/\/toyota\.jp\/ucar\/catalog\/brand-TOYOTA\/car-([A-Z0-9_]+)\/(\d{4})(\d{2})\/\d+\/$/.exec(spec.source)
        const sourceModel = match?.[1].replace(/_HYBRID$/, '').toLowerCase()
        const sameModel = sourceModel === slug || (slug === 'rav4' && ['rav4j', 'rav4l'].includes(sourceModel))
        if (!match || !sameModel ||
            !spec.grade.startsWith(`${match[2]}年${Number(match[3])}月 `) ||
            !spec.sourceColumn.includes(spec.code) ||
            !spec.sourceColumn.includes(spec.drive) ||
            !spec.sourceColumn.includes(`${spec.seats}人`)) {
          report('Toyota U-Car grade page differs from model, release month, type, drive or seats')
        }
      } else if (/^https:\/\/www\.honda\.co\.jp\/auto-archive\//.test(spec.source)) {
        if (!spec.sourceColumn.includes(spec.code) || !spec.sourceColumn.includes(spec.drive) ||
            !spec.sourceCondition || spec.sourceCondition.length < 30) {
          report('Honda archive grade source lacks type, drivetrain or measurement condition')
        }
      } else if (slug === 'spacia' && spec.source === 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/palette/85.pdf') {
        const columns = new Map([
          ['カスタムZターボ / 2WD / ZTZB-A / DAA-MK42S / standard', ['カスタムZターボ', 'FF', 'ZTZB-A', 1735, 890, 4.6, 26.8, true]],
          ['カスタムZターボ / 4WD / ZTZP-A / DAA-MK42S / standard', ['カスタムZターボ', '4WD', 'ZTZP-A', 1740, 940, 4.6, 25.6, true]],
          ['カスタムZ / 2WD / ZSZB-A / DAA-MK42S / standard', ['カスタムZ', 'FF', 'ZSZB-A', 1735, 870, 4.4, 30.6, false]],
          ['カスタムZ / 4WD / ZSZP-A / DAA-MK42S / standard', ['カスタムZ', '4WD', 'ZSZP-A', 1740, 920, 4.4, 29.0, false]],
        ])
        const [trim, drive, machine, height, weight, radius, economy, turbo] = columns.get(spec.sourceColumn) ?? []
        if (!trim || !spec.grade.startsWith(`2016年12月 スペーシア ${trim}・${drive}・CVT・4人乗り（機種記号${machine}・標準装備）`) ||
            spec.code !== 'DAA-MK42S' || spec.drive !== drive || spec.length !== 3395 || spec.width !== 1475 ||
            spec.height !== height || spec.wheelbase !== 2425 || spec.turningRadius !== radius || spec.seats !== 4 ||
            spec.weight !== weight || !spec.powertrain.startsWith(`R06A 0.658L ガソリン${turbo ? 'ターボ' : ''}＋WA04A`) ||
            spec.fuelEconomy?.cycle !== 'JC08' || spec.fuelEconomy.kmPerL !== economy ||
            spec.releaseSource !== 'https://www.suzuki.co.jp/release/a/2016/1226/index.html') {
          report('Suzuki Spacia Custom Z 2016 PDF standard grade or drive column differs')
        }
      } else if (slug === 'hustler' && spec.source === 'https://www.suzuki.co.jp/about/csr/report/2016/pdf/2016_envj_07_01.pdf#page=1') {
        const rows = new Map([
          ['G / 2WD / DAA-MR41S / CVT', ['G', 'FF', 790, 32.0, '2015年5月', '0513', false]],
          ['G / 4WD / DAA-MR41S / CVT', ['G', '4WD', 840, 30.4, '2015年5月', '0513', false]],
          ['Xターボ / 2WD / DAA-MR41S / CVT', ['Xターボ', 'FF', 820, 27.8, '2015年12月', '1207', true]],
          ['Xターボ / 4WD / DAA-MR41S / CVT', ['Xターボ', '4WD', 870, 26.2, '2015年12月', '1207', true]],
        ])
        const [trim, drive, weight, economy, month, releaseDay, turbo] = rows.get(spec.sourceColumn) ?? []
        if (!trim || !spec.grade.startsWith(`${month} ${trim} S-エネチャージ・`) ||
            spec.code !== 'DAA-MR41S' || spec.drive !== drive || spec.weight !== weight || spec.seats !== 4 ||
            spec.length !== undefined || spec.width !== undefined || spec.height !== undefined ||
            !spec.powertrain.startsWith('R06A 0.658L ガソリン' + (turbo ? 'ターボ' : '')) ||
            spec.fuelEconomy?.cycle !== 'JC08' || spec.fuelEconomy.kmPerL !== economy ||
            spec.releaseSource !== `https://www.suzuki.co.jp/release/a/2015/${releaseDay}/` ||
            !/^https:\/\/www\.suzuki\.co\.jp\/ucar\/detail\/\d+\/index\.html$/.test(spec.seatSource)) {
          report('Suzuki HUSTLER 2015 S-Ene Charge environmental report column differs')
        }
      } else if (slug === 'levorg' && spec.source === 'https://www.subaru.jp/levorg/specification/docs/specifications.pdf#page=1') {
        if (spec.sourceColumn !== 'STI Sport R EX / 2.4L / 5BA-VNH / AWD / 5 / standard' ||
            !spec.grade.startsWith('2025年10月 STI Sport R EX 2.4Lターボ・') ||
            spec.code !== '5BA-VNH' || spec.drive !== 'AWD' || spec.seats !== 5 ||
            spec.length !== 4755 || spec.width !== 1795 || spec.height !== 1500 ||
            spec.wheelbase !== 2670 || spec.turningRadius !== 5.5 || spec.weight !== 1640 ||
            spec.fuelEconomy?.cycle !== 'WLTC' || spec.fuelEconomy.kmPerL !== 11.0 ||
            !spec.sourceCondition?.includes('サンルーフ装着時の+10kgを除く')) report('SUBARU LEVORG 2025 STI Sport R EX source column differs')
      } else if (slug === 'crosstrek' && spec.source === 'https://scdam.subaru.jp/20241108/20241108171116crosstrek_specifications.pdf#page=1') {
        const columns = {
          'Touring / AWD / 5AA-GUE / 5 / standard': ['Touring', 'AWD', '5AA-GUE', 1600, 15.8],
          'Limited / FWD / 5AA-GUD / 5 / standard': ['Limited', 'FF', '5AA-GUD', 1560, 16.4],
        }
        const [trim, drive, code, weight, economy] = columns[spec.sourceColumn] ?? []
        if (!trim || !spec.grade.startsWith(`2024年12月 ${trim} e-BOXER・`) ||
            spec.code !== code || spec.drive !== drive || spec.seats !== 5 ||
            spec.length !== 4480 || spec.width !== 1800 || spec.height !== 1575 ||
            spec.wheelbase !== 2670 || spec.turningRadius !== 5.4 ||
            spec.weight !== weight || spec.fuelEconomy?.cycle !== 'WLTC' || spec.fuelEconomy.kmPerL !== economy ||
            !spec.sourceCondition?.includes('標準装備値')) report('SUBARU CROSSTREK 2024 PDF grade or bracketed drivetrain differs')
      } else {
        if (!/^https:\/\/www\.suzuki\.co\.jp\/suzuki_digital_library\/pdf\/1_auto\/.+\.pdf$/.test(spec.source)) report('sourceColumn requires an archived Suzuki grade table PDF')
        const [tablePath, month] = suzukiGradeTables[slug] ?? []
        if (!tablePath || !spec.source.endsWith('/' + tablePath) || !spec.grade.startsWith(month + ' ')) report('Suzuki grade table model or release month differs')
        const match = /^(\S.*?) \/ (2WD|4WD) \/ ([A-Z0-9-]+)$/.exec(spec.sourceColumn)
        if (!match || !spec.grade.includes(match[1]) || (spec.drive === 'FF' ? '2WD' : spec.drive) !== match[2]) report('sourceColumn grade or drive differs from stated configuration')
      }
    }
  }
  if (spec.slidingDoors !== undefined && typeof spec.slidingDoors !== 'boolean') report('slidingDoors must be boolean')
  if (spec.drive !== undefined && !['FF', '2WD', '4WD', 'AWD', 'E-Four'].includes(spec.drive)) report('unknown drive designation')
  if (spec.fuelEconomy !== undefined) {
    const { cycle, kmPerL } = spec.fuelEconomy ?? {}
    if (!['WLTC', 'JC08', '10・15'].includes(cycle) || !Number.isFinite(kmPerL) || kmPerL < 3 || kmPerL > 50) report('fuel economy must carry a known cycle and plausible km/L')
  }
  return errors
}

if (process.argv[1] && new URL(`file://${process.argv[1]}`).href === import.meta.url) {
  const files = (await readdir(new URL('../src/cars/', import.meta.url))).filter(name => name.endsWith('.js'))
  const cars = await Promise.all(files.map(async name => ({ ...(await import(`../src/cars/${name}`)).default, slug: name.slice(0, -3) })))
  const generations = cars.flatMap(car => car.generations.map((generation, index) => ({ car, generation, index })))
  const errors = []
  let verified = 0
  const fingerprints = new Set()
  const sourceUrls = new Set()
  for (const selection of generations) {
    const candidates = availableComparisonSpecs(selection.car.slug, selection.index)
    if (selection.car.slug === 'n-box' && selection.index === 1) {
      const expected = {
        'honda-201910-nbox-g-ff-phase81': ['N-BOX G Honda SENSING', 'FF', '6BA-JF3', 1790, 890, 21.8, false, '自然吸気・ベンチシート'],
        'honda-201910-nbox-g-4wd-phase81': ['N-BOX G Honda SENSING', '4WD', '6BA-JF4', 1815, 950, 20.4, false, '自然吸気・ベンチシート'],
        'honda-201910-nbox-custom-ex-turbo-ff-phase81': ['N-BOX Custom G・EXターボ Honda SENSING', 'FF', '6BA-JF3', 1790, 960, 20.2, true, 'ターボ・助手席スーパースライド'],
        'honda-201910-nbox-custom-ex-turbo-4wd-phase81': ['N-BOX Custom G・EXターボ Honda SENSING', '4WD', '6BA-JF4', 1815, 1020, 19.0, true, 'ターボ・助手席スーパースライド'],
      }
      const additions = candidates.filter(row => /^honda-201910-nbox-.*-phase81$/.test(row.id))
      if (additions.length !== 4) errors.push('n-box:1: 2019 Honda SENSING quartet incomplete')
      for (const row of additions) {
        const [name, drive, code, height, weight, economy, turbo, seat] = expected[row.id] ?? []
        if (!name || row.grade !== `2019年10月 ${name}・${drive}・CVT・4人乗り（${seat}、SENSING装着車）` ||
            row.code !== code || row.length !== 3395 || row.width !== 1475 || row.height !== height ||
            row.wheelbase !== 2520 || row.seats !== 4 || row.weight !== weight || row.drive !== drive ||
            row.powertrain !== `S07B 0.658L ガソリン${turbo ? 'ターボ・CVT＋パドルシフト' : '・CVT'}` ||
            row.fuelEconomy?.cycle !== 'WLTC' || row.fuelEconomy.kmPerL !== economy ||
            row.source !== 'https://www.honda.co.jp/auto-archive/nbox/2020/common/pdf/nbox_spec_list.pdf#page=1' ||
            row.releaseSource !== 'https://global.honda/jp/news/2019/4191003-n-box.html' ||
            row.sourceTableColumn !== `${name} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / ${seat} / ${weight}kg / WLTC ${economy.toFixed(1)}`)
          errors.push(`n-box:1:${row.id}: 2019 archive column differs`)
        const measured = item => [item.code, item.length, item.width, item.height, item.weight,
          item.drive, item.powertrain, item.fuelEconomy?.cycle, item.fuelEconomy?.kmPerL].join('|')
        if (candidates.some(item => item.id !== row.id && measured(item) === measured(row)))
          errors.push(`n-box:1:${row.id}: duplicate measured configuration`)
      }
      const slope = {
        'honda-201910-nbox-slope-g-ff-phase82': ['G・スロープ Honda SENSING', 'FF', '6BA-JF3', 1790, 940, 21.8, false],
        'honda-201910-nbox-slope-g-4wd-phase82': ['G・スロープ Honda SENSING', '4WD', '6BA-JF4', 1815, 1010, 20.4, false],
        'honda-201910-nbox-slope-l-turbo-ff-phase82': ['G・スロープL ターボ Honda SENSING', 'FF', '6BA-JF3', 1790, 970, 20.4, true],
        'honda-201910-nbox-slope-l-turbo-4wd-phase82': ['G・スロープL ターボ Honda SENSING', '4WD', '6BA-JF4', 1815, 1030, 19.4, true],
      }
      const slopes = candidates.filter(row => /^honda-201910-nbox-slope-.*-phase82$/.test(row.id))
      if (slopes.length !== 4) errors.push('n-box:1: 2019 slope FF/4WD natural/turbo matrix incomplete')
      for (const row of slopes) {
        const [name, drive, code, height, weight, economy, turbo] = slope[row.id] ?? []
        if (!name || row.grade !== `2019年10月 N-BOX ${name}・${drive}・CVT・4人乗り（スロープ仕様、SENSING装着車）` ||
            row.code !== code || row.length !== 3395 || row.width !== 1475 || row.height !== height ||
            row.wheelbase !== 2520 || row.seats !== 4 || row.weight !== weight || row.drive !== drive ||
            row.powertrain !== `S07B 0.658L ガソリン${turbo ? 'ターボ・CVT＋パドルシフト' : '・CVT'}` ||
            row.fuelEconomy?.cycle !== 'WLTC' || row.fuelEconomy.kmPerL !== economy ||
            row.source !== 'https://www.honda.co.jp/auto-archive/nbox/2020/common/pdf/nbox_spec_list.pdf#page=1' ||
            row.releaseSource !== 'https://global.honda/jp/news/2019/4191003-n-box.html' ||
            row.sourceTableColumn !== `N-BOX ${name} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / slope 2060mm / ${weight}kg / WLTC ${economy.toFixed(1)}`)
          errors.push(`n-box:1:${row.id}: 2019 Honda slope official column mismatch`)
        const measured = item => [item.code, item.length, item.width, item.height, item.weight,
          item.drive, item.powertrain, item.fuelEconomy?.cycle, item.fuelEconomy?.kmPerL].join('|')
        if (candidates.some(item => item.id !== row.id && measured(item) === measured(row)))
          errors.push(`n-box:1:${row.id}: duplicate measured configuration`)
      }
      const customSlope = {
        'honda-201910-nbox-custom-slope-l-ff-phase83': ['FF', '6BA-JF3', 1790, 960, 21.8],
        'honda-201910-nbox-custom-slope-l-4wd-phase83': ['4WD', '6BA-JF4', 1815, 1020, 20.4],
      }
      const customs = candidates.filter(row => /^honda-201910-nbox-custom-slope-l-.*-phase83$/.test(row.id))
      if (customs.length !== 2) errors.push('n-box:1: Honda 2019 Custom slope pair incomplete')
      for (const row of customs) {
        const [drive, code, height, weight, economy] = customSlope[row.id] ?? []
        if (!drive || row.grade !== `2019年10月 N-BOX Custom G・スロープL Honda SENSING・${drive}・CVT・4人乗り（スロープ仕様、SENSING装着車）` ||
            row.code !== code || row.length !== 3395 || row.width !== 1475 || row.height !== height ||
            row.wheelbase !== 2520 || row.seats !== 4 || row.weight !== weight || row.drive !== drive ||
            row.powertrain !== 'S07B 0.658L ガソリン・CVT' ||
            row.fuelEconomy?.cycle !== 'WLTC' || row.fuelEconomy.kmPerL !== economy ||
            row.source !== 'https://www.honda.co.jp/auto-archive/nbox/2020/common/pdf/nbox_spec_list.pdf#page=1' ||
            row.releaseSource !== 'https://global.honda/jp/news/2019/4191003-n-box.html' ||
            row.sourceTableColumn !== `N-BOX Custom G・スロープL Honda SENSING / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / slope 2060mm / ${weight}kg / WLTC ${economy.toFixed(1)}`)
          errors.push(`n-box:1:${row.id}: 2019 Custom slope official column mismatch`)
        const measured = item => [item.code, item.length, item.width, item.height, item.weight,
          item.drive, item.powertrain, item.fuelEconomy?.cycle, item.fuelEconomy?.kmPerL].join('|')
        if (candidates.some(item => item.id !== row.id && measured(item) === measured(row)))
          errors.push(`n-box:1:${row.id}: duplicate measured configuration`)
      }
      const benchTurbo = {
        'honda-201910-nbox-bench-turbo-normal-ff-phase84': ['N-BOX G・Lターボ Honda SENSING', 'FF', '6BA-JF3', 1790, 910, 20.4, '14インチ'],
        'honda-201910-nbox-bench-turbo-normal-4wd-phase84': ['N-BOX G・Lターボ Honda SENSING', '4WD', '6BA-JF4', 1815, 980, 19.4, '14インチ'],
        'honda-201910-nbox-bench-turbo-custom-ff-phase84': ['N-BOX Custom G・Lターボ Honda SENSING', 'FF', '6BA-JF3', 1790, 930, 20.2, '15インチ'],
        'honda-201910-nbox-bench-turbo-custom-4wd-phase84': ['N-BOX Custom G・Lターボ Honda SENSING', '4WD', '6BA-JF4', 1815, 990, 19.0, '15インチ'],
      }
      const benchRows = candidates.filter(row => /^honda-201910-nbox-bench-turbo-.*-phase84$/.test(row.id))
      if (benchRows.length !== 4) errors.push('n-box:1: 2019 bench turbo normal/Custom FF/4WD quartet incomplete')
      for (const row of benchRows) {
        const [name, drive, code, height, weight, economy, wheel] = benchTurbo[row.id] ?? []
        if (!name || row.grade !== `2019年10月 ${name}・${drive}・CVT＋パドルシフト・4人乗り（ベンチシート、SENSING装着車）` ||
            row.code !== code || row.length !== 3395 || row.width !== 1475 || row.height !== height ||
            row.wheelbase !== 2520 || row.seats !== 4 || row.weight !== weight || row.drive !== drive ||
            row.powertrain !== 'S07B 0.658L ガソリンターボ・CVT＋パドルシフト' ||
            row.fuelEconomy?.cycle !== 'WLTC' || row.fuelEconomy.kmPerL !== economy ||
            row.source !== 'https://www.honda.co.jp/auto-archive/nbox/2020/common/pdf/nbox_spec_list.pdf#page=1' ||
            row.releaseSource !== 'https://global.honda/jp/news/2019/4191003-n-box.html' ||
            row.sourceTableColumn !== `${name} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / bench ${wheel} / ${weight}kg / WLTC ${economy.toFixed(1)}`)
          errors.push(`n-box:1:${row.id}: 2019 bench turbo official column mismatch`)
        const measured = item => [item.code, item.length, item.width, item.height, item.weight,
          item.drive, item.powertrain, item.fuelEconomy?.cycle, item.fuelEconomy?.kmPerL].join('|')
        if (candidates.some(item => item.id !== row.id && measured(item) === measured(row)))
          errors.push(`n-box:1:${row.id}: duplicate measured configuration`)
      }
      const exSeat = {
        'honda-201910-nbox-ex-na-ff-phase85': ['N-BOX G・EX Honda SENSING', 'FF', '6BA-JF3', 1790, 930, 21.8, 'na'],
        'honda-201910-nbox-ex-na-4wd-phase85': ['N-BOX G・EX Honda SENSING', '4WD', '6BA-JF4', 1815, 990, 20.4, 'na'],
        'honda-201910-nbox-ex-turbo-ff-phase85': ['N-BOX G・EXターボ Honda SENSING', 'FF', '6BA-JF3', 1790, 940, 20.4, 'turbo'],
        'honda-201910-nbox-ex-turbo-4wd-phase85': ['N-BOX G・EXターボ Honda SENSING', '4WD', '6BA-JF4', 1815, 1000, 19.4, 'turbo'],
      }
      const exRows = candidates.filter(row => /^honda-201910-nbox-ex-.*-phase85$/.test(row.id))
      if (exRows.length !== 4) errors.push('n-box:1: 2019 normal EX powertrain FF/4WD quartet incomplete')
      for (const row of exRows) {
        const [name, drive, code, height, weight, economy, engine] = exSeat[row.id] ?? []
        const turbo = engine === 'turbo'
        if (!name || row.grade !== `2019年10月 ${name}・${drive}・${turbo ? 'CVT＋パドルシフト' : 'CVT'}・4人乗り（助手席スーパースライド、SENSING装着車）` ||
            row.code !== code || row.length !== 3395 || row.width !== 1475 || row.height !== height ||
            row.wheelbase !== 2520 || row.seats !== 4 || row.weight !== weight || row.drive !== drive ||
            row.powertrain !== `S07B 0.658L ガソリン${turbo ? 'ターボ・CVT＋パドルシフト' : '・CVT'}` ||
            row.fuelEconomy?.cycle !== 'WLTC' || row.fuelEconomy.kmPerL !== economy ||
            row.source !== 'https://www.honda.co.jp/auto-archive/nbox/2020/common/pdf/nbox_spec_list.pdf#page=1' ||
            row.releaseSource !== 'https://global.honda/jp/news/2019/4191003-n-box.html' ||
            row.sourceTableColumn !== `${name} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / super-slide ${engine} / ${weight}kg / WLTC ${economy.toFixed(1)}`)
          errors.push(`n-box:1:${row.id}: 2019 normal EX official column mismatch`)
        const measured = item => [item.code, item.length, item.width, item.height, item.weight,
          item.drive, item.powertrain, item.fuelEconomy?.cycle, item.fuelEconomy?.kmPerL].join('|')
        if (candidates.some(item => item.id !== row.id && measured(item) === measured(row)))
          errors.push(`n-box:1:${row.id}: duplicate measured configuration`)
      }
      const customSeat = {
        'honda-201910-nbox-custom-gl-ff-phase86': ['N-BOX Custom G・L Honda SENSING', 'FF', '6BA-JF3', 1790, 900, 21.8, 'ベンチシート'],
        'honda-201910-nbox-custom-gl-4wd-phase86': ['N-BOX Custom G・L Honda SENSING', '4WD', '6BA-JF4', 1815, 970, 20.4, 'ベンチシート'],
        'honda-201910-nbox-custom-ex-4wd-phase86': ['N-BOX Custom G・EX Honda SENSING', '4WD', '6BA-JF4', 1815, 1000, 20.4, '助手席スーパースライド'],
      }
      const customSeatRows = candidates.filter(row => /^honda-201910-nbox-custom-(gl|ex)-(ff|4wd)-phase86$/.test(row.id))
      if (customSeatRows.length !== 3) errors.push('n-box:1: 2019 Custom natural seat unique three-column set incomplete')
      for (const row of customSeatRows) {
        const [name, drive, code, height, weight, economy, frontSeat] = customSeat[row.id] ?? []
        if (!name || row.grade !== `2019年10月 ${name}・${drive}・CVT・4人乗り（${frontSeat}、SENSING装着車）` ||
            row.code !== code || row.length !== 3395 || row.width !== 1475 || row.height !== height ||
            row.wheelbase !== 2520 || row.seats !== 4 || row.weight !== weight || row.drive !== drive ||
            row.powertrain !== 'S07B 0.658L ガソリン・CVT' ||
            row.fuelEconomy?.cycle !== 'WLTC' || row.fuelEconomy.kmPerL !== economy ||
            row.source !== 'https://www.honda.co.jp/auto-archive/nbox/2020/common/pdf/nbox_spec_list.pdf#page=1' ||
            row.releaseSource !== 'https://global.honda/jp/news/2019/4191003-n-box.html' ||
            row.sourceTableColumn !== `${name} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / ${frontSeat} / ${weight}kg / WLTC ${economy.toFixed(1)}`)
          errors.push(`n-box:1:${row.id}: 2019 Custom natural seat official column mismatch`)
        const measured = item => [item.code, item.length, item.width, item.height, item.weight,
          item.drive, item.powertrain, item.fuelEconomy?.cycle, item.fuelEconomy?.kmPerL].join('|')
        if (candidates.some(item => item.id !== row.id && measured(item) === measured(row)))
          errors.push(`n-box:1:${row.id}: duplicate measured configuration`)
      }
      const minor2020 = {
        'honda-202012-nbox-l-ff-phase87': ['N-BOX L', 'FF', '6BA-JF3', 1790, 900, 21.2, false],
        'honda-202012-nbox-l-4wd-phase87': ['N-BOX L', '4WD', '6BA-JF4', 1815, 960, 19.8, false],
        'honda-202012-nbox-l-turbo-ff-phase87': ['N-BOX L・ターボ', 'FF', '6BA-JF3', 1790, 910, 20.2, true],
        'honda-202012-nbox-l-turbo-4wd-phase87': ['N-BOX L・ターボ', '4WD', '6BA-JF4', 1815, 980, 19.0, true],
      }
      const minorRows = candidates.filter(row => /^honda-202012-nbox-l(-turbo)?-(ff|4wd)-phase87$/.test(row.id))
      if (minorRows.length !== 4) errors.push('n-box:1: Honda 2020 minor L natural/turbo FF/4WD quartet incomplete')
      for (const row of minorRows) {
        const [name, drive, code, height, weight, economy, turbo] = minor2020[row.id] ?? []
        if (!name || row.grade !== `2020年12月 ${name}・${drive}・${turbo ? 'CVT＋パドルシフト' : 'CVT'}・4人乗り（ベンチシート、Honda SENSING標準）` ||
            row.code !== code || row.length !== 3395 || row.width !== 1475 || row.height !== height ||
            row.wheelbase !== 2520 || row.seats !== 4 || row.weight !== weight || row.drive !== drive ||
            row.powertrain !== `S07B 0.658L ガソリン${turbo ? 'ターボ・CVT＋パドルシフト' : '・CVT'}` ||
            row.fuelEconomy?.cycle !== 'WLTC' || row.fuelEconomy.kmPerL !== economy ||
            row.source !== 'https://www.honda.co.jp/auto-archive/nbox/2021/common/pdf/nbox_spec_list.pdf#page=1' ||
            row.releaseSource !== 'https://global.honda/jp/news/2020/4201224-n-box.html' ||
            row.sourceTableColumn !== `${name} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / bench / ${weight}kg / WLTC ${economy.toFixed(1)}`)
          errors.push(`n-box:1:${row.id}: Honda 2020 minor L official column mismatch`)
        const measured = item => [item.code, item.length, item.width, item.height, item.weight,
          item.drive, item.powertrain, item.fuelEconomy?.cycle, item.fuelEconomy?.kmPerL].join('|')
        if (candidates.some(item => item.id !== row.id && measured(item) === measured(row)))
          errors.push(`n-box:1:${row.id}: duplicate measured configuration`)
      }
      const customMinor2020 = {
        'honda-202012-nbox-custom-l-ff-phase88': ['N-BOX Custom L', 'FF', '6BA-JF3', 1790, 910, 21.2, false, '14インチ'],
        'honda-202012-nbox-custom-l-4wd-phase88': ['N-BOX Custom L', '4WD', '6BA-JF4', 1815, 970, 19.8, false, '14インチ'],
      }
      const customMinorRows = candidates.filter(row => /^honda-202012-nbox-custom-l-(ff|4wd)-phase88$/.test(row.id))
      if (customMinorRows.length !== 2) errors.push('n-box:1: Honda 2020 Custom L unique FF/4WD pair incomplete')
      for (const row of customMinorRows) {
        const [name, drive, code, height, weight, economy, turbo, wheel] = customMinor2020[row.id] ?? []
        if (!name || row.grade !== `2020年12月 ${name}・${drive}・${turbo ? 'CVT＋パドルシフト' : 'CVT'}・4人乗り（ベンチシート、Honda SENSING標準）` ||
            row.code !== code || row.length !== 3395 || row.width !== 1475 || row.height !== height ||
            row.wheelbase !== 2520 || row.seats !== 4 || row.weight !== weight || row.drive !== drive ||
            row.powertrain !== `S07B 0.658L ガソリン${turbo ? 'ターボ・CVT＋パドルシフト' : '・CVT'}` ||
            row.fuelEconomy?.cycle !== 'WLTC' || row.fuelEconomy.kmPerL !== economy ||
            row.source !== 'https://www.honda.co.jp/auto-archive/nbox/2021/common/pdf/nbox_spec_list.pdf#page=1' ||
            row.releaseSource !== 'https://global.honda/jp/news/2020/4201224-n-box.html' ||
            row.sourceTableColumn !== `${name} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / bench ${wheel} / ${weight}kg / WLTC ${economy.toFixed(1)}`)
          errors.push(`n-box:1:${row.id}: Honda 2020 Custom L official column mismatch`)
        const measured = item => [item.code, item.length, item.width, item.height, item.weight,
          item.drive, item.powertrain, item.fuelEconomy?.cycle, item.fuelEconomy?.kmPerL].join('|')
        if (candidates.some(item => item.id !== row.id && measured(item) === measured(row)))
          errors.push(`n-box:1:${row.id}: duplicate measured configuration`)
      }
      const ex2020 = {
        'honda-202012-nbox-ex-ff-phase89': ['FF', '6BA-JF3', 1790, 930, 21.2],
        'honda-202012-nbox-ex-4wd-phase89': ['4WD', '6BA-JF4', 1815, 990, 19.8],
      }
      const ex2020Rows = candidates.filter(row => /^honda-202012-nbox-ex-(ff|4wd)-phase89$/.test(row.id))
      if (ex2020Rows.length !== 2) errors.push('n-box:1: Honda 2020 EX super-slide FF/4WD pair incomplete')
      for (const row of ex2020Rows) {
        const [drive, code, height, weight, economy] = ex2020[row.id] ?? []
        if (!drive || row.grade !== `2020年12月 N-BOX EX・${drive}・CVT・4人乗り（助手席スーパースライド、Honda SENSING標準）` ||
            row.code !== code || row.length !== 3395 || row.width !== 1475 || row.height !== height ||
            row.wheelbase !== 2520 || row.seats !== 4 || row.weight !== weight || row.drive !== drive ||
            row.powertrain !== 'S07B 0.658L ガソリン・CVT' ||
            row.fuelEconomy?.cycle !== 'WLTC' || row.fuelEconomy.kmPerL !== economy ||
            row.source !== 'https://www.honda.co.jp/auto-archive/nbox/2021/common/pdf/nbox_spec_list.pdf#page=1' ||
            row.releaseSource !== 'https://global.honda/jp/news/2020/4201224-n-box.html' ||
            row.sourceTableColumn !== `N-BOX EX / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / super-slide / ${weight}kg / WLTC ${economy.toFixed(1)}`)
          errors.push(`n-box:1:${row.id}: Honda 2020 EX official column mismatch`)
        const measured = item => [item.code, item.length, item.width, item.height, item.weight,
          item.drive, item.powertrain, item.fuelEconomy?.cycle, item.fuelEconomy?.kmPerL].join('|')
        if (candidates.some(item => item.id !== row.id && measured(item) === measured(row)))
          errors.push(`n-box:1:${row.id}: duplicate measured configuration`)
      }
      const exTurbo2020 = {
        'honda-202012-nbox-ex-turbo-ff-phase90': ['FF', '6BA-JF3', 1790, 940, 20.2],
        'honda-202012-nbox-ex-turbo-4wd-phase90': ['4WD', '6BA-JF4', 1815, 1000, 19.0],
      }
      const exTurboRows = candidates.filter(row => /^honda-202012-nbox-ex-turbo-(ff|4wd)-phase90$/.test(row.id))
      if (exTurboRows.length !== 2) errors.push('n-box:1: Honda 2020 EX turbo FF/4WD pair incomplete')
      for (const row of exTurboRows) {
        const [drive, code, height, weight, economy] = exTurbo2020[row.id] ?? []
        if (!drive || row.grade !== `2020年12月 N-BOX EX・ターボ・${drive}・CVT＋パドルシフト・4人乗り（助手席スーパースライド、Honda SENSING標準）` ||
            row.code !== code || row.length !== 3395 || row.width !== 1475 || row.height !== height ||
            row.wheelbase !== 2520 || row.seats !== 4 || row.weight !== weight || row.drive !== drive ||
            row.powertrain !== 'S07B 0.658L ガソリンターボ・CVT＋パドルシフト' ||
            row.fuelEconomy?.cycle !== 'WLTC' || row.fuelEconomy.kmPerL !== economy ||
            row.source !== 'https://www.honda.co.jp/auto-archive/nbox/2021/common/pdf/nbox_spec_list.pdf#page=1' ||
            row.releaseSource !== 'https://global.honda/jp/news/2020/4201224-n-box.html' ||
            row.sourceTableColumn !== `N-BOX EX・ターボ / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / super-slide / ${weight}kg / WLTC ${economy.toFixed(1)}`)
          errors.push(`n-box:1:${row.id}: Honda 2020 EX turbo official column mismatch`)
        const measured = item => [item.code, item.length, item.width, item.height, item.weight,
          item.drive, item.powertrain, item.fuelEconomy?.cycle, item.fuelEconomy?.kmPerL].join('|')
        if (candidates.some(item => item.id !== row.id && measured(item) === measured(row)))
          errors.push(`n-box:1:${row.id}: duplicate measured configuration`)
      }
      const slope2020 = {
        'honda-202012-nbox-slope-g-ff-phase91': ['N-BOX G・スロープ', 'FF', '6BA-JF3', 1790, 940, 21.2],
        'honda-202012-nbox-slope-g-4wd-phase91': ['N-BOX G・スロープ', '4WD', '6BA-JF4', 1815, 1010, 19.8],
        'honda-202012-nbox-slope-l-ff-phase91': ['N-BOX L・スロープ', 'FF', '6BA-JF3', 1790, 950, 21.2],
      }
      const slope2020Rows = candidates.filter(row => /^honda-202012-nbox-slope-(g|l)-(ff|4wd)-phase91$/.test(row.id))
      if (slope2020Rows.length !== 3) errors.push('n-box:1: Honda 2020 slope G/L three unique physical conditions incomplete')
      for (const row of slope2020Rows) {
        const [name, drive, code, height, weight, economy] = slope2020[row.id] ?? []
        if (!name || row.grade !== `2020年12月 ${name}・${drive}・CVT・4人乗り（スロープ仕様、Honda SENSING標準）` ||
            row.code !== code || row.length !== 3395 || row.width !== 1475 || row.height !== height ||
            row.wheelbase !== 2520 || row.seats !== 4 || row.weight !== weight || row.drive !== drive ||
            row.powertrain !== 'S07B 0.658L ガソリン・CVT' ||
            row.fuelEconomy?.cycle !== 'WLTC' || row.fuelEconomy.kmPerL !== economy ||
            row.source !== 'https://www.honda.co.jp/auto-archive/nbox/2021/common/pdf/nbox_spec_list.pdf#page=1' ||
            row.releaseSource !== 'https://global.honda/jp/news/2020/4201224-n-box.html' ||
            row.sourceTableColumn !== `${name} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / slope 2060mm / ${weight}kg / WLTC ${economy.toFixed(1)}`)
          errors.push(`n-box:1:${row.id}: Honda 2020 slope official column mismatch`)
        const measured = item => [item.code, item.length, item.width, item.height, item.weight,
          item.drive, item.powertrain, item.fuelEconomy?.cycle, item.fuelEconomy?.kmPerL].join('|')
        if (candidates.some(item => item.id !== row.id && measured(item) === measured(row)))
          errors.push(`n-box:1:${row.id}: duplicate measured configuration`)
      }
      const slopeTurbo2020 = {
        'honda-202012-nbox-slope-l-turbo-ff-phase92': ['FF', '6BA-JF3', 1790, 980, 20.2],
        'honda-202012-nbox-slope-l-turbo-4wd-phase92': ['4WD', '6BA-JF4', 1815, 1030, 19.0],
      }
      const slopeTurboRows = candidates.filter(row => /^honda-202012-nbox-slope-l-turbo-(ff|4wd)-phase92$/.test(row.id))
      if (slopeTurboRows.length !== 2) errors.push('n-box:1: Honda 2020 L turbo slope FF/4WD pair incomplete')
      for (const row of slopeTurboRows) {
        const [drive, code, height, weight, economy] = slopeTurbo2020[row.id] ?? []
        if (!drive || row.grade !== `2020年12月 N-BOX L・ターボ・スロープ・${drive}・CVT＋パドルシフト・4人乗り（スロープ仕様、Honda SENSING標準）` ||
            row.code !== code || row.length !== 3395 || row.width !== 1475 || row.height !== height ||
            row.wheelbase !== 2520 || row.seats !== 4 || row.weight !== weight || row.drive !== drive ||
            row.powertrain !== 'S07B 0.658L ガソリンターボ・CVT＋パドルシフト' ||
            row.fuelEconomy?.cycle !== 'WLTC' || row.fuelEconomy.kmPerL !== economy ||
            row.source !== 'https://www.honda.co.jp/auto-archive/nbox/2021/common/pdf/nbox_spec_list.pdf#page=1' ||
            row.releaseSource !== 'https://global.honda/jp/news/2020/4201224-n-box.html' ||
            row.sourceTableColumn !== `N-BOX L・ターボ・スロープ / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / slope 2060mm / ${weight}kg / WLTC ${economy.toFixed(1)}`)
          errors.push(`n-box:1:${row.id}: Honda 2020 L turbo slope official column mismatch`)
        const measured = item => [item.code, item.length, item.width, item.height, item.weight,
          item.drive, item.powertrain, item.fuelEconomy?.cycle, item.fuelEconomy?.kmPerL].join('|')
        if (candidates.some(item => item.id !== row.id && measured(item) === measured(row)))
          errors.push(`n-box:1:${row.id}: duplicate measured configuration`)
      }
      const customSlope2020 = {
        'honda-202012-nbox-custom-slope-l-ff-phase93': ['FF', '6BA-JF3', 1790, 960, 21.2],
        'honda-202012-nbox-custom-slope-l-4wd-phase93': ['4WD', '6BA-JF4', 1815, 1020, 19.8],
      }
      const customSlopeRows = candidates.filter(row => /^honda-202012-nbox-custom-slope-l-(ff|4wd)-phase93$/.test(row.id))
      if (customSlopeRows.length !== 2) errors.push('n-box:1: Honda 2020 Custom L slope FF/4WD pair incomplete')
      for (const row of customSlopeRows) {
        const [drive, code, height, weight, economy] = customSlope2020[row.id] ?? []
        if (!drive || row.grade !== `2020年12月 N-BOX Custom L・スロープ・${drive}・CVT・4人乗り（スロープ仕様、Honda SENSING標準）` ||
            row.code !== code || row.length !== 3395 || row.width !== 1475 || row.height !== height ||
            row.wheelbase !== 2520 || row.seats !== 4 || row.weight !== weight || row.drive !== drive ||
            row.powertrain !== 'S07B 0.658L ガソリン・CVT' ||
            row.fuelEconomy?.cycle !== 'WLTC' || row.fuelEconomy.kmPerL !== economy ||
            row.source !== 'https://www.honda.co.jp/auto-archive/nbox/2021/common/pdf/nbox_spec_list.pdf#page=1' ||
            row.releaseSource !== 'https://global.honda/jp/news/2020/4201224-n-box.html' ||
            row.sourceTableColumn !== `N-BOX Custom L・スロープ / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / slope 2060mm / ${weight}kg / WLTC ${economy.toFixed(1)}`)
          errors.push(`n-box:1:${row.id}: Honda 2020 Custom L slope official column mismatch`)
        const measured = item => [item.code, item.length, item.width, item.height, item.weight,
          item.drive, item.powertrain, item.fuelEconomy?.cycle, item.fuelEconomy?.kmPerL].join('|')
        if (candidates.some(item => item.id !== row.id && measured(item) === measured(row)))
          errors.push(`n-box:1:${row.id}: duplicate measured configuration`)
      }
      const customEx2020 = candidates.filter(row => row.id === 'honda-202012-nbox-custom-ex-4wd-phase94')
      if (customEx2020.length !== 1) errors.push('n-box:1: Honda 2020 Custom EX 4WD missing')
      for (const row of customEx2020) {
        if (row.grade !== '2020年12月 N-BOX Custom EX・4WD・CVT・4人乗り（助手席スーパースライド、Honda SENSING標準）' ||
            row.code !== '6BA-JF4' || row.length !== 3395 || row.width !== 1475 || row.height !== 1815 ||
            row.wheelbase !== 2520 || row.seats !== 4 || row.weight !== 1000 || row.drive !== '4WD' ||
            row.powertrain !== 'S07B 0.658L ガソリン・CVT' ||
            row.fuelEconomy?.cycle !== 'WLTC' || row.fuelEconomy.kmPerL !== 19.8 ||
            row.source !== 'https://www.honda.co.jp/auto-archive/nbox/2021/common/pdf/nbox_spec_list.pdf#page=1' ||
            row.releaseSource !== 'https://global.honda/jp/news/2020/4201224-n-box.html' ||
            row.sourceTableColumn !== 'N-BOX Custom EX / 4WD / 6BA-JF4 / 4 / super-slide / 1000kg / WLTC 19.8')
          errors.push('n-box:1: Honda 2020 Custom EX 4WD official column mismatch')
        const measured = item => [item.code, item.length, item.width, item.height, item.weight,
          item.drive, item.powertrain, item.fuelEconomy?.cycle, item.fuelEconomy?.kmPerL].join('|')
        if (candidates.some(item => item.id !== row.id && measured(item) === measured(row)))
          errors.push('n-box:1: Honda 2020 Custom EX 4WD duplicate measured configuration')
      }
      const customSlope2023 = {
        'honda-202112-nbox-custom-slope-l-ff-phase95': ['FF', '6BA-JF3', 1790, 970, 21.2],
        'honda-202112-nbox-custom-slope-l-4wd-phase95': ['4WD', '6BA-JF4', 1815, 1030, 19.8],
      }
      const customSlope2023Rows = candidates.filter(row => /^honda-202112-nbox-custom-slope-l-(ff|4wd)-phase95$/.test(row.id))
      if (customSlope2023Rows.length !== 2) errors.push('n-box:1: Honda 2023 ending-model Custom slope FF/4WD incomplete')
      for (const row of customSlope2023Rows) {
        const [drive, code, height, weight, economy] = customSlope2023[row.id] ?? []
        if (!drive || row.grade !== `2021年12月 N-BOX Custom L・スロープ・${drive}・CVT・4人乗り（改良系の2023年9月終了モデル諸元、Honda SENSING標準）` ||
            row.code !== code || row.length !== 3395 || row.width !== 1475 || row.height !== height ||
            row.wheelbase !== 2520 || row.seats !== 4 || row.weight !== weight || row.drive !== drive ||
            row.powertrain !== 'S07B 0.658L ガソリン・CVT' ||
            row.fuelEconomy?.cycle !== 'WLTC' || row.fuelEconomy.kmPerL !== economy ||
            row.source !== 'https://www.honda.co.jp/auto-archive/nbox/2023/common/pdf/nbox_spec_list.pdf#page=1' ||
            row.releaseSource !== 'https://global.honda/jp/news/2021/4211216-n-box.html' ||
            row.sourceTableColumn !== `N-BOX Custom L・スロープ / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / slope 2060mm / standard ${weight}kg / WLTC ${economy.toFixed(1)}`)
          errors.push(`n-box:1:${row.id}: Honda 2023 ending-model Custom slope official column mismatch`)
        const measured = item => [item.code, item.length, item.width, item.height, item.weight,
          item.drive, item.powertrain, item.fuelEconomy?.cycle, item.fuelEconomy?.kmPerL].join('|')
        if (candidates.some(item => item.id !== row.id && measured(item) === measured(row)))
          errors.push(`n-box:1:${row.id}: duplicate measured configuration`)
      }
      const exTurbo2023 = {
        'honda-202112-nbox-ex-turbo-ff-phase96': ['FF', '6BA-JF3', 1790, 950, 20.2],
        'honda-202112-nbox-ex-turbo-4wd-phase96': ['4WD', '6BA-JF4', 1815, 1010, 19.0],
      }
      const exTurbo2023Rows = candidates.filter(row => /^honda-202112-nbox-ex-turbo-(ff|4wd)-phase96$/.test(row.id))
      if (exTurbo2023Rows.length !== 2) errors.push('n-box:1: Honda 2023 ending-model EX Turbo FF/4WD incomplete')
      for (const row of exTurbo2023Rows) {
        const [drive, code, height, weight, economy] = exTurbo2023[row.id] ?? []
        if (!drive || row.grade !== `2021年12月 N-BOX EX・ターボ・${drive}・CVT＋パドルシフト・4人乗り（改良系の2023年9月終了モデル諸元、助手席スーパースライド）` ||
            row.code !== code || row.length !== 3395 || row.width !== 1475 || row.height !== height ||
            row.wheelbase !== 2520 || row.seats !== 4 || row.weight !== weight || row.drive !== drive ||
            row.powertrain !== 'S07B 0.658L ガソリンターボ・CVT＋パドルシフト' ||
            row.fuelEconomy?.cycle !== 'WLTC' || row.fuelEconomy.kmPerL !== economy ||
            row.source !== 'https://www.honda.co.jp/auto-archive/nbox/2023/common/pdf/nbox_spec_list.pdf#page=1' ||
            row.releaseSource !== 'https://global.honda/jp/news/2021/4211216-n-box.html' ||
            row.sourceTableColumn !== `N-BOX EX・ターボ / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / super-slide / standard ${weight}kg / WLTC ${economy.toFixed(1)}`)
          errors.push(`n-box:1:${row.id}: Honda 2023 ending-model EX Turbo official column mismatch`)
        const measured = item => [item.code, item.length, item.width, item.height, item.weight,
          item.drive, item.powertrain, item.fuelEconomy?.cycle, item.fuelEconomy?.kmPerL].join('|')
        if (candidates.some(item => item.id !== row.id && measured(item) === measured(row)))
          errors.push(`n-box:1:${row.id}: duplicate measured configuration`)
      }
      const customL2023 = candidates.filter(row => row.id === 'honda-202112-nbox-custom-l-4wd-phase97')
      if (customL2023.length !== 1) errors.push('n-box:1: Honda 2023 ending-model Custom L 4WD missing')
      for (const row of customL2023) {
        if (row.grade !== '2021年12月 N-BOX Custom L・4WD・CVT・4人乗り（改良系の2023年9月終了モデル諸元、ベンチシート）' ||
            row.code !== '6BA-JF4' || row.length !== 3395 || row.width !== 1475 || row.height !== 1815 ||
            row.wheelbase !== 2520 || row.seats !== 4 || row.weight !== 980 || row.drive !== '4WD' ||
            row.powertrain !== 'S07B 0.658L ガソリン・CVT' ||
            row.fuelEconomy?.cycle !== 'WLTC' || row.fuelEconomy.kmPerL !== 19.8 ||
            row.source !== 'https://www.honda.co.jp/auto-archive/nbox/2023/common/pdf/nbox_spec_list.pdf#page=1' ||
            row.releaseSource !== 'https://global.honda/jp/news/2021/4211216-n-box.html' ||
            row.sourceTableColumn !== 'N-BOX Custom L / 4WD / 6BA-JF4 / 4 / bench / standard 980kg / WLTC 19.8')
          errors.push('n-box:1: Honda 2023 ending-model Custom L 4WD official column mismatch')
        const measured = item => [item.code, item.length, item.width, item.height, item.weight,
          item.drive, item.powertrain, item.fuelEconomy?.cycle, item.fuelEconomy?.kmPerL].join('|')
        if (candidates.some(item => item.id !== row.id && measured(item) === measured(row)))
          errors.push('n-box:1: Honda 2023 ending-model Custom L 4WD duplicate measured configuration')
      }
    }
    if (selection.car.slug === 'stepwgn' && selection.index === 2) {
      const expected = {
        'honda-200711-stepwgn-g-ff': ['G', 'FF', 'DBA-RG1', 1530, 12.6],
        'honda-200711-stepwgn-g-4wd': ['G', '4WD', 'DBA-RG2', 1610, 11.6],
        'honda-200711-stepwgn-g-l-hdd-ff-phase79': ['G・L HDDナビ パッケージ', 'FF', 'DBA-RG1', 1540, 12.6],
        'honda-200711-stepwgn-g-l-hdd-4wd-phase79': ['G・L HDDナビ パッケージ', '4WD', 'DBA-RG2', 1620, 11.6],
      }
      for (const [id, [trim, drive, code, weight, economy]] of Object.entries(expected)) {
        const matches = candidates.filter(row => row.id === id)
        const row = matches[0]
        if (matches.length !== 1 || row.code !== code || row.weight !== weight || row.drive !== drive ||
            row.height !== (drive === 'FF' ? 1770 : 1785) || row.length !== 4640 || row.width !== 1695 ||
            row.wheelbase !== 2855 || row.turningRadius !== 5.3 || row.seats !== 8 ||
            row.powertrain !== 'K20A 1.998L ガソリン・4AT' || row.fuelEconomy?.cycle !== '10・15' ||
            row.fuelEconomy.kmPerL !== economy || !row.grade.includes(trim) ||
            row.source !== `https://www.honda.co.jp/auto-archive/stepwgn/spada/2009/webcatalogue/grade-data/${id.endsWith('phase79') ? 'index.html' : ''}` ||
            !row.sourceColumn.includes(`${trim} / ${drive} / ${code} / 8 /`) ||
            !row.sourceColumn.includes(`${weight}kg`))
          errors.push(`stepwgn:2:${id}: Honda 2007 RG table column and grade mismatch`)
      }
      const fingerprint = row => [row.code, row.length, row.width, row.height, row.seats,
        row.weight, row.drive, row.powertrain, row.fuelEconomy?.kmPerL].join('|')
      for (const id of Object.keys(expected)) {
        const row = candidates.find(item => item.id === id)
        if (row && candidates.some(item => item.id !== id && fingerprint(item) === fingerprint(row)))
          errors.push(`stepwgn:2:${id}: duplicate physical configuration`)
      }
      const spada24 = {
        'honda-200711-stepwgn-spada-24sz-ff-phase80': ['24SZ', 'FF', 'DBA-RG3', 1770, 1590, 12.2, 'CVT＋パドルシフト'],
        'honda-200711-stepwgn-spada-24sz-4wd-phase80': ['24SZ', '4WD', 'DBA-RG4', 1785, 1650, 11.2, '5AT'],
        'honda-200711-stepwgn-spada-24szi-ff-phase80': ['24SZi', 'FF', 'DBA-RG3', 1770, 1600, 12.2, 'CVT＋パドルシフト'],
        'honda-200711-stepwgn-spada-24szi-4wd-phase80': ['24SZi', '4WD', 'DBA-RG4', 1785, 1660, 11.2, '5AT'],
      }
      for (const [id, [trim, drive, code, height, weight, economy, gearbox]] of Object.entries(spada24)) {
        const matches = candidates.filter(row => row.id === id)
        const row = matches[0]
        if (matches.length !== 1 || !row.grade.includes(`スパーダ ${trim}・${drive}・${gearbox}・8人`) ||
            row.code !== code || row.length !== 4660 || row.width !== 1695 || row.height !== height ||
            row.wheelbase !== 2855 || row.turningRadius !== 5.3 || row.seats !== 8 ||
            row.weight !== weight || row.drive !== drive ||
            row.powertrain !== `K24A 2.354L ガソリン・${gearbox}` ||
            row.fuelEconomy?.cycle !== '10・15' || row.fuelEconomy.kmPerL !== economy ||
            row.source !== 'https://www.honda.co.jp/auto-archive/stepwgn/spada/2009/webcatalogue/grade-data/spec-spada.html' ||
            row.sourceColumn !== `${trim} / ${drive} / ${code} / 8 / 205/60R16 / ${weight}kg / 10・15 ${economy.toFixed(1)}` ||
            !row.sourceCondition.includes('最大車重は除外'))
          errors.push(`stepwgn:2:${id}: Honda 2007 SPADA 2.4L archive column mismatch`)
        if (row && candidates.some(item => item.id !== id && fingerprint(item) === fingerprint(row)))
          errors.push(`stepwgn:2:${id}: duplicate physical configuration`)
      }
    }
    if (selection.car.slug === 'stepwgn' && selection.index === 3) {
      const rows = {
        'honda-201108-stepwgn-hdd-smart-ff-phase78': ['FF', 'DBA-RK1', 1815, 1610, 13.4, 'CVT'],
        'honda-201108-stepwgn-hdd-smart-4wd-phase78': ['4WD', 'DBA-RK2', 1830, 1680, 11.6, '5AT'],
      }
      const additions = candidates.filter(spec => /^honda-201108-stepwgn-hdd-smart-(?:ff|4wd)-phase78$/.test(spec.id))
      if (additions.length !== 2) errors.push('stepwgn:3: Honda 2011 HDD Smart Style matrix incomplete')
      for (const spec of additions) {
        const [drive, code, height, weight, economy, gearbox] = rows[spec.id] ?? []
        if (!drive || spec.grade !== `2011年8月 G・HDDナビ スマートスタイル エディション・${drive}・${gearbox}・8人乗り（2012年3月終了時、メーカーオプション非装着）` ||
            spec.code !== code || spec.length !== 4690 || spec.width !== 1695 || spec.height !== height ||
            spec.wheelbase !== 2855 || spec.turningRadius !== 5.3 || spec.seats !== 8 ||
            spec.weight !== weight || spec.drive !== drive ||
            spec.powertrain !== `R20A 1.997L ガソリン・${gearbox}` ||
            spec.fuelEconomy?.cycle !== 'JC08' || spec.fuelEconomy.kmPerL !== economy ||
            spec.source !== 'https://www.honda.co.jp/auto-archive/stepwgn/normal/2012/webcatalog/spec/pdf/stepwgn_spec0401.pdf#page=1' ||
            spec.releaseSource !== 'https://global.honda/jp/news/2011/4110801-stepwgn.html' ||
            spec.sourceTableColumn !== `G・HDDナビ スマートスタイル エディション / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 8 / 15-inch / ${weight}kg / JC08 ${economy.toFixed(1)}`)
          errors.push(`stepwgn:3:${spec.id}: Honda RK 2011 HDD archive differs`)
        const measured = row => [row.code, row.length, row.width, row.height, row.weight, row.drive,
          row.powertrain, row.fuelEconomy?.kmPerL].join('|')
        if (candidates.some(other => other.id !== spec.id && measured(other) === measured(spec)))
          errors.push(`stepwgn:3:${spec.id}: duplicate measured configuration`)
      }
    }
    if (selection.car.slug === 'forester' && selection.index === 3) {
      const measured = spec => [spec.code, spec.length, spec.width, spec.height, spec.weight,
        spec.drive, spec.powertrain].join('|')
      for (const row of candidates.filter(spec => /^subaru-phase(?:38|41)-forester-sj-/.test(spec.id))) {
        if (candidates.some(other => other.id !== row.id && measured(other) === measured(row)))
          errors.push(`forester:3:${row.id}: duplicated measured grade configuration`)
      }
      const rows = {
        '10094333': ['X-BREAK', 'DBA-SJ5', 1735, 1480, 'FB20 1.995L ガソリン・CVT', 15.2],
        '10094337': ['tS', 'DBA-SJG', 1700, 1620, 'FA20 1.998L ガソリンターボ・CVT', undefined],
      }
      const additions = candidates.filter(spec => spec.id?.startsWith('subaru-phase41-forester-sj-'))
      if (additions.length !== 2) errors.push('forester:3: Subaru individual grade matrix is incomplete')
      for (const spec of additions) {
        const catalogId = spec.id.replace('subaru-phase41-forester-sj-', '')
        const [trim, code, height, weight, powertrain, economy] = rows[catalogId] ?? []
        if (!trim || spec.grade !== `2014年11月 ${trim}・2.0L${economy ? '自然吸気' : 'ターボ'}・CVT・4WD・5人乗り` ||
            spec.code !== code || spec.length !== 4595 || spec.width !== 1795 ||
            spec.height !== height || spec.wheelbase !== 2640 || spec.turningRadius !== 5.3 ||
            spec.seats !== 5 || spec.weight !== weight || spec.drive !== '4WD' ||
            spec.powertrain !== powertrain || spec.source !== `https://ucar.subaru.jp/php/catalog/grade.php?cat_id=${catalogId}` ||
            (economy ? (spec.fuelEconomy?.cycle !== 'JC08' || spec.fuelEconomy.kmPerL !== economy) :
              (spec.fuelEconomy !== undefined || !spec.sourceCondition?.includes('燃費欄は10・15/JC08とも「-」'))))
          errors.push(`forester:3:${spec.id}: Subaru U-Car individual grade differs`)
      }
    }
    if (selection.car.slug === 'roox' && selection.index === 0) {
      const measured = spec => [spec.grade.match(/^\d{4}年\d+月/)?.[0], spec.code, spec.length,
        spec.width, spec.height, spec.weight, spec.drive, spec.turningRadius,
        spec.fuelEconomy?.cycle, spec.fuelEconomy?.kmPerL].join('|')
      for (const row of candidates.filter(spec => /^nissan-(?:202002-roox-phase37|202306-roox-phase38)-/.test(spec.id))) {
        if (candidates.some(other => other.id !== row.id && measured(other) === measured(row)))
          errors.push(`roox:0:${row.id}: duplicated measured grade configuration`)
      }
    }
    if (selection.car.slug === 'cx-5' && selection.index === 0) {
      const source = 'https://www.mazda.co.jp/globalassets/assets/cars/cx-5/common/pdf/cx-5_specification_202210.pdf'
      const rows = {
        '20s-proactive-ff-19': ['20S Proactive', 'FF', '6BA-KFEP', '6EC-AT', 19, 1550, 14.6, 1],
        '20s-proactive-4wd-19': ['20S Proactive', '4WD', '6BA-KFEP', '6EC-AT', 19, 1610, 14.0, 1],
        'xd-smart-ff-mt-17': ['XD Smart Edition', 'FF', '3DA-KF2P', '6MT', 17, 1620, 19.5, 2],
        'xd-smart-4wd-mt-17': ['XD Smart Edition', '4WD', '3DA-KF2P', '6MT', 17, 1680, 18.7, 2],
        'xd-proactive-ff-at-19': ['XD Proactive', 'FF', '3DA-KF2P', '6EC-AT', 19, 1650, 17.4, 2],
        'xd-proactive-4wd-at-19': ['XD Proactive', '4WD', '3DA-KF2P', '6EC-AT', 19, 1710, 16.6, 2],
        'xd-proactive-ff-mt-19': ['XD Proactive', 'FF', '3DA-KF2P', '6MT', 19, 1640, 19.5, 2],
        'xd-proactive-4wd-mt-19': ['XD Proactive', '4WD', '3DA-KF2P', '6MT', 19, 1700, 18.7, 2],
      }
      const additions = candidates.filter(spec => spec.id?.startsWith('mazda-202305-cx5-phase41-'))
      if (additions.length !== Object.keys(rows).length) errors.push('cx-5:0: Mazda May 2023 matrix is incomplete')
      for (const spec of additions) {
        const key = spec.id.replace('mazda-202305-cx5-phase41-', '')
        const [trim, drive, code, gearbox, tire, weight, economy, page] = rows[key] ?? []
        if (!trim || spec.grade !== `2023年5月 ${trim}・${drive}・${gearbox}・${tire}インチタイヤ装着車・5人乗り（同月時点の仕様）` ||
            spec.code !== code || spec.length !== 4575 || spec.width !== 1845 ||
            spec.height !== 1690 || spec.wheelbase !== 2700 || spec.turningRadius !== 5.5 ||
            spec.seats !== 5 || spec.weight !== weight || spec.drive !== drive ||
            spec.fuelEconomy?.cycle !== 'WLTC' || spec.fuelEconomy.kmPerL !== economy ||
            spec.source !== `${source}#page=${page}` ||
            spec.sourceTableColumn !== `${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 5 / ${gearbox} / ${tire}インチ / ${weight}kg / WLTC ${economy.toFixed(1)}` ||
            !spec.powertrain?.includes(gearbox)) errors.push(`cx-5:0:${spec.id}: Mazda official tire and gearbox column differs`)
        const measured = row => [row.grade.match(/^\d{4}年\d+月/)?.[0], row.code, row.length, row.width, row.height, row.weight, row.drive,
          row.fuelEconomy?.cycle, row.fuelEconomy?.kmPerL].join('|')
        if (candidates.some(other => other.id !== spec.id && measured(other) === measured(spec)))
          errors.push(`cx-5:0:${spec.id}: duplicated measured grade configuration`)
      }
    }
    if (selection.car.slug === 'rav4' && selection.index === 3) {
      const rows = {
        '10018985': ['X', 'CBA-ZCA25W', 3760, 1735, 1670, 2280, 4, 1160, 'FF', 14.4, 5.0],
        '10018982': ['X', 'CBA-ZCA26W', 4155, 1735, 1680, 2490, 5, 1220, 'FF', 14.4, 5.3],
        '10018976': ['X', 'CBA-ACA20W', 3760, 1735, 1680, 2280, 4, 1300, '4WD', 13.2, 5.0],
        '10018964': ['X', 'CBA-ACA21W', 4155, 1735, 1690, 2490, 5, 1350, '4WD', 13.2, 5.3],
        '10018981': ['ワイドスポーツ', 'CBA-ACA20W', 3760, 1785, 1685, 2280, 4, 1320, '4WD', 13.2, 5.0],
        '10018971': ['ワイドスポーツ', 'CBA-ACA21W', 4155, 1785, 1705, 2490, 5, 1370, '4WD', 13.2, 5.3],
      }
      const additions = candidates.filter(spec => spec.id?.startsWith('toyota-200404-rav4l-phase42-'))
      if (additions.length !== 6) errors.push('rav4:3: Toyota April 2004 matrix incomplete')
      for (const spec of additions) {
        const catalogId = spec.id.replace('toyota-200404-rav4l-phase42-', '')
        const [trim, code, length, width, height, wheelbase, seats, weight, drive, economy, radius] = rows[catalogId] ?? []
        if (!trim || spec.grade !== `2004年4月 RAV4 L ${trim}・${seats === 4 ? '3' : '5'}ドア・${seats}人乗り・Super ECT 4AT・${drive}` ||
            spec.code !== code || spec.length !== length || spec.width !== width || spec.height !== height ||
            spec.wheelbase !== wheelbase || spec.turningRadius !== radius || spec.seats !== seats ||
            spec.weight !== weight || spec.drive !== drive || spec.fuelEconomy?.cycle !== '10・15' ||
            spec.fuelEconomy.kmPerL !== economy ||
            spec.source !== `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4L/200404/${catalogId}/`)
          errors.push(`rav4:3:${spec.id}: Toyota individual catalog differs`)
        const measured = row => [row.code, row.length, row.width, row.height, row.weight, row.seats, row.drive,
          row.fuelEconomy?.cycle, row.fuelEconomy?.kmPerL].join('|')
        if (candidates.some(other => other.id !== spec.id && measured(other) === measured(spec)))
          errors.push(`rav4:3:${spec.id}: duplicated measured grade configuration`)
      }
    }
    if (selection.car.slug === 'cr-v' && selection.index === 1) {
      const rows = {
        'honda-200510-crv-il-d-ff-sunroof-phase70': ['FF', 'CBA-RD6', 1470, 12.0],
        'honda-200510-crv-il-d-4wd-sunroof-phase70': ['4WD', 'CBA-RD7', 1540, 11.0],
      }
      const additions = candidates.filter(spec => spec.id?.endsWith('-phase70') && spec.id?.includes('crv-'))
      if (additions.length !== 2) errors.push('cr-v:1: Honda 2005 sunroof matrix incomplete')
      for (const spec of additions) {
        const [drive, code, weight, economy] = rows[spec.id] ?? []
        if (!drive || spec.grade !== `2005年10月 iL-D・${drive}・5AT・5人乗り（電動サンルーフ装着・背面スペアタイヤなし）` ||
            spec.code !== code || spec.length !== 4420 || spec.width !== 1785 || spec.height !== 1710 ||
            spec.wheelbase !== 2620 || spec.turningRadius !== 5.5 || spec.seats !== 5 ||
            spec.weight !== weight || spec.drive !== drive || spec.powertrain !== 'K24A 2.354L ガソリン・5AT' ||
            spec.fuelEconomy?.cycle !== '10・15' || spec.fuelEconomy.kmPerL !== economy ||
            spec.source !== 'https://www.honda.co.jp/auto-archive/cr-v/2006/grade-data/' ||
            spec.releaseSource !== 'https://global.honda/jp/news/2005/4051028-cr-v.html' ||
            spec.sourceCondition !== '2005年10月 iL-D電動サンルーフ装着、背面スペアタイヤ非装着。装着車重量と室内高の別欄を採用。' ||
            spec.sourceColumn !== `iL-D / ${drive} / ${code} / 5 / sunroof ${weight}kg / no rear spare / cabin 1210mm`)
          errors.push(`cr-v:1:${spec.id}: Honda 2005 sunroof catalog differs`)
        const same = candidates.filter(other => other.id !== spec.id && other.code === spec.code && other.weight === spec.weight && other.length === spec.length && other.drive === spec.drive)
        if (same.length) errors.push(`cr-v:1:${spec.id}: duplicate measured configuration`)
      }
    }
    if (selection.car.slug === 'cr-v' && selection.index === 3) {
      const rows = {
        'honda-201210-crv-20g-leather-ff-phase69': ['20G', 'FF', 'DBA-RM1', '2.0L', 'CVT', 'R20A 1.997L ガソリン・CVT', 14.4],
        'honda-201210-crv-24g-leather-4wd-phase69': ['24G', '4WD', 'DBA-RM4', '2.4L', '5AT', 'K24A 2.354L ガソリン・5AT＋パドルシフト', 11.6],
      }
      const additions = candidates.filter(spec => spec.id?.endsWith('-phase69') && spec.id?.includes('crv-'))
      if (additions.length !== 2) errors.push('cr-v:3: Honda 2012 leather-package matrix incomplete')
      for (const spec of additions) {
        const [trim, drive, code, size, gearbox, powertrain, economy] = rows[spec.id] ?? []
        if (!trim || spec.grade !== `2012年10月 ${trim}・レザーパッケージ・${size}・${drive}・${gearbox}・5人乗り（2012年改良型）` ||
            spec.code !== code || spec.length !== 4535 || spec.width !== 1820 || spec.height !== 1685 ||
            spec.wheelbase !== 2620 || spec.turningRadius !== 5.5 || spec.seats !== 5 ||
            spec.weight !== undefined || spec.drive !== drive || spec.powertrain !== powertrain ||
            spec.fuelEconomy?.cycle !== 'JC08' || spec.fuelEconomy.kmPerL !== economy ||
            spec.source !== 'https://www.honda.co.jp/auto-archive/cr-v/2016/webcatalog/driving/pdf/cr_v_spec.pdf#page=1' ||
            spec.releaseSource !== 'https://global.honda/jp/news/2012/4121011-cr-v.html' ||
            spec.sourceTableColumn !== `${trim}・レザーパッケージ / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 5 / JC08 ${economy.toFixed(1)} / weight omitted`)
          errors.push(`cr-v:3:${spec.id}: Honda 2012 leather catalog differs`)
      }
    }
    if (selection.car.slug === 'freed' && selection.index === 1) {
      const rows = {
        'honda-202206-freed-crosstar-gas-4wd-six-phase68': ['CROSSTAR', '4WD', '5BA-GB6', 1735, 15.6, 'L15B 1.496L ガソリン・CVT'],
        'honda-202206-freed-hybrid-crosstar-ff-six-phase68': ['HYBRID CROSSTAR', 'FF', '6AA-GB7', 1710, 20.9, 'LEB 1.496L ガソリン＋H1モーター・i-DCD パラレル式・7速DCT'],
      }
      const additions = candidates.filter(spec => spec.id?.endsWith('-phase68') && spec.id?.includes('freed-'))
      if (additions.length !== 2) errors.push('freed:1: Honda 2022 CROSSTAR completion incomplete')
      for (const spec of additions) {
        const [trim, drive, code, height, economy, powertrain] = rows[spec.id] ?? []
        if (!trim || spec.grade !== `2022年6月 ${trim}・${trim === 'CROSSTAR' ? 'ガソリン・' : ''}${drive}・6人乗り（2024年5月終売時掲載諸元）` ||
            spec.code !== code || spec.length !== 4265 || spec.width !== 1695 || spec.height !== height ||
            spec.wheelbase !== 2740 || spec.turningRadius !== 5.2 || spec.seats !== 6 ||
            spec.weight !== undefined || spec.drive !== drive || spec.powertrain !== powertrain ||
            spec.fuelEconomy?.cycle !== 'WLTC' || spec.fuelEconomy.kmPerL !== economy ||
            spec.source !== 'https://www.honda.co.jp/auto-archive/freed/2024/common/pdf/freed_spec_list.pdf#page=1' ||
            spec.gradeSource !== 'https://www.honda.co.jp/auto-archive/freed/2024/webcatalog/type/compare/' ||
            spec.releaseSource !== 'https://global.honda/jp/news/2022/4220623-freed.html' ||
            spec.sourceTableColumn !== `${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 6 / 2024-05 archive / WLTC ${economy.toFixed(1)}`)
          errors.push(`freed:1:${spec.id}: Honda 2022 CROSSTAR catalog differs`)
        if (candidates.some(other => other.id !== spec.id && other.grade === spec.grade))
          errors.push(`freed:1:${spec.id}: duplicate grade and drive`)
      }
    }
    if (selection.car.slug === 'n-box' && selection.index === 0) {
      const rows = {
        'honda-201502-nbox-turbo-l-ff-slide-phase71': ['N-BOX G・ターボLパッケージ', 'FF', 'DBA-JF1', 1780, 970, 23.8, 4.5],
        'honda-201502-nbox-turbo-l-4wd-slide-phase71': ['N-BOX G・ターボLパッケージ', '4WD', 'DBA-JF2', 1800, 1020, 21.4, 4.7],
        'honda-201502-custom-turbo-l-ff-slide-phase71': ['N-BOX Custom G・ターボLパッケージ', 'FF', 'DBA-JF1', 1780, 1000, 22.0, 4.7],
        'honda-201502-custom-turbo-l-4wd-slide-phase71': ['N-BOX Custom G・ターボLパッケージ', '4WD', 'DBA-JF2', 1800, 1050, 20.8, 4.7],
      }
      const additions = candidates.filter(spec => spec.id?.endsWith('-phase71') && spec.id?.startsWith('honda-201502-'))
      if (additions.length !== 4) errors.push('n-box:0: Honda 2015 sliding-rear-seat matrix incomplete')
      for (const spec of additions) {
        const [trim, drive, code, height, weight, economy, radius] = rows[spec.id] ?? []
        if (!trim || spec.grade !== `2015年2月 ${trim}・${drive}・CVT・4人乗り（スライドリアシート装着）` ||
            spec.code !== code || spec.length !== 3395 || spec.width !== 1475 || spec.height !== height ||
            spec.wheelbase !== 2520 || spec.turningRadius !== radius || spec.seats !== 4 ||
            spec.weight !== weight || spec.drive !== drive ||
            spec.powertrain !== 'S07A 0.658L ガソリンターボ・CVT＋パドルシフト' ||
            spec.fuelEconomy?.cycle !== 'JC08' || spec.fuelEconomy.kmPerL !== economy ||
            spec.source !== 'https://www.honda.co.jp/auto-archive/nbox/2015-10/webcatalog/performance/spec/pdf/spec_nbox.pdf#page=1' ||
            spec.releaseSource !== 'https://global.honda/jp/news/2015/4150205-n-box.html' ||
            spec.sourceTableColumn !== `${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / slide seat ${weight}kg / JC08 ${economy.toFixed(1)}`)
          errors.push(`n-box:0:${spec.id}: Honda 2015 slide-seat option differs`)
        const measured = row => [row.code, row.length, row.width, row.height, row.weight, row.drive, row.fuelEconomy?.kmPerL].join('|')
        if (candidates.some(other => other.id !== spec.id && measured(other) === measured(spec)))
          errors.push(`n-box:0:${spec.id}: duplicated measured configuration`)
      }
    }
    if (selection.car.slug === 'n-box' && selection.index === 0) {
      const rows = {
        'honda-201502-nbox-gl-ff-slide-phase72': ['N-BOX G・Lパッケージ', 'FF', 'DBA-JF1', 1780, 960, 25.6, 4.5],
        'honda-201502-nbox-gl-4wd-slide-phase72': ['N-BOX G・Lパッケージ', '4WD', 'DBA-JF2', 1800, 1010, 23.6, 4.7],
        'honda-201502-custom-gl-ff-slide-phase72': ['N-BOX Custom G・Lパッケージ', 'FF', 'DBA-JF1', 1780, 970, 25.6, 4.5],
        'honda-201502-custom-gl-4wd-slide-phase72': ['N-BOX Custom G・Lパッケージ', '4WD', 'DBA-JF2', 1800, 1020, 23.6, 4.7],
      }
      const additions = candidates.filter(spec => spec.id?.endsWith('-phase72') && spec.id?.startsWith('honda-201502-'))
      if (additions.length !== 4) errors.push('n-box:0: Honda 2015 naturally aspirated sliding-rear-seat matrix incomplete')
      for (const spec of additions) {
        const [trim, drive, code, height, weight, economy, radius] = rows[spec.id] ?? []
        if (!trim || spec.grade !== `2015年2月 ${trim}・自然吸気・${drive}・CVT・4人乗り（スライドリアシート装着）` ||
            spec.code !== code || spec.length !== 3395 || spec.width !== 1475 || spec.height !== height ||
            spec.wheelbase !== 2520 || spec.turningRadius !== radius || spec.seats !== 4 ||
            spec.weight !== weight || spec.drive !== drive ||
            spec.powertrain !== 'S07A 0.658L 自然吸気ガソリン・CVT' ||
            spec.fuelEconomy?.cycle !== 'JC08' || spec.fuelEconomy.kmPerL !== economy ||
            spec.source !== 'https://www.honda.co.jp/auto-archive/nbox/2015-10/webcatalog/performance/spec/pdf/spec_nbox.pdf#page=1' ||
            spec.releaseSource !== 'https://global.honda/jp/news/2015/4150205-n-box.html' ||
            spec.sourceTableColumn !== `${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / slide seat ${weight}kg / JC08 ${economy.toFixed(1)}`)
          errors.push(`n-box:0:${spec.id}: Honda 2015 naturally aspirated option differs`)
        const measured = row => [row.code, row.grade?.replace(/^.*?N-BOX/, 'N-BOX').replace(/・自然吸気.*$/, ''), row.length, row.width, row.height, row.weight, row.drive, row.fuelEconomy?.kmPerL].join('|')
        if (candidates.some(other => other.id !== spec.id && measured(other) === measured(spec)))
          errors.push(`n-box:0:${spec.id}: duplicated measured configuration`)
      }
    }
    if (selection.car.slug === 'n-box' && selection.index === 0) {
      const rows = {
        'honda-201111-nbox-gl-nav-ff-phase73': ['N BOX G・Lパッケージ', 'FF', 'DBA-JF1', 1780, 940, 22.2, 4.5, 'ナビ装着用スペシャルパッケージ装着'],
        'honda-201111-nbox-gl-nav-4wd-phase73': ['N BOX G・Lパッケージ', '4WD', 'DBA-JF2', 1800, 1000, 20.8, 4.7, 'ナビ装着用スペシャルパッケージ装着'],
        'honda-201111-custom-gl-ff-phase73': ['N BOX Custom G・Lパッケージ', 'FF', 'DBA-JF1', 1780, 960, 22.0, 4.5, '主要諸元の標準値'],
        'honda-201111-custom-gl-4wd-phase73': ['N BOX Custom G・Lパッケージ', '4WD', 'DBA-JF2', 1800, 1010, 20.6, 4.7, '主要諸元の標準値'],
      }
      const additions = candidates.filter(spec => spec.id?.endsWith('-phase73') && spec.id?.startsWith('honda-201111-'))
      if (additions.length !== 4) errors.push('n-box:0: Honda 2011 navigation/Custom matrix incomplete')
      for (const spec of additions) {
        const [trim, drive, code, height, weight, economy, radius, condition] = rows[spec.id] ?? []
        if (!trim || spec.grade !== `2011年11月 ${trim}・${drive}・CVT・4人乗り（2012年11月終売時・${condition}）` ||
            spec.code !== code || spec.length !== 3395 || spec.width !== 1475 || spec.height !== height ||
            spec.wheelbase !== 2520 || spec.turningRadius !== radius || spec.seats !== 4 ||
            spec.weight !== weight || spec.drive !== drive ||
            spec.powertrain !== 'S07A 0.658L 自然吸気ガソリン・CVT' ||
            spec.fuelEconomy?.cycle !== 'JC08' || spec.fuelEconomy.kmPerL !== economy ||
            spec.source !== 'https://www.honda.co.jp/auto-archive/nbox/2012/webcatalog/spec/pdf/PDF_Nbox_spec.pdf#page=1' ||
            spec.releaseSource !== 'https://global.honda/jp/news/2011/4111130-nbox.html' ||
            spec.sourceTableColumn !== `${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / ${condition} / ${height}mm / ${weight}kg / JC08 ${economy.toFixed(1)}`)
          errors.push(`n-box:0:${spec.id}: Honda 2011 archive differs`)
        const measured = row => [row.code, row.length, row.width, row.height, row.weight, row.drive,
          row.fuelEconomy?.cycle, row.fuelEconomy?.kmPerL].join('|')
        if (candidates.some(other => other.id !== spec.id && measured(other) === measured(spec)))
          errors.push(`n-box:0:${spec.id}: duplicate measured configuration`)
      }
    }
    if (selection.car.slug === 'n-box' && selection.index === 0) {
      const rows = {
        'honda-201111-custom-g-ff-phase74': ['N BOX Custom G', 'FF', 'DBA-JF1', 1780, 950, 22.0, false],
        'honda-201111-custom-g-4wd-phase74': ['N BOX Custom G', '4WD', 'DBA-JF2', 1800, 1000, 20.6, false],
        'honda-201111-custom-turbo-ff-phase74': ['N BOX Custom G・ターボパッケージ', 'FF', 'DBA-JF1', 1780, 980, 18.8, true],
        'honda-201111-custom-turbo-4wd-phase74': ['N BOX Custom G・ターボパッケージ', '4WD', 'DBA-JF2', 1800, 1030, 18.2, true],
      }
      const additions = candidates.filter(spec => spec.id?.endsWith('-phase74') && spec.id?.startsWith('honda-201111-'))
      if (additions.length !== 4) errors.push('n-box:0: Honda 2011 Custom powertrain matrix incomplete')
      for (const spec of additions) {
        const [trim, drive, code, height, weight, economy, turbo] = rows[spec.id] ?? []
        if (!trim || spec.grade !== `2011年11月 ${trim}・${drive}・CVT・4人乗り（2012年11月終売時主要諸元）` ||
            spec.code !== code || spec.length !== 3395 || spec.width !== 1475 || spec.height !== height ||
            spec.wheelbase !== 2520 || spec.seats !== 4 || spec.turningRadius !== undefined ||
            spec.weight !== weight || spec.drive !== drive ||
            spec.powertrain !== (turbo ? 'S07A 0.658L ガソリンターボ・CVT＋パドルシフト' : 'S07A 0.658L 自然吸気ガソリン・CVT') ||
            spec.fuelEconomy?.cycle !== 'JC08' || spec.fuelEconomy.kmPerL !== economy ||
            spec.source !== 'https://www.honda.co.jp/auto-archive/nbox/2012/webcatalog/spec/pdf/PDF_Nbox_spec.pdf#page=1' ||
            spec.releaseSource !== 'https://global.honda/jp/news/2011/4111130-nbox.html' ||
            spec.sourceTableColumn !== `${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / ${height}mm / ${weight}kg / JC08 ${economy.toFixed(1)}`)
          errors.push(`n-box:0:${spec.id}: Honda 2011 Custom catalog differs`)
        const measured = row => [row.code, row.length, row.width, row.height, row.weight, row.drive,
          row.powertrain, row.fuelEconomy?.kmPerL].join('|')
        if (candidates.some(other => other.id !== spec.id && measured(other) === measured(spec)))
          errors.push(`n-box:0:${spec.id}: duplicate measured configuration`)
      }
    }
    if (selection.car.slug === 'n-box' && selection.index === 0) {
      const rows = {
        'honda-201312-nbox-turbo-l-ff-phase75': ['N-BOX G・ターボLパッケージ', 'FF', 'DBA-JF1', 1780, 970, 23.4, 4.5],
        'honda-201312-nbox-turbo-l-4wd-phase75': ['N-BOX G・ターボLパッケージ', '4WD', 'DBA-JF2', 1800, 1010, 21.2, 4.7],
        'honda-201312-custom-turbo-a-ff-phase75': ['N-BOX Custom G・ターボAパッケージ', 'FF', 'DBA-JF1', 1780, 980, 21.6, 4.7],
        'honda-201312-custom-turbo-a-4wd-phase75': ['N-BOX Custom G・ターボAパッケージ', '4WD', 'DBA-JF2', 1800, 1030, 20.6, 4.7],
      }
      const additions = candidates.filter(spec => spec.id?.endsWith('-phase75') && spec.id?.startsWith('honda-201312-'))
      if (additions.length !== 4) errors.push('n-box:0: Honda 2013 turbo style matrix incomplete')
      for (const spec of additions) {
        const [trim, drive, code, height, weight, economy, radius] = rows[spec.id] ?? []
        if (!trim || spec.grade !== `2013年12月 ${trim}・${drive}・CVT・4人乗り（2015年1月終売時標準仕様）` ||
            spec.code !== code || spec.length !== 3395 || spec.width !== 1475 || spec.height !== height ||
            spec.wheelbase !== 2520 || spec.turningRadius !== radius || spec.seats !== 4 ||
            spec.weight !== weight || spec.drive !== drive ||
            spec.powertrain !== 'S07A 0.658L ガソリンターボ・CVT＋パドルシフト' ||
            spec.fuelEconomy?.cycle !== 'JC08' || spec.fuelEconomy.kmPerL !== economy ||
            spec.source !== 'https://www.honda.co.jp/auto-archive/nbox/2015/webcatalog/performance/spec/pdf/spec_nbox.pdf#page=1' ||
            spec.releaseSource !== 'https://global.honda/jp/news/2013/4131225-n-box.html' ||
            spec.sourceTableColumn !== `${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / ${weight}kg / JC08 ${economy.toFixed(1)}`)
          errors.push(`n-box:0:${spec.id}: Honda 2013 archive differs`)
        const measured = row => [row.code, row.length, row.width, row.height, row.weight, row.drive,
          row.powertrain, row.fuelEconomy?.kmPerL].join('|')
        if (candidates.some(other => other.id !== spec.id && measured(other) === measured(spec)))
          errors.push(`n-box:0:${spec.id}: duplicate measured configuration`)
      }
    }
    if (selection.car.slug === 'n-box' && selection.index === 0) {
      const rows = {
        'honda-201312-nbox-g-ff-phase76': ['N-BOX G', 'FF', 'DBA-JF1', 1780, 950, 25.2, 4.5],
        'honda-201312-nbox-g-4wd-phase76': ['N-BOX G', '4WD', 'DBA-JF2', 1800, 990, 23.2, 4.7],
        'honda-201312-custom-g-ff-phase76': ['N-BOX Custom G', 'FF', 'DBA-JF1', 1780, 960, 25.2, 4.5],
        'honda-201312-custom-g-4wd-phase76': ['N-BOX Custom G', '4WD', 'DBA-JF2', 1800, 1010, 23.2, 4.7],
      }
      const additions = candidates.filter(spec => spec.id?.endsWith('-phase76') && spec.id?.startsWith('honda-201312-'))
      if (additions.length !== 4) errors.push('n-box:0: Honda 2013 naturally aspirated G matrix incomplete')
      for (const spec of additions) {
        const [trim, drive, code, height, weight, economy, radius] = rows[spec.id] ?? []
        if (!trim || spec.grade !== `2013年12月 ${trim}・自然吸気・${drive}・CVT・4人乗り（2015年1月終売時標準仕様）` ||
            spec.code !== code || spec.length !== 3395 || spec.width !== 1475 || spec.height !== height ||
            spec.wheelbase !== 2520 || spec.turningRadius !== radius || spec.seats !== 4 ||
            spec.weight !== weight || spec.drive !== drive ||
            spec.powertrain !== 'S07A 0.658L 自然吸気ガソリン・CVT' ||
            spec.fuelEconomy?.cycle !== 'JC08' || spec.fuelEconomy.kmPerL !== economy ||
            spec.source !== 'https://www.honda.co.jp/auto-archive/nbox/2015/webcatalog/performance/spec/pdf/spec_nbox.pdf#page=1' ||
            spec.releaseSource !== 'https://global.honda/jp/news/2013/4131225-n-box.html' ||
            spec.sourceTableColumn !== `${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / ${weight}kg / JC08 ${economy.toFixed(1)}`)
          errors.push(`n-box:0:${spec.id}: Honda 2013 naturally aspirated catalog differs`)
        const measured = row => [row.code, row.length, row.width, row.height, row.weight, row.drive,
          row.powertrain, row.fuelEconomy?.kmPerL].join('|')
        if (candidates.some(other => other.id !== spec.id && measured(other) === measured(spec)))
          errors.push(`n-box:0:${spec.id}: duplicate measured configuration`)
      }
    }
    if (selection.car.slug === 'n-box' && selection.index === 1) {
      const rows = {
        'honda-201708-custom-gl-sensing-ff-phase77': ['FF', 'DBA-JF3', 1790, 900, 27.0, 4.5],
        'honda-201708-custom-gl-sensing-4wd-phase77': ['4WD', 'DBA-JF4', 1815, 970, 25.4, 4.7],
      }
      const additions = candidates.filter(spec => /^honda-201708-custom-gl-sensing-(?:ff|4wd)-phase77$/.test(spec.id))
      if (additions.length !== 2) errors.push('n-box:1: Honda 2017 Custom G L SENSING matrix incomplete')
      for (const spec of additions) {
        const [drive, code, height, weight, economy, radius] = rows[spec.id] ?? []
        if (!drive || spec.grade !== `2017年8月 N-BOX Custom G・L Honda SENSING・${drive}・CVT・4人乗り（装着車標準諸元・ベンチシート）` ||
            spec.code !== code || spec.length !== 3395 || spec.width !== 1475 || spec.height !== height ||
            spec.wheelbase !== 2520 || spec.turningRadius !== radius || spec.seats !== 4 ||
            spec.weight !== weight || spec.drive !== drive ||
            spec.powertrain !== 'S07B 0.658L 自然吸気ガソリン・CVT' ||
            spec.fuelEconomy?.cycle !== 'JC08' || spec.fuelEconomy.kmPerL !== economy ||
            spec.source !== 'https://www.honda.co.jp/factbook/auto/nbox/201708/P26.pdf#page=1' ||
            spec.releaseSource !== 'https://global.honda/jp/news/2017/4170831-n-box.html' ||
            spec.sourceTableColumn !== `N-BOX Custom G・L Honda SENSING / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / bench / ${weight}kg / JC08 ${economy.toFixed(1)}`)
          errors.push(`n-box:1:${spec.id}: Honda 2017 Custom G L catalog differs`)
        const measured = row => [row.code, row.length, row.width, row.height, row.weight, row.drive,
          row.powertrain, row.fuelEconomy?.kmPerL].join('|')
        if (candidates.some(other => other.id !== spec.id && measured(other) === measured(spec)))
          errors.push(`n-box:1:${spec.id}: duplicate measured configuration`)
      }
    }
    if (selection.car.slug === 'n-box' && selection.index === 2) {
      const additions = candidates.filter(spec => /^honda-202409-nbox-joy-(?:ff|4wd)-phase42$/.test(spec.id))
      if (additions.length !== 2) errors.push('n-box:2: Honda 2024 JOY matrix incomplete')
      for (const spec of additions) {
        const ff = spec.id.includes('-ff-'), drive = ff ? 'FF' : '4WD', weight = ff ? 920 : 980,
          economy = ff ? 21.3 : 19.3, code = ff ? '6BA-JF5' : '6BA-JF6'
        if (spec.grade !== `2024年9月 N-BOX JOY・${drive}・CVT・4人乗り（発売時標準仕様）` ||
            spec.code !== code || spec.length !== 3395 || spec.width !== 1475 ||
            spec.height !== (ff ? 1790 : 1815) || spec.wheelbase !== 2520 ||
            spec.turningRadius !== (ff ? 4.5 : 4.8) || spec.seats !== 4 || spec.weight !== weight ||
            spec.drive !== drive || spec.powertrain !== 'S07B 0.658L ガソリン・CVT' ||
            spec.fuelEconomy?.cycle !== 'WLTC' || spec.fuelEconomy.kmPerL !== economy ||
            spec.source !== 'https://www.honda.co.jp/factbook/auto/nbox/202409/4240926-n-box.pdf#page=12' ||
            spec.sourceTableColumn !== `N-BOX JOY / ${ff ? '2WD' : '4WD'} / ${code} / 4 / ${weight}kg / WLTC ${economy.toFixed(1)}`)
          errors.push(`n-box:2:${spec.id}: Honda launch matrix differs`)
        const measured = row => [row.code, row.length, row.width, row.height, row.weight, row.drive,
          row.fuelEconomy?.cycle, row.fuelEconomy?.kmPerL].join('|')
        if (candidates.some(other => other.id !== spec.id && measured(other) === measured(spec)))
          errors.push(`n-box:2:${spec.id}: duplicated measured grade configuration`)
      }
    }
    if (selection.car.slug === 'n-box' && selection.index === 2) {
      const additions = candidates.filter(spec => /^honda-202409-nbox-joy-turbo-(?:ff|4wd)-phase67$/.test(spec.id))
      if (additions.length !== 2) errors.push('n-box:2: Honda 2024 JOY turbo matrix incomplete')
      for (const spec of additions) {
        const ff = spec.id.includes('-ff-'), drive = ff ? 'FF' : '4WD',
          weight = ff ? 930 : 990, economy = ff ? 20.2 : 18.4,
          code = ff ? '6BA-JF5' : '6BA-JF6'
        if (spec.grade !== `2024年9月 N-BOX JOY ターボ・${drive}・CVT・4人乗り（発売時標準仕様）` ||
            spec.code !== code || spec.length !== 3395 || spec.width !== 1475 ||
            spec.height !== (ff ? 1790 : 1815) || spec.wheelbase !== 2520 ||
            spec.turningRadius !== (ff ? 4.7 : 4.8) || spec.seats !== 4 || spec.weight !== weight ||
            spec.drive !== drive || spec.powertrain !== 'S07B 0.658L ガソリンターボ・CVT＋パドルシフト' ||
            spec.fuelEconomy?.cycle !== 'WLTC' || spec.fuelEconomy.kmPerL !== economy ||
            spec.source !== 'https://www.honda.co.jp/factbook/auto/nbox/202409/4240926-n-box.pdf#page=12' ||
            spec.sourceTableColumn !== `N-BOX JOY ターボ / ${ff ? '2WD' : '4WD'} / ${code} / 4 / ${weight}kg / WLTC ${economy.toFixed(1)}`)
          errors.push(`n-box:2:${spec.id}: Honda turbo launch matrix differs`)
        const measured = row => [row.code, row.length, row.width, row.height, row.weight, row.drive,
          row.fuelEconomy?.cycle, row.fuelEconomy?.kmPerL].join('|')
        if (candidates.some(other => other.id !== spec.id && measured(other) === measured(spec)))
          errors.push(`n-box:2:${spec.id}: duplicated measured grade configuration`)
      }
    }
    if (selection.car.slug === 'delica-d5' && selection.index === 1) {
      const rows = { 'g-7': ['G', 7, 1940], 'm-8': ['M', 8, 1930] }
      const additions = candidates.filter(spec => spec.id?.startsWith('mitsubishi-201902-delica-d5-'))
      if (additions.length !== 2) errors.push('delica-d5:1: Mitsubishi 2019 distinct matrix incomplete')
      for (const spec of additions) {
        const [trim, seats, weight] = rows[spec.id.replace('mitsubishi-201902-delica-d5-', '')] ?? []
        if (!trim || spec.grade !== `2019年2月 ${trim} ディーゼル・8AT・4WD・${seats}人乗り（諸元表掲載重量）` ||
            spec.code !== '3DA-CV1W' || spec.length !== 4800 || spec.width !== 1795 ||
            spec.height !== 1875 || spec.wheelbase !== 2850 || spec.turningRadius !== 5.6 ||
            spec.seats !== seats || spec.weight !== weight || spec.drive !== '4WD' ||
            spec.fuelEconomy?.cycle !== 'WLTC' || spec.fuelEconomy.kmPerL !== 12.6 ||
            spec.source !== 'https://www.mitsubishi-motors.co.jp/lineup/delica_d5_standard/spec/pdf/delica_d5_spec_figure.pdf#page=1' ||
            spec.releaseSource !== 'https://www.mitsubishi-motors.com/jp/newsroom/newsrelease/2019/20190215_1.html' ||
            spec.sourceTableColumn !== `${trim} / 4WD / 3DA-CV1W / ${seats} / ${weight}kg` ||
            !spec.sourceCondition?.includes('電動サイドステップ非装着車は20kg減'))
          errors.push(`delica-d5:1:${spec.id}: Mitsubishi 2019 catalog column differs`)
        const measured = row => [row.code, row.length, row.width, row.height, row.weight,
          row.seats, row.drive, row.fuelEconomy?.cycle, row.fuelEconomy?.kmPerL].join('|')
        if (candidates.some(other => other.id !== spec.id && measured(other) === measured(spec)))
          errors.push(`delica-d5:1:${spec.id}: duplicated measured grade configuration`)
      }
    }
    if (selection.car.slug === 'legacy' && selection.index === 4) {
      // Manufacturer U-Car individual grade records, indexed by catalog ID.
      const rows = {
        '10073260': ['2011年11月', 'B4', '2.5i EyeSight B-SPORT', 'DBA-BM9', 4730, 1780, 1505, 2750, 1450, 14.0, '10・15', 'EJ25 2.457L'],
        '10088852': ['2014年4月', 'B4', '2.5i B-SPORT', 'DBA-BMM', 4745, 1780, 1505, 2750, 1470, 14.4, 'JC08', 'FB25 2.498L'],
        '10088857': ['2014年4月', 'B4', '2.5i B-SPORT EyeSight G Package', 'DBA-BMM', 4745, 1780, 1505, 2750, 1490, 14.4, 'JC08', 'FB25 2.498L'],
        '10088839': ['2014年4月', 'B4', '2.5i EyeSight S Package', 'DBA-BMM', 4745, 1780, 1505, 2750, 1500, 13.2, 'JC08', 'FB25 2.498L'],
        '10088846': ['2014年4月', 'B4', '2.0GT DIT EyeSight', 'DBA-BMG', 4745, 1780, 1505, 2750, 1560, 12.4, 'JC08', 'FA20 1.998L'],
        '10089772': ['2014年4月', 'B4', '2.0GT DIT spec.B EyeSight', 'DBA-BMG', 4745, 1780, 1505, 2750, 1550, 12.4, 'JC08', 'FA20 1.998L'],
        '10088858': ['2014年4月', 'Touring Wagon', '2.5i B-SPORT EyeSight G Package', 'DBA-BRM', 4790, 1780, 1535, 2750, 1530, 14.4, 'JC08', 'FB25 2.498L'],
        '10088841': ['2014年4月', 'Touring Wagon', '2.5i EyeSight S Package', 'DBA-BRM', 4790, 1780, 1535, 2750, 1540, 12.4, 'JC08', 'FB25 2.498L'],
        '10088836': ['2014年4月', 'Outback', '2.5i EyeSight S Package', 'DBA-BRM', 4790, 1820, 1605, 2745, 1560, 12.4, 'JC08', 'FB25 2.498L'],
        '10089766': ['2014年4月', 'Outback', '2.5i EyeSight EX Edition II', 'DBA-BRM', 4790, 1820, 1650, 2745, 1550, 13.6, 'JC08', 'FB25 2.498L'],
      }
      const additions = candidates.filter(spec => spec.id?.startsWith('subaru-phase43-legacy-'))
      if (additions.length !== 10) errors.push('legacy:4: Subaru individual grade matrix incomplete')
      for (const spec of additions) {
        const catalogId = spec.id.replace('subaru-phase43-legacy-', '')
        const [month, body, trim, code, length, width, height, wheelbase, weight, economy, cycle, engine] = rows[catalogId] ?? []
        if (!month || spec.grade !== `${month} ${body} ${trim}・CVT・4WD・5人乗り` ||
            spec.code !== code || spec.length !== length || spec.width !== width || spec.height !== height ||
            spec.wheelbase !== wheelbase || spec.turningRadius !== 5.5 || spec.seats !== 5 ||
            spec.weight !== weight || spec.drive !== '4WD' || spec.fuelEconomy?.cycle !== cycle ||
            spec.fuelEconomy.kmPerL !== economy || spec.powertrain !== `${engine} ガソリン${engine?.startsWith('FA20') ? 'ターボ' : ''}・CVT` ||
            spec.source !== `https://ucar.subaru.jp/php/catalog/grade.php?cat_id=${catalogId}`)
          errors.push(`legacy:4:${spec.id}: Subaru individual grade catalog differs`)
        const measured = row => [row.code, row.length, row.width, row.height, row.weight,
          row.seats, row.drive, row.fuelEconomy?.cycle, row.fuelEconomy?.kmPerL].join('|')
        if (candidates.some(other => other.id !== spec.id && measured(other) === measured(spec)))
          errors.push(`legacy:4:${spec.id}: duplicated measured grade configuration`)
      }
    }
    if (selection.car.slug === 'n-one' && selection.index === 0) {
      const rows = {
        'premium-ff': ['Premium', 'FF', 850, 27.0, false],
        'premium-4wd': ['Premium', '4WD', 900, 25.0, false],
        'premium-tourer-4wd': ['Premium Tourer', '4WD', 910, 21.8, true],
      }
      const additions = candidates.filter(spec => spec.id?.startsWith('honda-phase44-201211-none-'))
      if (additions.length !== 3) errors.push('n-one:0: 2012 Honda distinct grade matrix incomplete')
      for (const spec of additions) {
        const [name, drive, weight, economy, turbo] = rows[spec.id.replace('honda-phase44-201211-none-', '')] ?? []
        const code = drive === 'FF' ? 'DBA-JG1' : 'DBA-JG2'
        if (!name || spec.grade !== `2012年11月 ${name}・${drive}・CVT・4人乗り（標準仕様）` ||
            spec.code !== code || spec.length !== 3395 || spec.width !== 1475 ||
            spec.height !== (drive === 'FF' ? 1610 : 1630) || spec.wheelbase !== 2520 ||
            spec.turningRadius !== (drive === 'FF' ? 4.5 : 4.7) || spec.seats !== 4 ||
            spec.weight !== weight || spec.drive !== drive ||
            spec.powertrain !== `S07A 0.658L ガソリン${turbo ? 'ターボ' : ''}・CVT` ||
            spec.fuelEconomy?.cycle !== 'JC08' || spec.fuelEconomy.kmPerL !== economy ||
            spec.source !== 'https://www.honda.co.jp/factbook/auto/n-one/201211/20121101_N-ONE.pdf#page=20' ||
            spec.sourceTableColumn !== `${name} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / ${weight}kg / JC08 ${economy.toFixed(1)}`)
          errors.push(`n-one:0:${spec.id}: Honda 2012 grade matrix differs`)
        const measured = row => [row.code, row.length, row.width, row.height, row.weight,
          row.seats, row.drive, row.fuelEconomy?.cycle, row.fuelEconomy?.kmPerL].join('|')
        if (candidates.some(other => other.id !== spec.id && measured(other) === measured(spec)))
          errors.push(`n-one:0:${spec.id}: duplicated measured grade configuration`)
      }
      const corrected = candidates.find(spec => spec.id === 'honda-201211-none-premium-tourer-ff')
      if (corrected?.fuelEconomy?.kmPerL !== 23.2 ||
          corrected.source !== 'https://www.honda.co.jp/factbook/auto/n-one/201211/20121101_N-ONE.pdf#page=20')
        errors.push('n-one:0: Premium Tourer FF launch fuel/source correction reverted')
    }
    if (selection.car.slug === 'freed' && selection.index === 0) {
      const rows = {
        'flex-ff': ['FLEX', 'FF', 1270, 16.6],
        'flex-4wd': ['FLEX', '4WD', 1360, 13.2],
        'flexi-aero-ff': ['FLEXi Aero', 'FF', 1310, 16.6],
      }
      const additions = candidates.filter(spec => spec.id?.startsWith('honda-phase44-201011-freed-'))
      if (additions.length !== 3) errors.push('freed:0: 2010 Honda five-seat matrix incomplete')
      for (const spec of additions) {
        const [name, drive, weight, economy] = rows[spec.id.replace('honda-phase44-201011-freed-', '')] ?? []
        const gearbox = drive === 'FF' ? 'CVT' : '5AT'
        if (!name || spec.grade !== `2010年11月 ${name}・2列シート・5人乗り・${drive}・${gearbox}` ||
            spec.code !== (drive === 'FF' ? 'DBA-GB3' : 'DBA-GB4') ||
            spec.length !== 4215 || spec.width !== 1695 || spec.height !== (drive === 'FF' ? 1715 : 1745) ||
            spec.wheelbase !== 2740 || spec.turningRadius !== 5.2 || spec.seats !== 5 ||
            spec.weight !== weight || spec.drive !== drive ||
            spec.powertrain !== `L15A 1.496L ガソリン・${gearbox}` ||
            spec.fuelEconomy?.cycle !== 'JC08' || spec.fuelEconomy.kmPerL !== economy ||
            spec.source !== 'https://www.honda.co.jp/auto-archive/freed/2011/webcatalog/spec/pdf/freed-spec-list.pdf#page=1' ||
            spec.sourceTableColumn !== `${name} / ${drive === 'FF' ? '2WD' : '4WD'} / ${spec.code} / 5 / ${weight}kg / JC08 ${economy.toFixed(1)}` ||
            spec.releaseSource !== 'https://www.honda.co.jp/auto-archive/freed/2011/')
          errors.push(`freed:0:${spec.id}: Honda 2010 five-seat matrix differs`)
        const measured = row => [row.code, row.length, row.width, row.height, row.weight,
          row.seats, row.drive, row.fuelEconomy?.cycle, row.fuelEconomy?.kmPerL].join('|')
        if (candidates.some(other => other.id !== spec.id && measured(other) === measured(spec)))
          errors.push(`freed:0:${spec.id}: duplicated measured grade configuration`)
      }
    }
    const ids = new Set()
    if (selection.car.slug === 'forester' && selection.index === 2) {
      const additions = candidates.filter(row => /^subaru-phase-r-forester-sh-/.test(row.id))
      if (additions.length !== 10) errors.push('forester:2: SH individual catalog matrix incomplete')
      const physical = row => [row.code, row.length, row.width, row.height,
        row.weight, row.drive, row.powertrain].join('|')
      for (const row of additions) {
        if (candidates.some(other => other.id !== row.id && physical(other) === physical(row)))
          errors.push(`forester:2:${row.id}: duplicated measured powertrain configuration`)
      }
    }
    for (const spec of candidates) {
      verified++
      const label = `${selection.car.slug}:${selection.index}:${spec.id}`
      errors.push(...validateExactSpec(spec, selection.generation, label))
      if (!/^[a-z0-9-]+$/.test(spec.id ?? '') || ids.has(spec.id)) errors.push(`${label}: variant ID invalid or repeated`)
      ids.add(spec.id)
      // A second manufacturer URL does not make the same stated configuration
      // a second car. Transmission must be included in the grade when relevant.
      const fingerprint = `${selection.car.slug}|${spec.grade}|${spec.code}|${spec.drive}|${spec.seats}`
      if (fingerprints.has(fingerprint)) errors.push(`${label}: duplicated year-grade-code-drive-seat configuration`)
      fingerprints.add(fingerprint)
      const sourceKey = spec.sourceColumn || spec.sourceTableColumn || spec.sourceHistoryRow ?
        `${spec.source}#${spec.sourceColumn ?? spec.sourceTableColumn ?? spec.sourceHistoryRow}` : spec.source
      if (sourceUrls.has(sourceKey)) errors.push(`${label}: manufacturer grade source column reused`)
      sourceUrls.add(sourceKey)
      const other = selection === generations[0] ? generations[1] : generations[0]
      if (!compareSelection({ ...selection, specId: spec.id }, other)?.[0]?.spec) errors.push(`${label}: comparison unavailable`)
    }
  }
  console.log(JSON.stringify({ generationCount: generations.length, exactSpecs: verified, errors }, null, 2))
  if (errors.length) process.exitCode = 1
}
