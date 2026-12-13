// Individually verified Toyota catalog grades. Keep the 2026 Prius PHEV
// distinct from HEV, and Sienta's five/seven-seat and drive configurations.
const priusCatalog = id => `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-PRIUS/202607/${id}/`
const sientaCatalog = id => `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-SIENTA/202608/${id}/`

const prius = (id, trim, powertrain, code, drive, weight, economy) => ({
  id: `toyota-phase-r-prius-202607-${id}`,
  grade: `2026年7月 ${trim}・2.0L ${powertrain}・${drive}・5人乗り`,
  code, length: 4600, width: 1780, height: 1430, wheelbase: 2750,
  turningRadius: 5.4, seats: 5, weight, drive,
  powertrain: `M20A-FXS 1.986L ${powertrain}`,
  ...(powertrain.includes('プラグイン')
    ? { phevWltcFuelEconomy: { cycle: 'WLTC', kmPerL: economy } }
    : { fuelEconomy: { cycle: 'WLTC', kmPerL: economy } }),
  source: priusCatalog(id),
  sourceCondition: `トヨタ認定中古車2026年7月版 ${trim} ${code} ${drive} 個別票。PHEVのWLTC値は充電費用を含む総費用を表さず、HEVと同一条件の燃料費として比較しない。`,
})

const sienta = (id, trim, seats, weight, economy) => ({
  id: `toyota-phase-r-sienta-202608-${id}`,
  grade: `2026年8月 ハイブリッド${trim}・E-Four・${seats}人乗り`,
  code: '6AA-MXPL15G', length: 4260, width: 1695, height: 1715,
  wheelbase: 2750, turningRadius: 5, seats, weight, drive: 'E-Four',
  powertrain: 'M15A-FXE 1.490L ハイブリッド',
  fuelEconomy: { cycle: 'WLTC', kmPerL: economy },
  source: sientaCatalog(id),
  sourceCondition: `トヨタ認定中古車2026年8月版 ハイブリッド${trim} E-Four ${seats}人乗り個別票。2025年版のWLTC値を流用しない。`,
})

export const phaseRPriusSienta2026Specs = {
  'prius:4': [
    prius(10163996, 'Z', 'ハイブリッド', '6AA-MXWH60', 'FF', 1420, 28.4),
    prius(10163998, 'Z', 'ハイブリッド', '6AA-MXWH65', 'E-Four', 1480, 26.8),
    prius(10163994, 'G', 'プラグインハイブリッド', '6LA-MXWH61', 'FF', 1560, 25.9),
    prius(10163992, 'Z', 'プラグインハイブリッド', '6LA-MXWH61', 'FF', 1570, 25.9),
  ],
  'sienta:2': [
    sienta(10164499, 'Z', 7, 1430, 24.6),
    sienta(10164511, 'G', 5, 1400, 24.8),
  ],
}
