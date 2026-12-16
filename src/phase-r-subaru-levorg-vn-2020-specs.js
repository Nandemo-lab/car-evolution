// 2020年10月発売VN型レヴォーグ。個別公式グレード票からタイヤ・質量を区別。
const catalog = catId => `https://ucar.subaru.jp/php/catalog/grade.php?cat_id=${catId}`
const row = (catId, trim, weight, tires, economy) => ({
  id: `subaru-phase-r-levorg-vn-202010-${catId}`,
  grade: `2020年10月 ${trim}・1.8Lターボ・CVT・フルタイム4WD・5人乗り`,
  code: '4BA-VN5', length: 4755, width: 1795, height: 1500,
  wheelbase: 2670, turningRadius: 5.5, seats: 5, weight, drive: '4WD',
  powertrain: 'CB18 1.795L 水平対向4気筒直噴ターボ・レギュラーガソリン・CVT',
  tireSize: tires, fuelEconomy: { cycle: 'JC08', kmPerL: economy }, source: catalog(catId),
  sourceCondition: 'SUBARU公式U-Carの2020年10月発売個別票。17/18インチ、車両重量、JC08燃費を同じグレードで照合。JC08はWLTCと直接比較しない。画像は他グレード共通の場合がある。',
})

export const phaseRSubaruLevorgVn2020Specs = {
  'levorg:1': [
    row(10131441, 'GT EX', 1550, '215/50R17', 16.6),
    row(10131442, 'GT-H', 1570, '225/45R18', 16.5),
    row(10131445, 'STI Sport EX', 1580, '225/45R18', 16.5),
  ],
}
