// July 2023 Smart Edition: the presence of EyeSight X distinguishes two
// published trims. SUBARU's individual grade pages do not state a tire size.
const grade = (catId, eyesX) => ({
  id: `subaru-202307-levorg-smart-${catId}`,
  grade: `2023年7月 Smart Edition（アイサイトX${eyesX ? '有' : '無'}）・1.8Lターボ・AWD・CVT・5人乗り`,
  code: '4BA-VN5', length: 4755, width: 1795, height: 1500,
  wheelbase: 2670, turningRadius: 5.5, seats: 5, weight: 1570,
  drive: '4WD', powertrain: 'CB18 1.795L 水平対向4気筒直噴ターボ・レギュラーガソリン・CVT',
  fuelEconomy: { cycle: 'JC08', kmPerL: 16.5 },
  source: `https://ucar.subaru.jp/php/catalog/grade.php?baitai=iphone&cat_id=${catId}`,
  sourceCondition: 'SUBARU公式認定U-Carの2023年7月個別グレード票。EyeSight Xの有無はグレード名で区別。タイヤサイズは当該個別票に記載がないため登録しない。JC08とWLTCは直接比較しない。',
})

export const phasePSubaruLevorg2023SmartSpecs = {
  'levorg:1': [grade(10149632, false), grade(10149633, true)],
}
