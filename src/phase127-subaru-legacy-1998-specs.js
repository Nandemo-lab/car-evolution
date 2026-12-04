// SUBARU official U-Car: the June/December 1998 third-generation LEGACY
// transition. Each row is tied to one Touring Wagon or B4 grade page.
const verifiedSourceCondition = 'SUBARU公式中古車の個別グレード。寸法・型式・重量・出力・駆動・変速機・最小回転半径を照合。10モード／10・15モードの複合表示は燃費値に転記しない。'

const wagon = (catalogId, name, code, height, weight, gearbox, engine, radius) => ({
  id: `subaru-199806-legacy-wagon-${catalogId}`,
  grade: `1998年6月 Touring Wagon ${name}・${engine}・${gearbox}・フルタイム4WD・5人乗り`,
  code, length: 4680, width: 1695, height, wheelbase: 2650,
  turningRadius: radius, seats: 5, weight, drive: '4WD',
  powertrain: `${engine}・${gearbox}`,
  source: `https://ucar.subaru.jp/php/catalog/grade.php?cat_id=${catalogId}`,
  sourceCondition: verifiedSourceCondition,
})

const sedan = (catalogId, name, weight, gearbox, engine, radius) => ({
  id: `subaru-199812-legacy-b4-${catalogId}`,
  grade: `1998年12月 B4 ${name}・${engine}・${gearbox}・フルタイム4WD・5人乗り`,
  code: 'GF-BE5', length: 4605, width: 1695, height: 1410, wheelbase: 2650,
  turningRadius: radius, seats: 5, weight, drive: '4WD',
  powertrain: `${engine}・${gearbox}`,
  source: `https://ucar.subaru.jp/php/catalog/grade.php?cat_id=${catalogId}`,
  sourceCondition: verifiedSourceCondition,
})

const sohc = 'EJ20 1.994L SOHC 137ps レギュラーガソリン'
const dohc = 'EJ20 1.994L DOHC 155ps プレミアムガソリン'
const turbo260 = 'EJ20 1.994L ツインターボ 260ps プレミアムガソリン'
const turbo280 = 'EJ20 1.994L ツインターボ 280ps プレミアムガソリン'
const ej25 = 'EJ25 2.457L DOHC 167ps プレミアムガソリン'

export const phase127SubaruLegacy1998Specs = {
  'legacy:2': [
    wagon('10003182', 'ブライトン', 'GF-BH5', 1515, 1400, '4AT', sohc, 5.3),
    wagon('4501651', 'TX', 'GF-BH5', 1515, 1390, '4AT', sohc, 5.3),
    wagon('10003180', 'TSタイプR', 'GF-BH5', 1515, 1440, '4AT', dohc, 5.3),
    wagon('10003181', 'TSタイプR', 'GF-BH5', 1515, 1420, '5MT', dohc, 5.3),
    wagon('4501625', 'GT-VDC', 'GF-BH5', 1485, 1510, '4AT', turbo260, 5.6),
    wagon('4501654', '250T-B', 'GF-BH9', 1515, 1460, '4AT', ej25, 5.4),
    wagon('4501608', '250T EPサス', 'GF-BHC', 1495, 1460, '4AT', ej25, 5.3),
    wagon('4501583', '250T', 'GF-BH9', 1515, 1450, '4AT', ej25, 5.3),
    sedan('4501474', 'RSK', 1440, '5MT', turbo280, 5.6),
    sedan('4501476', 'RS', 1390, '4AT', dohc, 5.4),
    sedan('4501477', 'RS', 1370, '5MT', dohc, 5.4),
  ],
}
