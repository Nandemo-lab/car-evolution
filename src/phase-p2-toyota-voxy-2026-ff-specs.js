// May 2026 Voxy hybrid FF grades. The 7/8-seat S-G variants share measured
// mass and economy, but have distinct official grade records and cabin layouts.
const catalog = id => `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VOXY/202605/${id}/`
const releaseSource = 'https://global.toyota/jp/newsroom/toyota/44214006.html'

const row = (id, grade, seats, weight, economy) => ({
  id: `toyota-202605-voxy-hybrid-${grade.toLowerCase().replace('-', '')}-ff-${seats}`,
  grade: `2026年5月 ハイブリッド ${grade}・1.8L・FF・${seats}人乗り`,
  code: '6AA-ZWR90W', length: 4695, width: 1730, height: 1895,
  wheelbase: 2850, turningRadius: 5.5, seats, weight, drive: 'FF',
  powertrain: '2ZR-FXE 1.797L ハイブリッド・電気式無段変速機',
  fuelEconomy: { cycle: 'WLTC', kmPerL: economy },
  source: catalog(id), releaseSource,
  sourceCondition: `トヨタ認定中古車2026年5月改良後のハイブリッド${grade}・FF・${seats}人乗り個別票。車重とWLTCはこの標準仕様の値。E-Fourの全高1925mm・燃費、2025年9月型の数値を流用しない。${grade === 'S-G' ? '2026年S-Gの7人・8人は重量と燃費が同値でも座席構成が異なる。' : '2025年S-ZのWLTC 23.0km/Lとは発売時期を分ける。'}`,
})

export const phaseP2ToyotaVoxy2026FfSpecs = {
  'voxy:3': [
    row(10162897, 'S-G', 7, 1650, 23.6),
    row(10162901, 'S-G', 8, 1650, 23.6),
    row(10162893, 'S-Z', 7, 1680, 23.4),
  ],
}
