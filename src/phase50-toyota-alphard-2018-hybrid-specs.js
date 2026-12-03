// January 2018 Alphard Hybrid grade records in Toyota's certified U-Car catalog.
// The X eight-seat entry already exists in the comparison set and is omitted.
const row = (number, grade, length, weight) => ({
  id: `toyota-phase50-alphard-hybrid-201801-${number}`,
  grade: `2018年1月 ${grade}・E-Four（4WD）・7人乗り`,
  code: 'DAA-AYH30W', length, width: 1850, height: 1950, wheelbase: 3000,
  turningRadius: 5.6, seats: 7, weight, drive: '4WD',
  powertrain: '2AR-FXE 2.493L ハイブリッド・E-Four・電気式CVT',
  fuelEconomy: { cycle: 'JC08', kmPerL: 18.4 },
  source: `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-ALPHARD_HYBRID/201801/${number}/`,
  sourceCondition: 'トヨタ認定中古車2018年1月発売型の当該グレード別車両情報。JC08モードと標準車両重量を採用。',
})

export const phase50ToyotaAlphard2018HybridSpecs = {
  'alphard:2': [
    row('10113448', 'ハイブリッド エグゼクティブラウンジ', 4945, 2240),
    row('10113449', 'ハイブリッド エグゼクティブラウンジ S', 4950, 2240),
    row('10113450', 'ハイブリッド G Fパッケージ', 4945, 2190),
    row('10113453', 'ハイブリッド G', 4945, 2150),
    row('10113455', 'ハイブリッド X', 4945, 2110),
    row('10113463', 'ハイブリッド X サイドリフトアップチルトシート装着車', 4945, 2170),
    row('10113465', 'ハイブリッド SR Cパッケージ', 4950, 2190),
    row('10113467', 'ハイブリッド SR', 4950, 2150),
    row('10113468', 'ハイブリッド SR サイドリフトアップチルトシート装着車', 4950, 2200),
    row('10113469', 'ハイブリッド S', 4950, 2140),
  ],
}
