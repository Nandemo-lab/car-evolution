// SUBARU official U-Car: May 2001 third-generation LEGACY Touring Wagon/B4.
// Numerically identical trim rows are represented once; transmission and
// engine-output differences remain separate exact-grade choices.
const sourceCondition = 'SUBARU公式中古車の2001年5月発売型個別グレード。寸法・型式・重量・出力・駆動・変速機・最小回転半径を照合。10モード／10・15モードの複合表示は燃費値に転記しない。'

const wagon = (catalogId, name, code, weight, gearbox, engine, radius) => ({
  id: `subaru-200105-legacy-wagon-${catalogId}`,
  grade: `2001年5月 Touring Wagon ${name}・${engine}・${gearbox}・フルタイム4WD・5人乗り`,
  code, length: 4680, width: 1695, height: 1485, wheelbase: 2650,
  turningRadius: radius, seats: 5, weight, drive: '4WD',
  powertrain: `${engine}・${gearbox}`,
  source: `https://ucar.subaru.jp/php/catalog/grade.php?cat_id=${catalogId}`,
  sourceCondition,
})

const sedan = (catalogId, name, weight, gearbox, engine, radius) => ({
  id: `subaru-200105-legacy-b4-${catalogId}`,
  grade: `2001年5月 B4 ${name}・${engine}・${gearbox}・フルタイム4WD・5人乗り`,
  code: 'TA-BE5', length: 4605, width: 1695, height: 1410, wheelbase: 2650,
  turningRadius: radius, seats: 5, weight, drive: '4WD',
  powertrain: `${engine}・${gearbox}`,
  source: `https://ucar.subaru.jp/php/catalog/grade.php?cat_id=${catalogId}`,
  sourceCondition,
})

const sohc = 'EJ20 1.994L SOHC 137ps レギュラーガソリン'
const dohc = 'EJ20 1.994L DOHC 155ps プレミアムガソリン'
const turbo260 = 'EJ20 1.994L ツインターボ 260ps プレミアムガソリン'
const turbo280 = 'EJ20 1.994L ツインターボ 280ps プレミアムガソリン'
const ej25 = 'EJ25 2.457L DOHC 170ps プレミアムガソリン'

export const phase128SubaruLegacy2001Specs = {
  'legacy:2': [
    wagon('4502450', 'ブライトン', 'TA-BH5', 1430, '4AT', sohc, 5.4),
    wagon('4502451', 'TX-S', 'TA-BH5', 1410, '4AT', sohc, 5.4),
    wagon('4502452', 'TX-S', 'TA-BH5', 1390, '5MT', sohc, 5.4),
    wagon('4502448', 'TSタイプR', 'TA-BH5', 1470, '4AT', dohc, 5.4),
    wagon('4502449', 'TSタイプR', 'TA-BH5', 1450, '5MT', dohc, 5.4),
    wagon('4502444', 'GT-B E-tuneII', 'TA-BH5', 1520, '4AT', turbo260, 5.6),
    wagon('4502445', 'GT-B E-tuneII', 'TA-BH5', 1500, '5MT', turbo280, 5.6),
    wagon('4502446', 'GT', 'TA-BH5', 1510, '4AT', turbo260, 5.6),
    wagon('4502447', '250S', 'TA-BH9', 1470, '4AT', ej25, 5.6),
    sedan('4502440', 'RSタイプB', 1410, '4AT', dohc, 5.4),
    sedan('4502441', 'RSタイプB', 1390, '5MT', dohc, 5.4),
    sedan('4502437', 'RSK', 1480, '4AT', turbo260, 5.6),
  ],
}
