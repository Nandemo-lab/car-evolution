// Toyota's individual July 2026 U-Car grade pages describe the revised
// MXPK13/MXPK18 types. Do not carry 2025 MXPK11/MXPK16 weights into this
// revision or use a GR SPORT image as the standard Z representative.
const catalog = id => `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-AQUA/202607/${id}/`

const row = (id, trim, code, length, height, weight, drive, radius, economy) => ({
  id: `toyota-phase-r-202607-aqua-${id}`,
  grade: `2026年7月 ${trim}・M15A-FXE 1.490L ハイブリッド・${drive}・電気式無段変速機・5人乗り`,
  code, length, width: 1695, height, wheelbase: 2600, turningRadius: radius,
  seats: 5, weight, drive, powertrain: 'M15A-FXE 1.490L ガソリン＋モーター・電気式無段変速機',
  fuelEconomy: { cycle: 'WLTC', kmPerL: economy },
  source: catalog(id),
  sourceCondition: `トヨタ認定中古車の2026年7月発売 ${trim} ${drive} ${code} 個別票。標準仕様の車両重量とWLTC燃費。GR SPORTは専用外装・17インチ車で、Zの代表画像とは別。`,
})

export const phaseRAqua2026GrSportSpecs = {
  'aqua:1': [
    row(10164050, 'GR SPORT', '6AA-MXPK13', 4100, 1485, 1160, 'FF', 5.3, 30.7),
    row(10164042, 'Z', '6AA-MXPK13', 4080, 1485, 1150, 'FF', 5.2, 33.6),
    row(10164043, 'Z', '6AA-MXPK18', 4080, 1505, 1240, '4WD', 5.2, 30.0),
  ],
}
