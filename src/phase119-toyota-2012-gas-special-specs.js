// September 2012 premium-seat and Type Gold gasoline grade configurations.
// Each row is tied to its individual Toyota certified U-Car specification.
const grade = (model, number, name, code, length, width, height, seats, weight, economy) => ({
  id: `toyota-201209-${model.toLowerCase()}-gas-special-${number}`,
  grade: `2012年9月 ${name}・${code.endsWith('25W') ? '4WD' : 'FF'}・${seats}人乗り`,
  code, length, width, height, wheelbase: 2950,
  turningRadius: length === 4870 ? 5.7 : 5.9,
  seats, weight, drive: code.endsWith('25W') ? '4WD' : 'FF',
  powertrain: code.includes('GGH')
    ? '2GR-FE 3.456L プレミアムガソリン・6 Super ECT'
    : '2AZ-FE 2.362L レギュラーガソリン・Super CVT-i',
  fuelEconomy: { cycle: 'JC08', kmPerL: economy },
  source: `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-${model}/201209/${number}/`,
  sourceCondition: 'トヨタ認定中古車2012年9月発売型の個別諸元。駆動、7人乗り、標準車両重量とJC08モードを固定。',
})

export const phase119Toyota2012GasSpecialSpecs = {
  'alphard:1': [
    grade('ALPHARD', '10078503', '350G プレミアムシートパッケージ', 'DBA-GGH20W', 4870, 1830, 1890, 7, 2040, 9.2),
    grade('ALPHARD', '10078504', '350G プレミアムシートパッケージ', 'DBA-GGH25W', 4870, 1830, 1905, 7, 2110, 8.9),
    grade('ALPHARD', '10078508', '350S タイプゴールド', 'DBA-GGH25W', 4885, 1840, 1915, 7, 2040, 9.1),
    grade('ALPHARD', '10078511', '240S タイプゴールド', 'DBA-ANH20W', 4885, 1840, 1900, 7, 1900, 10.8),
    grade('ALPHARD', '10078512', '240S タイプゴールド', 'DBA-ANH25W', 4885, 1840, 1915, 7, 1970, 10.4),
  ],
  'vellfire:0': [
    grade('VELLFIRE', '10078534', '3.5V プレミアムシートエディション', 'DBA-GGH20W', 4870, 1830, 1890, 7, 2040, 9.2),
    grade('VELLFIRE', '10078537', '3.5V プレミアムシートエディション', 'DBA-GGH25W', 4870, 1830, 1905, 7, 2110, 8.9),
  ],
}
