// SUBARU official U-Car: May 2006 fourth-generation LEGACY grade matrix.
// Rows already registered by earlier phases are deliberately omitted. The
// legacy test-cycle field is not copied because the source combines 10-mode
// and 10・15-mode wording in one label.
const sourceCondition = 'SUBARU公式中古車の2006年5月発売型個別グレード。寸法・型式・重量・出力・駆動・変速機・タイヤ・最小回転半径を照合。燃費欄は10モード／10・15モードの複合表示のため転記しない。'
const releaseSource = 'https://www.subaru.co.jp/news/archives/06_04_06/06_05_24.html'

const engines = {
  i: 'EJ20 1.994L SOHC 140ps レギュラーガソリン',
  r180: 'EJ20 1.994L DOHC 180ps プレミアムガソリン',
  r190: 'EJ20 1.994L DOHC 190ps プレミアムガソリン',
  gt260: 'EJ20 1.994L DOHCターボ 260ps プレミアムガソリン',
  gt280: 'EJ20 1.994L DOHCターボ 280ps プレミアムガソリン',
  ez30: 'EZ30 2.999L DOHC 250ps プレミアムガソリン',
  ej25: 'EJ25 2.457L SOHC 177ps レギュラーガソリン',
}

const row = ({ catalogId, body, name, code, dimensions, weight, gearbox, engine, tire }) => ({
  id: `subaru-200605-legacy-matrix-${catalogId}`,
  grade: `2006年5月 ${body} ${name}・${engine}・${gearbox}・フルタイム4WD・5人乗り`,
  code,
  length: dimensions[0], width: dimensions[1], height: dimensions[2],
  wheelbase: 2670, turningRadius: 5.4, seats: 5, weight, drive: '4WD',
  powertrain: `${engine}・${gearbox}`,
  tireSize: tire,
  source: `https://ucar.subaru.jp/php/catalog/grade.php?cat_id=${catalogId}`,
  releaseSource,
  sourceCondition,
})

const wagon = (catalogId, name, weight, gearbox, engine, tire = '215/45R17', height = 1470, code = 'CBA-BP5') => row({
  catalogId, body: 'Touring Wagon', name, code,
  dimensions: [4680, 1730, height], weight, gearbox, engine, tire,
})

const sedan = (catalogId, name, weight, gearbox, engine, tire = '215/45R17', height = 1425, code = 'CBA-BL5') => row({
  catalogId, body: 'B4', name, code,
  dimensions: [4635, 1730, height], weight, gearbox, engine, tire,
})

const outback = (catalogId, name, code, weight, engine) => row({
  catalogId, body: 'Outback', name, code,
  dimensions: [4730, 1770, 1545], weight, gearbox: code === 'DBA-BPE' ? '5AT' : '4AT', engine, tire: '215/55R17',
})

export const phase134SubaruLegacy2006MatrixSpecs = {
  'legacy:3': [
    wagon('10033919', '2.0i', 1370, '4AT', engines.i, '205/55R16'),
    wagon('10053346', '2.0i B-SPORT', 1380, '4AT', engines.i, '205/55R16'),
    wagon('10053347', '2.0i B-SPORT', 1360, '5MT', engines.i, '205/55R16'),
    wagon('10053344', '2.0R B-SPORT', 1410, '4AT', engines.r180),
    wagon('10053345', '2.0R B-SPORT', 1390, '5MT', engines.r190, '215/45R17', 1470, 'TA-BP5'),
    wagon('10033917', '2.0R', 1380, '5MT', engines.r190, '215/45R17', 1470, 'TA-BP5'),
    wagon('10033918', '2.0R', 1400, '4AT', engines.r180, '215/45R17', 1470, 'TA-BP5'),
    wagon('10033929', '2.0GT spec.B', 1500, '5AT', engines.gt260, '215/45R18', 1475),
    wagon('10033927', '2.0GT', 1480, '5AT', engines.gt260),
    wagon('10033922', '3.0R', 1490, '5AT', engines.ez30, '215/45R17', 1470, 'DBA-BPE'),
    wagon('10033925', '3.0R spec.B', 1500, '6MT', engines.ez30, '215/45R18', 1475, 'DBA-BPE'),

    sedan('10033907', '3.0R spec.B', 1480, '6MT', engines.ez30, '215/45R18', 1435, 'DBA-BLE'),
    sedan('10033908', '3.0R spec.B', 1490, '5AT', engines.ez30, '215/45R18', 1435, 'DBA-BLE'),
    sedan('10033906', '3.0R', 1470, '5AT', engines.ez30, '215/45R17', 1425, 'DBA-BLE'),
    sedan('10053342', '2.0i B-SPORT', 1360, '4AT', engines.i, '205/55R16'),
    sedan('10053343', '2.0i B-SPORT', 1340, '5MT', engines.i, '205/55R16'),
    sedan('10033911', '2.0i', 1350, '4AT', engines.i, '205/55R16'),
    sedan('10053340', '2.0R B-SPORT', 1390, '4AT', engines.r180, '215/45R17', 1425, 'TA-BL5'),
    sedan('10053341', '2.0R B-SPORT', 1370, '5MT', engines.r190, '215/45R17', 1425, 'TA-BL5'),
    sedan('10033913', '2.0R', 1360, '5MT', engines.r190, '215/45R17', 1425, 'TA-BL5'),
    sedan('10033914', '2.0R', 1380, '4AT', engines.r180, '215/45R17', 1425, 'TA-BL5'),
    sedan('10033915', '2.0GT spec.B', 1480, '5AT', engines.gt260, '215/45R18', 1435),
    sedan('10033910', '2.0GT', 1460, '5AT', engines.gt260),

    outback('10033903', '3.0R', 'DBA-BPE', 1520, engines.ez30),
    outback('10033904', '2.5i L.L.Bean Edition', 'DBA-BP9', 1440, engines.ej25),
  ],
}
