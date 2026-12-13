// Toyota's July 2026 Aqua G/X individual grade records. The updated
// MXPK13/18 codes must not be backfilled with 2025 MXPK11/16 specifications.
const catalog = id => `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-AQUA/202607/${id}/`

const row = (id, grade, code, drive, height, weight, economy) => ({
  id: `toyota-202607-aqua-${grade.toLowerCase()}-${id}`,
  grade: `2026年7月 ${grade}・1.5L ハイブリッド・${drive}・5人乗り`,
  code, length: 4080, width: 1695, height, wheelbase: 2600,
  turningRadius: 5.2, seats: 5, weight, drive,
  powertrain: 'M15A-FXE 1.490L ガソリン＋モーター・電気式無段変速機',
  fuelEconomy: { cycle: 'WLTC', kmPerL: economy },
  source: catalog(id),
  sourceCondition: `トヨタ認定中古車2026年7月 ${grade} ${code} ${drive} 個別票。標準仕様の車両重量とWLTC値。2025年型MXPK11/16やGR SPORTと混同しない。`,
})

export const phaseP2ToyotaAquaGx2026Specs = {
  'aqua:1': [
    row(10164044, 'G', '6AA-MXPK13', 'FF', 1485, 1130, 33.6),
    row(10164045, 'G', '6AA-MXPK18', 'E-Four', 1505, 1220, 30.0),
    row(10164046, 'X', '6AA-MXPK13', 'FF', 1485, 1120, 34.3),
    row(10164047, 'X', '6AA-MXPK18', 'E-Four', 1505, 1220, 30.0),
  ],
}
