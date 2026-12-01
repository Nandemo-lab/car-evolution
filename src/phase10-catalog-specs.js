// One standard, unoptioned Nissan catalog grade per previously empty Roox generation.
// The 2020 S fuel-economy row is omitted until its test-cycle column is unambiguous.
export const phase10CatalogSpecs = {
  'roox:0': [
    { id: 'nissan-202002-roox-s-ff', grade: '2020年2月 S 2WD・4人乗り', code: '5AA-B44A', length: 3395, width: 1475, height: 1780, wheelbase: 2495, seats: 4, weight: 940, drive: 'FF', powertrain: 'BR06 0.659L ガソリン＋SM21マイルドハイブリッド', source: 'https://history.nissan.co.jp/ARCHIVES/PDF/ROOX/BA1/20200225/roox_specsheet.pdf#page=2' },
  ],
  'roox:1': [
    { id: 'nissan-202509-roox-s-ff', grade: '2025年9月 S 2WD・4人乗り（メーカーオプションなし）', code: '5BA-BB1A', length: 3395, width: 1475, height: 1785, wheelbase: 2495, turningRadius: 4.5, seats: 4, weight: 960, drive: 'FF', powertrain: 'BR06 0.659L ガソリン', fuelEconomy: { cycle: 'WLTC', kmPerL: 21.0 }, source: 'https://history.nissan.co.jp/ARCHIVES/PDF/ROOX/BA2/20250919/roox_specsheet.pdf#page=3' },
  ],
}
