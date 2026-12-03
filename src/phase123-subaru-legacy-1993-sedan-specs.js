// SUBARU official U-Car catalog: October 1993 second-generation LEGACY Sedan.
// Each source is a grade-specific catalog page, not the model-level summary.
const row = (catalogId, name, code, height, weight, gearbox, drive, engine, radius) => ({
  id: `subaru-199310-legacy-sedan-${catalogId}`,
  grade: `1993年10月 Sedan ${name}・${engine}・${gearbox}・${drive}・5人乗り`,
  code, length: 4595, width: 1695, height, wheelbase: 2630,
  turningRadius: radius, seats: 5, weight,
  drive: drive === 'FF' ? 'FF' : '4WD',
  powertrain: `${engine}・${gearbox}`,
  source: `https://ucar.subaru.jp/php/catalog/grade.php?cat_id=${catalogId}`,
  sourceCondition: 'SUBARU公式中古車の1993年10月発売型個別グレード。型式・寸法・重量・駆動・変速機・エンジン・最小回転半径を照合。旧カタログの10モード／10・15モード複合表示は燃費値に転記しない。',
})

const sohc = 'EJ20 1.994L SOHC 125ps レギュラーガソリン'
const dohc = 'EJ20 1.994L DOHC 150ps レギュラーガソリン'
const turbo = 'EJ20 1.994L ツインターボ 250ps プレミアムガソリン'

export const phase123SubaruLegacy1993SedanSpecs = {
  'legacy:1': [
    row('4502074', 'ブライトン', 'E-BD4', 1405, 1190, '4AT', 'FF', sohc, 5.3),
    row('4502085', 'ブライトン', 'E-BD5', 1405, 1250, '4AT', 'フルタイム4WD', sohc, 5.3),
    row('4502070', 'TX', 'E-BD4', 1405, 1130, '5MT', 'FF', sohc, 5.3),
    row('4502072', 'TX', 'E-BD4', 1405, 1180, '4AT', 'FF', sohc, 5.3),
    row('4502082', 'TX', 'E-BD5', 1405, 1210, '5MT', 'フルタイム4WD', sohc, 5.3),
    row('4502077', 'TS タイプR', 'E-BD4', 1405, 1170, '5MT', 'FF', dohc, 5.3),
    row('4502079', 'TS タイプR', 'E-BD4', 1405, 1210, '4AT', 'FF', dohc, 5.3),
    row('4502089', 'TS タイプR', 'E-BD5', 1405, 1250, '5MT', 'フルタイム4WD', dohc, 5.3),
    row('4502090', 'TS タイプR', 'E-BD5', 1405, 1280, '4AT', 'フルタイム4WD', dohc, 5.3),
    row('4502092', 'RS', 'E-BD5', 1385, 1330, '5MT', 'フルタイム4WD', turbo, 5.5),
    row('4502093', 'RS', 'E-BD5', 1385, 1370, '4AT', 'フルタイム4WD', turbo, 5.5),
    row('4502091', 'GT', 'E-BD5', 1405, 1370, '4AT', 'フルタイム4WD', turbo, 5.4),
  ],
}
