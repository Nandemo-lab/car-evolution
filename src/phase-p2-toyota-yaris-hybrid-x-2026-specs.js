// Toyota's March 2026 Yaris HYBRID X individual grade records.
// Match transmission, code and drive to the same official U-Car entry.
const catalog = id => `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-YARIS/202603/${id}/`

const x = (id, code, drive, height, radius, weight, economy) => ({
  id: `toyota-202603-yaris-hybrid-x-${id}`,
  grade: `2026年3月 ハイブリッドX・1.5L・${drive}・5人乗り`,
  code, length: 3950, width: 1695, height, wheelbase: 2550,
  turningRadius: radius, seats: 5, weight, drive,
  powertrain: 'M15A-FXE 1.490L ガソリン＋モーター・電気式無段変速機',
  fuelEconomy: { cycle: 'WLTC', kmPerL: economy },
  source: catalog(id),
  sourceCondition: `トヨタ認定中古車2026年3月 ハイブリッドX ${code} ${drive} 個別票。標準仕様の車両重量とWLTC値。ガソリンXや2025年以前の仕様とは分ける。`,
})

export const phaseP2ToyotaYarisHybridX2026Specs = {
  'yaris:3': [
    x(10162184, '6AA-MXPH14', 'FF', 1495, 4.8, 1050, 36.0),
    x(10162187, '6AA-MXPH17', 'E-Four', 1510, 5.1, 1160, 30.2),
  ],
}
