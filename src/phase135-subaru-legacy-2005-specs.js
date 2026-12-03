// SUBARU official U-Car: May 2005 fourth-generation LEGACY C-type update.
// Each row is a transmission-specific official grade. The historical fuel-
// economy field is deliberately not copied because it is not comparable with
// current WLTC figures used by purchase-cost tools.
const sourceCondition = 'SUBARU公式中古車の2005年5月発売型個別グレード。寸法・型式・重量・出力・指定燃料・駆動・変速機・タイヤ・最小回転半径を照合。旧10モード／10・15モード燃費はWLTCと混同しないため転記しない。'
const releaseSource = 'https://www.subaru.co.jp/news/archives/05_04_06/05_05_24_1.html'

const engines = {
  i: 'EJ20 1.994L SOHC 140ps レギュラーガソリン',
  r180: 'EJ20 1.994L DOHC 180ps プレミアムガソリン',
  r190: 'EJ20 1.994L DOHC 190ps プレミアムガソリン',
  gt260: 'EJ20 1.994L DOHCターボ 260ps プレミアムガソリン',
  gt280: 'EJ20 1.994L DOHCターボ 280ps プレミアムガソリン',
  ez30: 'EZ30 2.999L DOHC 250ps プレミアムガソリン',
}

const row = ({ catalogId, body, name, code, height, weight, gearbox, engine, tire }) => ({
  id: `subaru-200505-legacy-${catalogId}`,
  grade: `2005年5月 ${body} ${name}・${engine}・${gearbox}・フルタイム4WD・5人乗り`,
  code,
  length: body === 'B4' ? 4635 : 4680,
  width: 1730,
  height,
  wheelbase: 2670,
  turningRadius: 5.4,
  seats: 5,
  weight,
  drive: '4WD',
  powertrain: `${engine}・${gearbox}`,
  tireSize: tire,
  source: `https://ucar.subaru.jp/php/catalog/grade.php?cat_id=${catalogId}`,
  releaseSource,
  sourceCondition,
})

const wagon = (catalogId, name, height, weight, gearbox, engine, tire, code) => row({
  catalogId, body: 'Touring Wagon', name, height, weight, gearbox, engine, tire, code,
})
const sedan = (catalogId, name, height, weight, gearbox, engine, tire, code) => row({
  catalogId, body: 'B4', name, height, weight, gearbox, engine, tire, code,
})

export const phase135SubaruLegacy2005Specs = {
  'legacy:3': [
    wagon('10027938', '3.0R spec.B', 1475, 1500, '5AT', engines.ez30, '215/45R18', 'CBA-BPE'),
    wagon('10027949', '3.0R spec.B', 1475, 1490, '6MT', engines.ez30, '215/45R18', 'CBA-BPE'),
    wagon('10027951', '3.0R ADA', 1470, 1540, '5AT', engines.ez30, '215/45R17', 'CBA-BPE'),
    wagon('10027929', '3.0R', 1470, 1480, '5AT', engines.ez30, '215/45R17', 'CBA-BPE'),
    wagon('10027969', '2.0i Casual Edition', 1470, 1360, '4AT', engines.i, '205/55R16', 'CBA-BP5'),
    wagon('10027970', '2.0i Casual Edition', 1470, 1340, '5MT', engines.i, '205/55R16', 'CBA-BP5'),
    wagon('10027985', '2.0i B-SPORT', 1470, 1370, '4AT', engines.i, '205/55R16', 'CBA-BP5'),
    wagon('10027966', '2.0i', 1470, 1360, '4AT', engines.i, '205/55R16', 'CBA-BP5'),
    wagon('10027967', '2.0i', 1470, 1340, '5MT', engines.i, '205/55R16', 'CBA-BP5'),
    wagon('10027983', '2.0R B-SPORT', 1470, 1400, '4AT', engines.r180, '215/45R17', 'TA-BP5'),
    wagon('10027963', '2.0R', 1470, 1390, '4AT', engines.r180, '215/45R17', 'TA-BP5'),
    wagon('10027964', '2.0R', 1470, 1370, '5MT', engines.r190, '215/45R17', 'TA-BP5'),
    wagon('10027958', '2.0GT spec.B', 1475, 1480, '5AT', engines.gt260, '215/45R18', 'TA-BP5'),
    wagon('10027960', '2.0GT spec.B', 1475, 1450, '5MT', engines.gt280, '215/45R18', 'TA-BP5'),
    wagon('10027982', '2.0GT-II', 1470, 1410, '5AT', engines.gt260, '215/45R17', 'TA-BP5'),
    wagon('10027953', '2.0GT', 1470, 1460, '5AT', engines.gt260, '215/45R17', 'TA-BP5'),
    wagon('10027954', '2.0GT', 1470, 1430, '5MT', engines.gt280, '215/45R17', 'TA-BP5'),

    sedan('10027930', '3.0R spec.B', 1435, 1480, '5AT', engines.ez30, '215/45R18', 'CBA-BLE'),
    sedan('10027932', '3.0R spec.B', 1435, 1470, '6MT', engines.ez30, '215/45R18', 'CBA-BLE'),
    sedan('10027925', '3.0R', 1425, 1460, '5AT', engines.ez30, '215/45R17', 'CBA-BLE'),
    sedan('10027988', '2.0i B-SPORT', 1425, 1350, '4AT', engines.i, '205/55R16', 'CBA-BL5'),
    sedan('10027961', '2.0i', 1425, 1340, '4AT', engines.i, '205/55R16', 'CBA-BL5'),
    sedan('10027962', '2.0i', 1425, 1320, '5MT', engines.i, '205/55R16', 'CBA-BL5'),
    sedan('10027987', '2.0R B-SPORT', 1425, 1380, '4AT', engines.r180, '215/45R17', 'TA-BL5'),
    sedan('10027957', '2.0R', 1425, 1370, '4AT', engines.r180, '215/45R17', 'TA-BL5'),
    sedan('10027959', '2.0R', 1425, 1350, '5MT', engines.r190, '215/45R17', 'TA-BL5'),
    sedan('10027952', '2.0GT spec.B', 1435, 1460, '5AT', engines.gt260, '215/45R18', 'TA-BL5'),
    sedan('10027955', '2.0GT spec.B', 1435, 1430, '5MT', engines.gt280, '215/45R18', 'TA-BL5'),
    sedan('10027937', '2.0GT', 1425, 1440, '5AT', engines.gt260, '215/45R17', 'TA-BL5'),
    sedan('10027950', '2.0GT', 1425, 1410, '5MT', engines.gt280, '215/45R17', 'TA-BL5'),
  ],
}
