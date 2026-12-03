// Nissan's February 2020 BA1 launch table has five columns per drivetrain.
// This set uses the seven measurement-distinct columns missing from the
// existing comparison collection. X and Highway Star X standard NA columns
// with identical published measurements are represented only once per drive.
const source = 'https://history.nissan.co.jp/ARCHIVES/PDF/ROOX/BA1/20200225/roox_specsheet.pdf#page=2'
const row = (trim, drive, column, weight, turbo) => ({
  id: `nissan-202002-roox-phase37-${drive.toLowerCase()}-${column}`,
  grade: `2020年2月 ${trim}・${drive}・CVT・4人乗り（メーカーオプション非装着）`,
  code: drive === 'FF' ? (turbo ? '4AA-B45A' : '5AA-B44A') : (turbo ? '4AA-B48A' : '5AA-B47A'),
  length: 3395, width: 1475, height: drive === 'FF' ? 1780 : 1800,
  wheelbase: 2495, turningRadius: turbo ? 4.8 : 4.5,
  seats: 4, weight, drive,
  powertrain: `BR06 0.659L ガソリン${turbo ? 'ICターボ' : ''}＋SM21マイルドハイブリッド・CVT`,
  fuelEconomy: { cycle: 'WLTC', kmPerL: drive === 'FF' ? (turbo ? 18.8 : 20.8) : (turbo ? 16.4 : 18.2) },
  source, sourceColumn: `${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / ${column} / ${weight}kg / 2020 launch standard`,
  sourceCondition: '2020年2月25日付。車両重量はメーカーオプション非装着。WLTC総合値。',
})

export const phase37NissanRoox2020Specs = {
  'roox:0': [
    row('X', 'FF', 2, 950, false),
    row('ハイウェイスターX プロパイロットエディション', 'FF', 4, 970, false),
    row('ハイウェイスターGターボ プロパイロットエディション', 'FF', 5, 1000, true),
    row('S', '4WD', 6, 1000, false),
    row('X', '4WD', 7, 1010, false),
    row('ハイウェイスターX プロパイロットエディション', '4WD', 9, 1030, false),
    row('ハイウェイスターGターボ プロパイロットエディション', '4WD', 10, 1050, true),
  ],
}
