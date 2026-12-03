// Individual Toyota certified U-Car grade records: 2018 JC08 and 2020 WLTC.
// Aliases with identical numerical configurations are omitted.
const prius = (number, grade, code, weight, radius, economy) => {
  const four = code.endsWith('55')
  return {
    id: `toyota-phase53-prius-201812-${number}`,
    grade: `2018年12月 ${grade}・${four ? 'E-Four（4WD）' : 'FF'}・5人乗り`,
    code, length: 4575, width: 1760, height: four ? 1475 : 1470,
    wheelbase: 2700, turningRadius: radius, seats: 5, weight,
    drive: four ? '4WD' : 'FF',
    powertrain: '2ZR-FXE 1.797L ハイブリッド・電気式CVT',
    fuelEconomy: { cycle: 'JC08', kmPerL: economy },
    source: `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-PRIUS/201812/${number}/`,
    sourceCondition: 'トヨタ認定中古車2018年12月改良型の当該グレード別車両情報。JC08モードと標準車両重量を採用。',
  }
}
const prius2020 = (number, grade, weight, economy) => ({
  id: `toyota-phase53-prius-202007-${number}`,
  grade: `2020年7月 ${grade}・FF・5人乗り`,
  code: '6AA-ZVW51', length: 4575, width: 1760, height: 1470,
  wheelbase: 2700, turningRadius: 5.1, seats: 5, weight, drive: 'FF',
  powertrain: '2ZR-FXE 1.797L ハイブリッド・電気式CVT',
  fuelEconomy: { cycle: 'WLTC', kmPerL: economy },
  source: `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-PRIUS/202007/${number}/`,
  sourceCondition: 'トヨタ認定中古車2020年7月改良型の当該グレード別車両情報。WLTCモードと標準車両重量を採用。',
})

export const phase53ToyotaPrius20182020Specs = {
  'prius:3': [
    prius('10119140', 'Aプレミアム ツーリングセレクション', 'DAA-ZVW51', 1390, 5.4, 37.2),
    prius('10119141', 'Aプレミアム ツーリングセレクション', 'DAA-ZVW55', 1460, 5.4, 34.0),
    prius('10119144', 'Aツーリングセレクション', 'DAA-ZVW51', 1370, 5.4, 37.2),
    prius('10119146', 'A', 'DAA-ZVW51', 1360, 5.1, 37.2),
    prius('10119147', 'A', 'DAA-ZVW55', 1440, 5.1, 34.0),
    prius('10119150', 'S', 'DAA-ZVW51', 1350, 5.1, 37.2),
    prius('10119152', 'E', 'DAA-ZVW51', 1320, 5.1, 39.0),
    prius2020('10130275', 'A', 1360, 30.8),
    prius2020('10130279', 'S', 1350, 30.8),
    prius2020('10130281', 'E', 1320, 32.1),
  ],
}
