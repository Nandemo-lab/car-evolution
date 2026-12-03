// Toyota certified U-Car's individual 2011 minivan grade records. 2.4Z G
// Edition and side lift share a measured configuration; only G is included.
const row = (model, number, grade, code, length, width, height, seats, weight, economy) => {
  const four = code.endsWith('25W')
  return {
    id: `toyota-phase56-${model.toLowerCase()}-201111-${number}`,
    grade: `2011年11月 ${grade}・${four ? '4WD' : 'FF'}・${seats}人乗り`,
    code, length, width, height, wheelbase: 2950, seats, weight,
    drive: four ? '4WD' : 'FF',
    powertrain: code.includes('GGH') ? '2GR-FE 3.456L ガソリン・6AT' : '2AZ-FE 2.362L ガソリン・CVT',
    fuelEconomy: { cycle: 'JC08', kmPerL: economy },
    source: `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-${model}/201111/${number}/`,
    sourceCondition: 'トヨタ認定中古車2011年11月改良型の当該グレード別車両情報。JC08モード、標準車両重量・定員を採用。',
  }
}

export const phase56Toyota2011MinivanGas4wdSpecs = {
  'alphard:1': [
    row('ALPHARD', '10072111', '240S', 'DBA-ANH20W', 4885, 1840, 1900, 8, 1880, 10.8),
    row('ALPHARD', '10072118', '240G', 'DBA-ANH25W', 4870, 1830, 1905, 7, 1960, 10.4),
    row('ALPHARD', '10072119', '240G', 'DBA-ANH25W', 4870, 1830, 1905, 8, 1950, 10.4),
    row('ALPHARD', '10072121', '350S Cパッケージ', 'DBA-GGH25W', 4885, 1840, 1915, 7, 2080, 9.1),
    row('ALPHARD', '10072123', '350S', 'DBA-GGH25W', 4885, 1840, 1915, 8, 2010, 9.1),
    row('ALPHARD', '10072128', '240X', 'DBA-ANH25W', 4870, 1830, 1905, 8, 1930, 10.4),
  ],
  'vellfire:0': [
    row('VELLFIRE', '10072075', '3.5Z Gエディション', 'DBA-GGH25W', 4885, 1840, 1915, 7, 2080, 9.1),
    row('VELLFIRE', '10072076', '3.5Z', 'DBA-GGH25W', 4885, 1840, 1915, 7, 2030, 9.1),
    row('VELLFIRE', '10072077', '3.5Z', 'DBA-GGH25W', 4885, 1840, 1915, 8, 2010, 9.1),
    row('VELLFIRE', '10072078', '2.4Z Gエディション', 'DBA-ANH25W', 4885, 1840, 1915, 7, 2010, 10.2),
    row('VELLFIRE', '10072079', '2.4Z', 'DBA-ANH25W', 4885, 1840, 1915, 7, 1960, 10.4),
    row('VELLFIRE', '10072080', '2.4Z', 'DBA-ANH25W', 4885, 1840, 1915, 8, 1950, 10.4),
    row('VELLFIRE', '10072082', '3.5V Lエディション', 'DBA-GGH25W', 4870, 1830, 1905, 7, 2100, 9.1),
    row('VELLFIRE', '10072083', '3.5V', 'DBA-GGH25W', 4870, 1830, 1905, 7, 2030, 9.1),
    row('VELLFIRE', '10072084', '3.5V サイドリフトアップシート装着車', 'DBA-GGH25W', 4870, 1830, 1905, 7, 2080, 9.1),
    row('VELLFIRE', '10072085', '2.4V', 'DBA-ANH25W', 4870, 1830, 1905, 7, 1960, 10.4),
    row('VELLFIRE', '10072086', '2.4V', 'DBA-ANH25W', 4870, 1830, 1905, 8, 1950, 10.4),
    row('VELLFIRE', '10072087', '2.4V サイドリフトアップシート装着車', 'DBA-ANH25W', 4870, 1830, 1905, 7, 2010, 10.2),
    row('VELLFIRE', '10072088', '2.4X', 'DBA-ANH25W', 4870, 1830, 1905, 8, 1930, 10.4),
    row('VELLFIRE', '10072089', '2.4X サイドリフトアップシート装着車', 'DBA-ANH25W', 4870, 1830, 1905, 7, 1990, 10.4),
  ],
}
