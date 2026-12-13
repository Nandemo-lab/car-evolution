// Toyota individual August 2026 Sienta grade sheets. Keep five/seven seats,
// E-Four hybrid and FF gasoline apart; omit grades with equal measured rows.
const catalog = id => `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-SIENTA/202608/${id}/`

const row = (id, trim, hybrid, seats, weight, economy) => ({
  id: `toyota-phase-r-202608-sienta-${id}`,
  grade: `2026年8月 ${hybrid ? 'ハイブリッド' : ''}${trim}・${hybrid ? 'E-Four' : 'FF'}・${seats}人乗り`,
  code: hybrid ? '6AA-MXPL15G' : '5BA-MXPC10G',
  length: 4260, width: 1695, height: hybrid ? 1715 : 1695,
  wheelbase: 2750, turningRadius: 5, seats, weight,
  drive: hybrid ? 'E-Four' : 'FF',
  powertrain: hybrid ? 'M15A-FXE 1.490L ハイブリッド' : 'M15A-FKS 1.490L ガソリン・CVT',
  fuelEconomy: { cycle: 'WLTC', kmPerL: economy },
  source: catalog(id),
  sourceCondition: `トヨタ認定中古車2026年8月 ${hybrid ? 'ハイブリッド' : ''}${trim} ${seats}人乗り個別票。E-Fourの全高1715mmとガソリンFFの1695mm、座席数、車両重量、WLTC値は他仕様に流用しない。`,
})

export const phaseRSienta2026DriveSeatsSpecs = {
  'sienta:2': [
    row(10164503, 'Z', true, 5, 1410, 24.8),
    row(10164507, 'G', true, 7, 1420, 24.9),
    row(10164515, 'X', true, 7, 1410, 24.9),
    row(10164519, 'X', true, 5, 1390, 25.2),
    row(10164520, 'Z', false, 7, 1310, 18.0),
    row(10164521, 'Z', false, 5, 1290, 18.2),
    row(10164524, 'X', false, 7, 1300, 18.0),
    row(10164525, 'X', false, 5, 1280, 18.2),
  ],
}
