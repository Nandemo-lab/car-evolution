// Nissan's October 2016 specification table has independent grade columns
// for FF and 4WD. Only columns with useful measured contrasts to the
// existing S rows (or each other) are registered here.
const source = 'https://history.nissan.co.jp/DAYZROOX/BA0/1402/PDF/dayzroox_specification.pdf#page=1'
const releaseSource = 'https://global.nissannews.com/ja-JP/releases/140213-01-j'
const row = (id, trim, drive, weight, radius, economy, turbo, column) => ({
  id: `nissan-201610-dayz-roox-phase31-${id}`,
  grade: `2016年10月 デイズ ルークス ${trim}・${drive === 'FF' ? '2WD' : '4WD'}・CVT・4人乗り（2016年10月版諸元）`,
  code: 'DBA-B21A', length: 3395, width: 1475, height: 1775, wheelbase: 2430,
  turningRadius: radius, seats: 4, weight, drive,
  powertrain: `3B20 0.659L ガソリン${turbo ? 'ICターボ' : ''}・CVT`,
  fuelEconomy: { cycle: 'JC08', kmPerL: economy },
  slidingDoors: true,
  doorSource: 'https://history.nissan.co.jp/DAYZROOX/BA0/1402/point_large.html',
  source,
  sourceTableColumn: `${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / DBA-B21A / 4 / 2016年10月版 column ${column}`,
  releaseSource,
})

export const phase31NissanDayzRoox2016Specs = {
  'roox:3': [
    row('x-ff', 'X', 'FF', 930, 4.4, 22.0, false, 2),
    row('x-4wd', 'X', '4WD', 980, 4.4, 20.6, false, 8),
    row('highwaystar-x-ff', 'ハイウェイスターX', 'FF', 940, 4.4, 22.0, false, 4),
    row('highwaystar-x-4wd', 'ハイウェイスターX', '4WD', 990, 4.4, 20.6, false, 10),
    row('highwaystar-x-g-ff', 'ハイウェイスターX Gパッケージ', 'FF', 950, 4.7, 22.0, false, 5),
    row('highwaystar-x-g-4wd', 'ハイウェイスターX Gパッケージ', '4WD', 1000, 4.7, 20.6, false, 11),
    row('highwaystar-turbo-ff', 'ハイウェイスター ターボ', 'FF', 960, 4.7, 22.0, true, 6),
    row('highwaystar-turbo-4wd', 'ハイウェイスター ターボ', '4WD', 1010, 4.7, 20.2, true, 12),
  ],
}
