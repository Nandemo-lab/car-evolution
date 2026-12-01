import { readdir } from 'node:fs/promises'
import { availableComparisonSpecs, compareSelection } from '../src/compare-selection.js'

const catalogCars = {
  alphard: ['ALPHARD', 'ALPHARD_G', 'ALPHARD_HYBRID', 'ALPHARD_PHEV'],
  harrier: ['HARRIER', 'HARRIER_HYBRID', 'HARRIER_PHEV'], prius: ['PRIUS', 'PRIUS_PHV'],
  rav4: ['RAV4', 'RAV4_PHV'], vellfire: ['VELLFIRE', 'VELLFIRE_HYBRID', 'VELLFIRE_PHEV'],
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
    if (url.protocol !== 'https:' || !/^(?:(?:[a-z0-9-]+\.)*(?:toyota\.jp|global\.toyota|honda\.co\.jp|nissan\.co\.jp|autech\.co\.jp|suzuki\.co\.jp|mazda\.co\.jp|subaru\.jp|daihatsu\.co\.jp|mitsubishi-motors\.co\.jp)|www-asia\.nissan-cdn\.net)$/.test(url.hostname)) report(`${key} must be an official HTTPS source`)
  }
  // Catalog pages identify one model and release month. A valid Toyota URL
  // for another sibling car must never certify this grade's measurements.
  if (spec.source) {
    const catalog = /^https:\/\/toyota\.jp\/ucar\/catalog\/brand-TOYOTA\/car-([A-Z0-9_]+)\/(\d{4})(\d{2})\/\d+\/?$/.exec(spec.source)
    const slug = label.split(':')[0]
    if (catalog) {
      const expected = catalogCars[slug] ?? [slug.replaceAll('-', '_').toUpperCase()]
      if (!expected.includes(catalog[1])) report('catalog vehicle differs from selected car')
      const month = (spec.grade ?? '').match(/^(\d{4})年(\d{1,2})月/)
      if (!month || +month[1] !== +catalog[2] || +month[2] !== +catalog[3]) report('catalog release month differs from stated grade')
    }
    if (spec.sourceColumn !== undefined) {
      if (spec.source === 'https://www.honda.co.jp/auto-archive/freed/2016/webcatalog/performance/pdf/freed-spec-list.pdf#page=1' && slug === 'freed') {
        if (spec.sourceColumn !== 'Hybrid / FF / DAA-GP3 / 6' ||
            !spec.grade.startsWith('2016年8月 Hybrid ') || spec.drive !== 'FF' ||
            spec.code !== 'DAA-GP3' || spec.seats !== 6 || spec.fuelEconomy?.cycle !== 'JC08') {
          report('Honda FREED first-generation IMA PDF column differs from type and drive')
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
      } else if (slug === 'n-one' && /^https:\/\/www\.honda\.co\.jp\/factbook\/auto\/n-one\/(?:201211\/20121101_N-ONE\.pdf#page=19|202011\/202011_N-ONE\.pdf#page=20)$/.test(spec.source)) {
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
      } else if (slug === 'vezel' && /^https:\/\/www\.honda\.co\.jp\/factbook\/auto\/VEZEL\/(?:201312\/P26|202104\/P29)\.pdf#page=1$/.test(spec.source)) {
        const month = spec.source.includes('/201312/') ? '2013年12月 ' : '2021年4月 '
        const allowed = month === '2013年12月 ' ? [
          'G / 4WD / DBA-RU2 / 5', 'HYBRID / FF / DAA-RU3 / 5', 'HYBRID / 4WD / DAA-RU4 / 5',
        ] :
          ['G / FF / 6BA-RV3 / 5', 'e:HEV X / 4WD / 6AA-RV6 / 5']
        const match = /^(.+?) \/ (FF|4WD) \/ ([A-Z0-9-]+) \/ (\d+)$/.exec(spec.sourceColumn)
        if (!allowed.includes(spec.sourceColumn) || !match || !spec.grade.startsWith(month + match[1] + ' ') ||
            spec.code !== match[3] || spec.drive !== match[2] || spec.seats !== +match[4]) {
          report('Honda VEZEL PDF grade table column differs from selected grade')
        }
      } else if (slug === 'forester' && spec.source === 'https://www.subaru.jp/forester/specification/docs/specifications.pdf#page=1') {
        if (spec.sourceColumn !== '2026.05 / X-BREAK S:HEV / AWD / 5AA-SLG / 5' ||
            !spec.grade.startsWith('2026年5月 X-BREAK S:HEV ') || spec.drive !== 'AWD' ||
            spec.code !== '5AA-SLG' || spec.seats !== 5 ||
            spec.codeSource !== 'https://ucar.subaru.jp/php/catalog/grade.php?baitai=iphone&cat_id=10163393') {
          report('Subaru FORESTER PDF grade table column differs from selected grade')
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
        const gasoline = spec.code === '5BA-NC28'
        const column = gasoline ? 'X / 4WD（オートコントロール4WD） / 5BA-NC28 / 8' : 'e-4ORCE X / 4WD / 6AA-SNC28 / 7'
        if (spec.sourceColumn !== column ||
            !spec.grade.startsWith(gasoline ? '2024年10月 X 2.0L ガソリン・4WD・8人乗り' : '2024年11月 e-4ORCE X ') ||
            spec.drive !== '4WD' || spec.seats !== (gasoline ? 8 : 7) ||
            (!gasoline && spec.releaseSource !== 'https://global.nissannews.com/ja-JP/releases/241101-01-j')) {
          report('Nissan SERENA C28 4WD grade or release differs')
        }
      } else if (slug === 'serena' && spec.source === 'https://history.nissan.co.jp/ARCHIVES/PDF/SERENA/C28/20221128/serena_specsheet.pdf#page=3') {
        const gas = spec.sourceColumn === 'ハイウェイスターV / 2WD / 5BA-FC28 / 8'
        const match = /^(e-POWER X|e-POWER LUXION|e-POWER ハイウェイスターV) \/ 2WD \/ (6AA-GC28|6AA-GFC28) \/ ([78])$/.exec(spec.sourceColumn)
        if (gas) {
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
      } else if (slug === 'cr-v' && spec.source === 'https://www.honda.co.jp/factbook/auto/CR-V/201808/P33.pdf#page=1') {
        const match = /^(HYBRID EX|EX) \/ (FF|4WD) \/ (6AA-RT[56]|DBA-RW[12]) \/ ([57])$/.exec(spec.sourceColumn)
        if (!match || !spec.grade.startsWith(match[1] === 'HYBRID EX' ? '2018年11月 ' : '2018年8月 ') ||
            !spec.grade.includes(match[1]) || spec.drive !== match[2] || spec.code !== match[3] || spec.seats !== +match[4]) {
          report('Honda CR-V PDF grade table column differs from selected grade')
        }
      } else if (slug === 'n-box' && spec.source === 'https://www.honda.co.jp/auto-archive/nbox/2015-10/webcatalog/performance/spec/pdf/spec_nbox.pdf#page=1') {
        if (spec.sourceColumn !== 'N-BOX ターボLパッケージ / 4WD / DBA-JF2 / 4' ||
            !spec.grade.startsWith('2015年10月 N-BOX ターボLパッケージ') ||
            spec.drive !== '4WD' || spec.code !== 'DBA-JF2' || spec.seats !== 4 ||
            spec.fuelEconomy?.cycle !== 'JC08') {
          report('Honda N-BOX first-generation turbo 4WD PDF column differs from selected configuration')
        }
      } else if (slug === 'n-box' && /^https:\/\/www\.honda\.co\.jp\/factbook\/auto\/nbox\/(?:201708\/P26\.pdf#page=1|202310\/4231005-n-box\.pdf#page=37)$/.test(spec.source)) {
        const match = /^(G・Lターボ Honda SENSING|N-BOX Custom G・Lターボ Honda SENSING|N-BOX|N-BOX CUSTOM ターボ) \/ (FF|4WD) \/ (DBA-JF[34]|6BA-JF[56]) \/ 4$/.exec(spec.sourceColumn)
        const year = spec.source.includes('/201708/') ? '2017年8月 ' : '2023年10月 '
        if (!match || !spec.grade.startsWith(year) || !spec.grade.includes(match[1]) ||
            spec.drive !== match[2] || spec.code !== match[3] || spec.seats !== 4 ||
            (year === '2017年8月 ' ? !match[3].startsWith('DBA-') : !match[3].startsWith('6BA-'))) {
          report('Honda N-BOX PDF grade table column differs from selected grade')
        }
      } else if (slug === 'solio' && spec.source === 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/wagonrsolio/173.pdf') {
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
    const ids = new Set()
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
      const sourceKey = spec.sourceColumn ? `${spec.source}#${spec.sourceColumn}` : spec.source
      if (sourceUrls.has(sourceKey)) errors.push(`${label}: manufacturer grade source column reused`)
      sourceUrls.add(sourceKey)
      const other = selection === generations[0] ? generations[1] : generations[0]
      if (!compareSelection({ ...selection, specId: spec.id }, other)?.[0]?.spec) errors.push(`${label}: comparison unavailable`)
    }
  }
  console.log(JSON.stringify({ generationCount: generations.length, exactSpecs: verified, errors }, null, 2))
  if (errors.length) process.exitCode = 1
}
