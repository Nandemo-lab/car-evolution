// 2022 launch specification table, page 3. These two 2WD XV columns are
// distinct from the registered X and Highway Star V columns and later XVs.
const source = 'https://history.nissan.co.jp/ARCHIVES/PDF/SERENA/C28/20221128/serena_specsheet.pdf#page=3'

export const phase90NissanSerenaC28LaunchXvSpecs = {
  'serena:5': [
    {
      id: 'nissan-202212-serena-xv-gas-ff-eight',
      grade: '2022年12月 XV MR20DDガソリン・FF・8人乗り（発表時の標準列）',
      code: '5BA-C28', length: 4690, width: 1695, height: 1870,
      wheelbase: 2870, turningRadius: 5.7, seats: 8, weight: 1680,
      drive: 'FF', powertrain: 'MR20DD 1.997L ガソリン・エクストロニックCVT',
      fuelEconomy: { cycle: 'WLTC', kmPerL: 13.0 },
      source, sourceColumn: 'XV / 2WD / 5BA-C28 / 8',
      releaseSource: 'https://global.nissannews.com/ja-JP/releases/221221-00-j',
    },
    {
      id: 'nissan-202304-serena-epower-xv-ff-eight',
      grade: '2023年4月 e-POWER XV 1.4L発電・FF・8人乗り（発表時の標準列）',
      code: '6AA-GC28', length: 4690, width: 1695, height: 1870,
      wheelbase: 2870, turningRadius: 5.7, seats: 8, weight: 1810,
      drive: 'FF', powertrain: 'HR14DDe 1.433L 発電用ガソリン＋EM57駆動モーター・シリーズ式e-POWER',
      fuelEconomy: { cycle: 'WLTC', kmPerL: 19.3 },
      source, sourceColumn: 'e-POWER XV / 2WD / 6AA-GC28 / 8',
      releaseSource: 'https://global.nissannews.com/ja-JP/releases/230413-01-j',
    },
  ],
}
