// Toyota's July 2026 Prius U individual records. U has a 1.8L
// powertrain and KINTO-only availability; do not substitute Z/G HEV values.
const catalog = id => `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-PRIUS/202607/${id}/`

const u = (id, code, drive, weight, economy) => ({
  id: `toyota-202607-prius-u-${id}`,
  grade: `2026年7月 U・1.8L ハイブリッド・${drive}・5人乗り（KINTO専用）`,
  code, length: 4600, width: 1780, height: 1420, wheelbase: 2750,
  turningRadius: 5.3, seats: 5, weight, drive,
  powertrain: '2ZR-FXE 1.797L ガソリン＋モーター・電気式無段変速機',
  fuelEconomy: { cycle: 'WLTC', kmPerL: economy },
  source: catalog(id),
  gradeSource: 'https://toyota.jp/prius/ugrade/',
  sourceCondition: `トヨタ認定中古車2026年7月 U ${code} ${drive} 個別票。UのKINTO提供はトヨタ公式U GRADE（https://toyota.jp/prius/ugrade/）で確認。Z/Gの2.0LやPHEVとは別の車両仕様。WLTCの試験値は実燃費ではない。`,
})

export const phaseP2ToyotaPrius2026USpecs = {
  'prius:4': [
    u(10164004, '6AA-ZVW60', 'FF', 1360, 32.6),
    u(10164007, '6AA-ZVW65', 'E-Four', 1420, 30.7),
  ],
}
