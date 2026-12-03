// Distinct special edition grade configurations from Toyota's individual U-Car catalog.
// A base grade with the same numerical specification is intentionally not re-registered.
const row = (model, month, number, name, code, weight, economy, cycle) => {
  const is2012 = month === '201209'
  const isFour = code.endsWith('25W')
  const isV6 = code.includes('GGH')
  return {
    id: `toyota-${month}-${model.toLowerCase()}-special-${number}`,
    grade: `${month.slice(0, 4)}年${Number(month.slice(4))}月 ${name}・${isFour ? '4WD' : 'FF'}・7人乗り`,
    code, length: is2012 ? 4885 : 4865, width: 1840,
    height: isFour ? 1915 : 1900, wheelbase: 2950, turningRadius: 5.9,
    seats: 7, weight, drive: isFour ? '4WD' : 'FF',
    powertrain: isV6
      ? '2GR-FE 3.456L プレミアムガソリン・6 Super ECT'
      : '2AZ-FE 2.362L レギュラーガソリン・Super CVT-i',
    fuelEconomy: { cycle, kmPerL: economy },
    source: `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-${model}/${month}/${number}/`,
    sourceCondition: 'トヨタ認定中古車の個別グレード。標準車両重量、7人乗り、駆動、公式に記載された燃費モードを照合。',
  }
}

export const phase120ToyotaHeritageSpecialSpecs = {
  'alphard:1': [
    row('ALPHARD', '200906', '10055606', '350S プライムセレクション', 'DBA-GGH20W', 1960, 9.5, '10・15'),
    row('ALPHARD', '200906', '10055607', '350S プライムセレクション', 'DBA-GGH25W', 2040, 9.1, '10・15'),
    row('ALPHARD', '201209', '10078506', '350S タイプゴールド', 'DBA-GGH20W', 1960, 9.3, 'JC08'),
  ],
  'vellfire:0': [
    row('VELLFIRE', '200906', '10055600', '3.5Z プラチナムセレクション', 'DBA-GGH20W', 1960, 9.5, '10・15'),
    row('VELLFIRE', '200906', '10055601', '3.5Z プラチナムセレクション', 'DBA-GGH25W', 2040, 9.1, '10・15'),
    row('VELLFIRE', '200906', '10055602', '2.4Z プラチナムセレクション', 'DBA-ANH20W', 1900, 11.6, '10・15'),
    row('VELLFIRE', '200906', '10055603', '2.4Z プラチナムセレクション', 'DBA-ANH25W', 1970, 11.4, '10・15'),
  ],
}
