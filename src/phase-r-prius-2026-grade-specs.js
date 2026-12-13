// Toyota's individual July 2026 Prius G grade sheets. The HEV WLTC
// figures differ from the July 2025 catalog; retain the catalog month.
const catalog = id => `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-PRIUS/202607/${id}/`

const row = (id, drive, code, weight, economy) => ({
  id: `toyota-phase-r-202607-prius-g-${id}`,
  grade: `2026年7月 G・2.0L ハイブリッド・${drive}・5人乗り`,
  code, length: 4600, width: 1780, height: 1430, wheelbase: 2750,
  turningRadius: 5.4, seats: 5, weight, drive,
  powertrain: 'M20A-FXS 1.986L ガソリン＋モーター',
  fuelEconomy: { cycle: 'WLTC', kmPerL: economy },
  source: catalog(id),
  sourceCondition: `トヨタ認定中古車 2026年7月発売G ${drive} ${code} 個別票。車両重量とWLTC燃費は同票の標準仕様。2025年7月版と混同しない。`,
})

export const phaseRPrius2026GradeSpecs = {
  'prius:4': [
    row(10164000, 'FF', '6AA-MXWH60', 1400, 28.4),
    row(10164002, 'E-Four', '6AA-MXWH65', 1460, 26.8),
  ],
}
