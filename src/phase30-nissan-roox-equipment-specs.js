// The dated Nissan BA2 catalog separates ProPILOT equipment and NA/turbo
// by its individual 2WD/4WD grade columns. The printed page 3 specification
// table also identifies each column's standard WLTC economy and turning radius.
const source = 'https://history.nissan.co.jp/ARCHIVES/PDF/ROOX/BA2/20250919/roox_specsheet.pdf#page=3'
const oldSource = 'https://history.nissan.co.jp/ROOX/VA0/0912/PDF/roox_specification.pdf#page=1'
const row = (trim, drive, code, weight, turbo, column) => ({
  id: `nissan-202509-roox-phase30-${column}`,
  grade: `2025年9月 ${trim}・${drive}・CVT・4人乗り（メーカーオプション非装着）`,
  code, length: 3395, width: 1475, height: drive === 'FF' ? 1785 : 1805,
  wheelbase: 2495, turningRadius: turbo ? 4.8 : 4.5, seats: 4, weight, drive,
  powertrain: `BR06 0.659L ガソリン${turbo ? 'ICターボ' : ''}・CVT`,
  fuelEconomy: { cycle: 'WLTC', kmPerL: drive === 'FF' ? (turbo ? 19.3 : 21.0) : (turbo ? 17.4 : 18.8) },
  source, sourceColumn: `${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / ${column} / standard`,
  sourceCondition: '2025年9月19日付主要諸元。標準装備、メーカーオプション非装着の車両重量とWLTC総合値。',
})

export const phase30NissanRooxEquipmentSpecs = {
  'roox:1': [
    row('ハイウェイスターX プロパイロットエディション', 'FF', '5BA-BB1A', 970, false, 'x-pp-ff'),
    row('ハイウェイスターGターボ プロパイロットエディション', 'FF', '4BA-BB2A', 990, true, 'turbo-pp-ff'),
    row('ハイウェイスターX', '4WD', '5BA-BB5A', 1020, false, 'x-4wd'),
    row('ハイウェイスターX プロパイロットエディション', '4WD', '5BA-BB5A', 1030, false, 'x-pp-4wd'),
    row('ハイウェイスターGターボ プロパイロットエディション', '4WD', '4BA-BB6A', 1040, true, 'turbo-pp-4wd'),
  ],
  'roox:2': [
    {
      id: 'nissan-201301-roox-phase30-x-ff',
      grade: '2013年1月 X アイドリングストップ・2WD・CVT・4人乗り（2013年1月版諸元）',
      code: 'DBA-ML21S', length: 3395, width: 1475, height: 1735, wheelbase: 2400,
      turningRadius: 4.5, seats: 4, weight: 940, drive: 'FF',
      powertrain: 'K6A 0.658L ガソリン・CVT', fuelEconomy: { cycle: 'JC08', kmPerL: 22.2 },
      source: oldSource,
      gradeSource: 'https://history.nissan.co.jp/ROOX/VA0/0912/va00912g23.html?gradeID=G23&model=ROOX',
      sourceTableColumn: 'X アイドリングストップ / 2WD / DBA-ML21S / 4 / 2013年1月版 column 3',
    },
    {
      id: 'nissan-201301-roox-phase30-x-4wd',
      grade: '2013年1月 X・4WD・CVT・4人乗り（2013年1月版諸元）',
      code: 'DBA-ML21S', length: 3395, width: 1475, height: 1745, wheelbase: 2400,
      turningRadius: 4.5, seats: 4, weight: 980, drive: '4WD',
      powertrain: 'K6A 0.658L ガソリン・CVT', fuelEconomy: { cycle: 'JC08', kmPerL: 18.6 },
      source: oldSource,
      gradeSource: 'https://history.nissan.co.jp/ROOX/VA0/0912/va00912g24.html?gradeID=G24&model=ROOX',
      sourceTableColumn: 'X / 4WD / DBA-ML21S / 4 / 2013年1月版 column 4',
    },
    {
      id: 'nissan-201301-roox-phase30-highwaystar-turbo-4wd',
      grade: '2013年1月 ハイウェイスター ターボ・4WD・CVT・4人乗り（2013年1月版諸元）',
      code: 'CBA-ML21S', length: 3395, width: 1475, height: 1745, wheelbase: 2400,
      turningRadius: 4.5, seats: 4, weight: 1010, drive: '4WD',
      powertrain: 'K6A 0.658L ガソリンICターボ・CVT', fuelEconomy: { cycle: 'JC08', kmPerL: 17.2 },
      source: oldSource, sourceTableColumn: 'ハイウェイスター ターボ / 4WD / CBA-ML21S / 4 / 2013年1月版 column 9',
    },
  ],
}
