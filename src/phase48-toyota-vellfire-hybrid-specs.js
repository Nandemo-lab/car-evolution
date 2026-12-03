// Toyota U-Car's individual grade records are for the indicated release month.
// Rows with identical code, dimensions, wheelbase, weight, seats and drive
// (including ZR/V aliases in 2018) are intentionally represented only once.
const catalog = (month, number) => `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VELLFIRE_HYBRID/${month}/${number}/`

const row = (month, number, name, length, height, weight, seats = 7, economy = 18.4) => ({
  id: `toyota-phase48-vellfire-hybrid-${month}-${number}`,
  grade: `${month.slice(0, 4)}年${+month.slice(4)}月 ${name}・E-Four（4WD）・${seats}人乗り`,
  code: 'DAA-AYH30W', length, width: 1850, height, wheelbase: 3000,
  turningRadius: 5.6, seats, weight, drive: '4WD',
  powertrain: '2AR-FXE 2.493L ハイブリッド・E-Four・電気式CVT',
  fuelEconomy: { cycle: 'JC08', kmPerL: economy },
  source: catalog(month, number),
  sourceCondition: 'トヨタ認定中古車の当該発売月・グレード別車両情報。JC08モード、標準の車両重量・定員・寸法を採用。',
})

export const phase48ToyotaVellfireHybridSpecs = {
  'vellfire:1': [
    row('201501', '10095355', 'ハイブリッド エグゼクティブラウンジ', 4930, 1950, 2220),
    row('201501', '10095358', 'ハイブリッド V Lエディション', 4930, 1895, 2180),
    row('201501', '10095366', 'ハイブリッド X', 4930, 1895, 2110),
    row('201501', '10095375', 'ハイブリッド ZR Gエディション', 4935, 1895, 2180),
    row('201501', '10095378', 'ハイブリッド ZR', 4935, 1895, 2140),
    row('201501', '10095380', 'ハイブリッド ZR サイドリフトアップシート装着車', 4935, 1895, 2200),
    row('201801', '10113451', 'ハイブリッド エグゼクティブラウンジ', 4935, 1950, 2240),
    row('201801', '10113454', 'ハイブリッド V Lエディション', 4935, 1950, 2190),
    row('201801', '10113456', 'ハイブリッド V', 4935, 1950, 2150),
    row('201801', '10113457', 'ハイブリッド X', 4935, 1950, 2110),
    row('201801', '10113459', 'ハイブリッド X', 4935, 1950, 2090, 8, 19.4),
    row('201801', '10113460', 'ハイブリッド X サイドリフトアップチルトシート装着車', 4935, 1950, 2170),
    row('201801', '10113464', 'ハイブリッド ZR サイドリフトアップチルトシート装着車', 4935, 1950, 2200),
    row('201801', '10113466', 'ハイブリッド Z', 4935, 1950, 2140),
  ],
}
