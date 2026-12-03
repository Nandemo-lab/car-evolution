// SUBARU official U-Car: the 2003 fourth-generation LEGACY launch.
// Touring Wagon and B4 rows retain transmission-specific output and weight.
const sourceCondition = 'SUBARU公式中古車の2003年発売型個別グレード。寸法・型式・重量・出力・駆動・変速機・最小回転半径を照合。10モード／10・15モードの複合表示は燃費値に転記しない。'

const wagon = (catalogId, name, height, weight, gearbox, engine) => ({
  id: `subaru-200305-legacy-wagon-${catalogId}`,
  grade: `2003年5月 Touring Wagon ${name}・${engine}・${gearbox}・フルタイム4WD・5人乗り`,
  code: 'TA-BP5', length: 4680, width: 1730, height, wheelbase: 2670,
  turningRadius: 5.4, seats: 5, weight, drive: '4WD',
  powertrain: `${engine}・${gearbox}`,
  source: `https://ucar.subaru.jp/php/catalog/grade.php?cat_id=${catalogId}`,
  sourceCondition,
})

const sedan = (catalogId, name, height, weight, gearbox, engine, code = 'TA-BL5') => ({
  id: `subaru-200306-legacy-b4-${catalogId}`,
  grade: `2003年6月 B4 ${name}・${engine}・${gearbox}・フルタイム4WD・5人乗り`,
  code, length: 4635, width: 1730, height, wheelbase: 2670,
  turningRadius: 5.4, seats: 5, weight, drive: '4WD',
  powertrain: `${engine}・${gearbox}`,
  source: `https://ucar.subaru.jp/php/catalog/grade.php?cat_id=${catalogId}`,
  sourceCondition,
})

const sohc = 'EJ20 1.994L SOHC 140ps レギュラーガソリン'
const dohc180 = 'EJ20 1.994L DOHC 180ps プレミアムガソリン'
const dohc190 = 'EJ20 1.994L DOHC 190ps プレミアムガソリン'
const turbo260 = 'EJ20 1.994L ターボ 260ps プレミアムガソリン'
const turbo280 = 'EJ20 1.994L ターボ 280ps プレミアムガソリン'

export const phase129SubaruLegacy2003Specs = {
  'legacy:3': [
    wagon('10004569', '2.0R', 1470, 1380, '4AT', dohc180),
    wagon('10004570', '2.0R', 1470, 1360, '5MT', dohc190),
    wagon('10004566', '2.0GT spec.B', 1475, 1480, '5AT', turbo260),
    wagon('10004568', '2.0GT カスタマイズエディション', 1470, 1410, '5AT', turbo260),
    wagon('10004564', '2.0GT', 1470, 1460, '5AT', turbo260),
    wagon('10004565', '2.0GT', 1470, 1430, '5MT', turbo280),
    sedan('10004579', '2.0i', 1425, 1330, '4AT', sohc, 'UA-BL5'),
    sedan('10004578', '2.0R', 1425, 1340, '5MT', dohc190),
    sedan('10004575', '2.0GT spec.B', 1435, 1460, '5AT', turbo260),
    sedan('10004573', '2.0GT', 1425, 1440, '5AT', turbo260),
    sedan('10004574', '2.0GT', 1425, 1410, '5MT', turbo280),
  ],
}
