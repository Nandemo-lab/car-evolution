// 2020年e-BOXER Advanceの18インチ装備・重量を同年Touringと区別する。
const row = (id, grade, height, weight, tire, sourceId, condition) => ({
  id: `subaru-phase-s-202010-forester-${id}`,
  grade: `2020年10月 フォレスター ${grade} 2.0L e-BOXER・AWD・CVT・5人乗り`,
  code: '5AA-SKE', length: 4625, width: 1815, height,
  wheelbase: 2670, turningRadius: 5.4, seats: 5, weight,
  drive: 'AWD', powertrain: 'FB20 1.995L ガソリン＋モーター・e-BOXER・CVT',
  fuelEconomy: { cycle: 'JC08', kmPerL: 18.6 }, tireSize: tire,
  source: `https://ucar.subaru.jp/php/catalog/grade.php?cat_id=${sourceId}`,
  sourceCondition: condition,
})

export const phaseSSubaruForester2020HybridSpecs = {
  'forester:4': [
    row('advance', 'Advance', 1715, 1640, '225/55R18', 10132245,
      '同年Touring比で20kg重い1640kg、18インチ。2018年Advanceと同型式でも装備・年式を照合する。'),
  ],
}
