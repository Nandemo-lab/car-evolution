// November 2026 NMC carry-in ROOX ROCK CREEK table (page 2). Its weights
// are design values, not the measured weights used at registration; the table
// does not publish WLTC values. The comparison therefore omits both fields.
const source = 'https://www-asia.nissan-cdn.net/content/dam/Nissan/jp/vehicles/roox/2611/pdf/roox_2611_rock_creek_specsheet.pdf#page=2'
const releaseSource = 'https://global.nissannews.com/ja-JP/releases/261119-01-j'

const row = ({ trim, drive, chassis, height, radius, tire, suffix, engine }) => ({
  id: `nissan-202611-roox-rock-creek-${suffix}`,
  grade: `2026年11月 ROCK CREEK ${trim}・${drive}・4人乗り（NMC持込み届出）`,
  code: chassis, length: 3395, width: 1475, height, wheelbase: 2495,
  turningRadius: radius, seats: 4, drive, powertrain: `BR06 0.659L ${engine}・CVT`,
  source, releaseSource,
  sourceTableColumn: `ROCK CREEK ${trim} / ${drive} / ${chassis} / 4 / November 2026 NMC design dimensions`,
  sourceCondition: `タイヤ${tire}、最低地上高${drive === '4WD' ? 160 : 150}mm。NMC持込み届出の設計値。登録時の重量は実測値となるため車重は未登録。WLTCも資料非掲載。`,
})

export const phase74NissanRooxRockCreekSpecs = {
  'roox:1': [
    // The NMC table labels turbo base types 5BA-BB2A/BB6A, whereas Nissan's
    // November environmental sheet labels them 3BA-BB2A/BB6A. Do not add a
    // potentially wrong exact type until those registration documents agree.
    row({ trim: '標準', drive: '2WD', chassis: '5BA-BB1A', height: 1800, radius: 4.5, tire: '155/65R14', suffix: 'ff-na', engine: '自然吸気ガソリン' }),
    row({ trim: '標準', drive: '4WD', chassis: '5BA-BB5A', height: 1830, radius: 4.9, tire: '165/60R15', suffix: '4wd-na', engine: '自然吸気ガソリン' }),
  ],
}
