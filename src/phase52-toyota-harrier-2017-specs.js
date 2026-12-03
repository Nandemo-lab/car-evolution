// Toyota certified U-Car June 2017 individual grade records. JC08 throughout.
// Identical numerical configurations across grade names and prior registrations
// are omitted, including the gas Elegance/Premium shared weights.
const row = (hybrid, number, grade, code, weight, drive, radius, economy) => ({
  id: `toyota-phase52-harrier-201706-${number}`,
  grade: `2017年6月 ${hybrid ? 'ハイブリッド ' : code.includes('ASU') ? 'ターボ ' : 'ガソリン '}${grade}・${drive === 'FF' ? 'FF' : '4WD'}・5人乗り`,
  code, length: 4725, width: 1835, height: 1690, wheelbase: 2660,
  turningRadius: radius, seats: 5, weight, drive,
  powertrain: hybrid ? '2AR-FXE 2.493L ハイブリッド・E-Four・電気式CVT' : code.includes('ASU') ? '8AR-FTS 1.998L ターボガソリン・6AT' : '3ZR-FAE 1.986L ガソリン・CVT',
  fuelEconomy: { cycle: 'JC08', kmPerL: economy },
  source: `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-HARRIER${hybrid ? '_HYBRID' : ''}/201706/${number}/`,
  sourceCondition: 'トヨタ認定中古車2017年6月改良型のグレード別車両情報。標準重量、JC08モードを採用。',
})

export const phase52ToyotaHarrier2017Specs = {
  'harrier:2': [
    row(true, '10110198', 'プログレス メタル アンド レザーパッケージ', 'DAA-AVU65W', 1810, '4WD', 5.7, 21.4),
    row(true, '10110199', 'プログレス', 'DAA-AVU65W', 1800, '4WD', 5.7, 21.4),
    row(true, '10110200', 'プレミアム メタル アンド レザーパッケージ', 'DAA-AVU65W', 1780, '4WD', 5.7, 21.4),
    row(true, '10110201', 'プレミアム', 'DAA-AVU65W', 1770, '4WD', 5.7, 21.4),
    row(false, '10110205', 'プレミアム メタル アンド レザーパッケージ', 'DBA-ASU60W', 1670, 'FF', 5.6, 13.0),
    row(false, '10110206', 'プレミアム', 'DBA-ASU60W', 1660, 'FF', 5.6, 13.0),
    row(false, '10110209', 'プログレス', 'DBA-ASU65W', 1730, '4WD', 5.6, 12.8),
    row(false, '10110210', 'プレミアム メタル アンド レザーパッケージ', 'DBA-ASU65W', 1710, '4WD', 5.6, 12.8),
    row(false, '10110211', 'プレミアム', 'DBA-ASU65W', 1700, '4WD', 5.6, 12.8),
    row(false, '10110220', 'プレミアム メタル アンド レザーパッケージ', 'DBA-ZSU65W', 1640, '4WD', 5.6, 15.2),
  ],
}
