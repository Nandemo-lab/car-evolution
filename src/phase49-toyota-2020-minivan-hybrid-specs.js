// Toyota certified used-car catalog records for the January 2020 grade matrix.
// The pages state both JC08 and WLTC; comparison rows use WLTC throughout.
const catalog = (model, number) => `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-${model}_HYBRID/202001/${number}/`
const row = (model, number, name, length, weight, seats = 7) => ({
  id: `toyota-phase49-${model.toLowerCase()}-202001-${number}`,
  grade: `2020年1月 ${name}・E-Four（4WD）・${seats}人乗り`,
  code: '6AA-AYH30W', length, width: 1850, height: 1950,
  wheelbase: 3000, turningRadius: 5.6, seats, weight, drive: '4WD',
  powertrain: '2AR-FXE 2.493L ハイブリッド・E-Four・電気式CVT',
  fuelEconomy: { cycle: 'WLTC', kmPerL: 14.8 },
  source: catalog(model, number),
  sourceCondition: 'トヨタ認定中古車の2020年1月発売型グレード別情報。WLTCモード14.8km/L、標準車両重量・定員を採用。JC08値と混同しない。',
})

export const phase49Toyota2020MinivanHybridSpecs = {
  'vellfire:1': [
    row('VELLFIRE', '10127701', 'ハイブリッド エグゼクティブラウンジ', 4935, 2240),
    row('VELLFIRE', '10127705', 'ハイブリッド V Lエディション', 4935, 2190),
    row('VELLFIRE', '10127706', 'ハイブリッド V', 4935, 2160),
    row('VELLFIRE', '10127707', 'ハイブリッド X', 4935, 2110),
    row('VELLFIRE', '10127709', 'ハイブリッド X', 4935, 2090, 8),
    row('VELLFIRE', '10127712', 'ハイブリッド X サイドリフトアップチルトシート装着車', 4935, 2170),
    row('VELLFIRE', '10127716', 'ハイブリッド ZR サイドリフトアップチルトシート装着車', 4935, 2200),
    row('VELLFIRE', '10127717', 'ハイブリッド Z', 4935, 2140),
  ],
  'alphard:2': [
    row('ALPHARD', '10127700', 'ハイブリッド エグゼクティブラウンジ', 4945, 2240),
    row('ALPHARD', '10127702', 'ハイブリッド エグゼクティブラウンジ S', 4950, 2240),
    row('ALPHARD', '10127704', 'ハイブリッド G Fパッケージ', 4945, 2190),
    row('ALPHARD', '10127708', 'ハイブリッド G', 4945, 2160),
    row('ALPHARD', '10127711', 'ハイブリッド X', 4945, 2110),
    row('ALPHARD', '10127714', 'ハイブリッド X', 4945, 2090, 8),
    row('ALPHARD', '10127718', 'ハイブリッド X サイドリフトアップチルトシート装着車', 4945, 2170),
    row('ALPHARD', '10127719', 'ハイブリッド SR Cパッケージ', 4950, 2190),
    row('ALPHARD', '10127720', 'ハイブリッド SR', 4950, 2160),
    row('ALPHARD', '10127721', 'ハイブリッド SR サイドリフトアップチルトシート装着車', 4950, 2200),
    row('ALPHARD', '10127722', 'ハイブリッド S', 4950, 2140),
  ],
}
