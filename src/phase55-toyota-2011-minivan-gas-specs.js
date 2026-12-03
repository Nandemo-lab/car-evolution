// Toyota certified U-Car catalog: individual November 2011 gasoline grades.
// Shared numerical configurations and already registered grades are omitted.
const row = (model, number, grade, code, length, width, height, seats, weight, economy) => {
  const four = code.includes('25W')
  const engine = code.includes('GGH') ? '2GR-FE 3.456L ガソリン・6AT' : '2AZ-FE 2.362L ガソリン・CVT'
  return {
    id: `toyota-phase55-${model.toLowerCase()}-201111-${number}`,
    grade: `2011年11月 ${grade}・${four ? '4WD' : 'FF'}・${seats}人乗り`,
    code, length, width, height, wheelbase: 2950, seats, weight,
    drive: four ? '4WD' : 'FF', powertrain: engine,
    fuelEconomy: { cycle: 'JC08', kmPerL: economy },
    source: `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-${model}/201111/${number}/`,
    sourceCondition: 'トヨタ認定中古車2011年11月改良型の当該ガソリングレード別車両情報。JC08モード、標準車両重量・定員を採用。',
  }
}

export const phase55Toyota2011MinivanGasSpecs = {
  'alphard:1': [
    row('ALPHARD', '10072100', '350G Lパッケージ', 'DBA-GGH20W', 4870, 1830, 1890, 7, 2030, 9.2),
    row('ALPHARD', '10072101', '350G', 'DBA-GGH20W', 4870, 1830, 1890, 7, 1960, 9.3),
    row('ALPHARD', '10072102', '350G サイドリフトアップシート装着車', 'DBA-GGH20W', 4870, 1830, 1890, 7, 2010, 9.2),
    row('ALPHARD', '10072103', '240G', 'DBA-ANH20W', 4870, 1830, 1890, 7, 1900, 10.8),
    row('ALPHARD', '10072104', '240G', 'DBA-ANH20W', 4870, 1830, 1890, 8, 1890, 10.8),
    row('ALPHARD', '10072105', '240G サイドリフトアップシート装着車', 'DBA-ANH20W', 4870, 1830, 1890, 7, 1950, 10.8),
    row('ALPHARD', '10072106', '350S Cパッケージ', 'DBA-GGH20W', 4885, 1840, 1900, 7, 2000, 9.2),
    row('ALPHARD', '10072107', '350S', 'DBA-GGH20W', 4885, 1840, 1900, 7, 1950, 9.3),
    row('ALPHARD', '10072109', '240S Cパッケージ', 'DBA-ANH20W', 4885, 1840, 1900, 7, 1940, 10.8),
    row('ALPHARD', '10072113', '240X', 'DBA-ANH20W', 4870, 1830, 1890, 8, 1850, 11.2),
    row('ALPHARD', '10072114', '240X サイドリフトアップシート装着車', 'DBA-ANH20W', 4870, 1830, 1890, 7, 1920, 10.8),
    row('ALPHARD', '10072115', '350G Lパッケージ', 'DBA-GGH25W', 4870, 1830, 1905, 7, 2100, 9.1),
    row('ALPHARD', '10072116', '350G', 'DBA-GGH25W', 4870, 1830, 1905, 7, 2030, 9.1),
    row('ALPHARD', '10072117', '350G サイドリフトアップシート装着車', 'DBA-GGH25W', 4870, 1830, 1905, 7, 2080, 9.1),
    row('ALPHARD', '10072120', '240G サイドリフトアップシート装着車', 'DBA-ANH25W', 4870, 1830, 1905, 7, 2010, 10.2),
  ],
  'vellfire:0': [
    row('VELLFIRE', '10072060', '3.5Z Gエディション', 'DBA-GGH20W', 4885, 1840, 1900, 7, 2000, 9.2),
    row('VELLFIRE', '10072061', '3.5Z', 'DBA-GGH20W', 4885, 1840, 1900, 7, 1950, 9.3),
    row('VELLFIRE', '10072062', '3.5Z', 'DBA-GGH20W', 4885, 1840, 1900, 8, 1940, 9.3),
    row('VELLFIRE', '10072063', '2.4Z Gエディション', 'DBA-ANH20W', 4885, 1840, 1900, 7, 1940, 10.8),
    row('VELLFIRE', '10072065', '2.4Z', 'DBA-ANH20W', 4885, 1840, 1900, 8, 1880, 10.8),
  ],
}
