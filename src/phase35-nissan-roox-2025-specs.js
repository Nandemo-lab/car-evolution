// Nissan's dated BA2 specification sheet, printed page 3, distinguishes six
// grades per drivetrain. These three columns are not represented by older
// modules; no optional-package weights or future grades are used.
const source = 'https://history.nissan.co.jp/ARCHIVES/PDF/ROOX/BA2/20250919/roox_specsheet.pdf#page=3'
const row = (trim, drive, column, weight, turbo) => ({
  id: `nissan-202509-roox-phase35-${drive.toLowerCase()}-${column}`,
  grade: `2025年9月 ${trim}・${drive}・CVT・4人乗り（メーカーオプション非装着）`,
  code: drive === 'FF' ? (turbo ? '4BA-BB2A' : '5BA-BB1A') : (turbo ? '4BA-BB6A' : '5BA-BB5A'),
  length: 3395, width: 1475, height: drive === 'FF' ? 1785 : 1805,
  wheelbase: 2495, turningRadius: turbo ? 4.8 : 4.5,
  seats: 4, weight, drive,
  powertrain: `BR06 0.659L ガソリン${turbo ? 'ICターボ' : ''}・CVT`,
  fuelEconomy: { cycle: 'WLTC', kmPerL: drive === 'FF' ? (turbo ? 19.3 : 21.0) : (turbo ? 17.4 : 18.8) },
  source, sourceColumn: `${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / ${column} / ${weight}kg / standard`,
  sourceCondition: '2025年9月19日付主要諸元。メーカーオプション非装着の重量・WLTC総合値。',
})

export const phase35NissanRoox2025Specs = {
  'roox:1': [
    row('X', 'FF', 2, 960, false),
    row('ハイウェイスターX', 'FF', 3, 960, false),
    row('X', '4WD', 2, 1010, false),
  ],
}
