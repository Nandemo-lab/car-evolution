// Toyota U-Car individual grade records: 2014 uses JC08; 2020 uses WLTC.
// The 2020 Z FF/4WD entries and 2014 Premium Advanced were registered earlier.
const row = (month, number, grade, code, length, width, height, weight, drive, radius, economy) => ({
  id: `toyota-phase51-harrier-hybrid-${month}-${number}`,
  grade: `${month.slice(0, 4)}年${+month.slice(4)}月 ハイブリッド ${grade}・${drive === 'FF' ? 'FF' : 'E-Four（4WD）'}・5人乗り`,
  code, length, width, height, wheelbase: month === '202006' ? 2690 : 2660,
  turningRadius: radius, seats: 5, weight, drive,
  powertrain: month === '202006' ? 'A25A-FXS 2.487L ハイブリッド・電気式CVT' : '2AR-FXE 2.493L ハイブリッド・電気式CVT',
  fuelEconomy: { cycle: month === '202006' ? 'WLTC' : 'JC08', kmPerL: economy },
  source: `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-HARRIER_HYBRID/${month}/${number}/`,
  sourceCondition: `トヨタ認定中古車の当該発売月・グレード別車両情報。${month === '202006' ? 'WLTC' : 'JC08'}モードと標準車両重量を採用。`,
})

export const phase51ToyotaHarrierHybridSpecs = {
  'harrier:3': [
    row('202006', '10130075', 'Z レザーパッケージ', '6AA-AXUH80', 4740, 1855, 1660, 1690, 'FF', 5.7, 22.3),
    row('202006', '10130083', 'G レザーパッケージ', '6AA-AXUH80', 4740, 1855, 1660, 1660, 'FF', 5.5, 22.3),
    row('202006', '10130085', 'G', '6AA-AXUH80', 4740, 1855, 1660, 1650, 'FF', 5.5, 22.3),
    row('202006', '10130087', 'S', '6AA-AXUH80', 4740, 1855, 1660, 1620, 'FF', 5.5, 22.3),
    row('202006', '10130088', 'Z レザーパッケージ', '6AA-AXUH85', 4740, 1855, 1660, 1750, '4WD', 5.7, 21.6),
    row('202006', '10130090', 'G レザーパッケージ', '6AA-AXUH85', 4740, 1855, 1660, 1730, '4WD', 5.5, 21.6),
    row('202006', '10130091', 'G', '6AA-AXUH85', 4740, 1855, 1660, 1720, '4WD', 5.5, 21.6),
    row('202006', '10130092', 'S', '6AA-AXUH85', 4740, 1855, 1660, 1680, '4WD', 5.5, 21.6),
  ],
  'harrier:2': [
    row('201404', '10089831', 'プレミアム', 'DAA-AVU65W', 4720, 1835, 1690, 1770, '4WD', 5.7, 21.4),
    row('201404', '10089837', 'グランド', 'DAA-AVU65W', 4720, 1835, 1690, 1750, '4WD', 5.4, 21.8),
  ],
}
