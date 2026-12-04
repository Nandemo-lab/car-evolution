// Exact Toyota U-Car catalog grades from January 2014. The two 8-seat X
// variants and the two 7-seat X variants share the published body, mass,
// engine and JC08 conditions. Tire fields are omitted: the Voxy U-Car
// entries do not provide them, even though a period brochure does.
const row = (model, seats, catalogId) => ({
  id: `toyota-201401-${model}-x-ff-${seats}`,
  grade: `2014年1月 X ガソリン FF・${seats}人乗り（発売時仕様）`,
  code: 'DBA-ZRR80G', length: 4695, width: 1695, height: 1825,
  wheelbase: 2850, turningRadius: 5.5, seats, weight: 1570, drive: 'FF',
  powertrain: '3ZR-FAE 1.986L レギュラーガソリン・Super CVT-i',
  fuelEconomy: { cycle: 'JC08', kmPerL: 16.0 },
  source: `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-${model.toUpperCase()}/201401/${catalogId}/`,
  sourceCondition: '2014年1月発売のX・ガソリンFF・指定定員。オプション・用品・中古車の実燃費、タイヤ、支払総額は個別車両で確認。',
})

export const phase141Toyota2014NoahVoxyXSeats = {
  'noah:2': [row('noah', 7, '10086707')],
  'voxy:2': [row('voxy', 7, '10086697'), row('voxy', 8, '10086699')],
}
