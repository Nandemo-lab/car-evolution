// Manufacturer U-Car grade catalog pages fix each body (sedan versus wagon),
// release month, type, drive, and measurement. Their shared stock photos do
// not certify exterior appearance. Unverified fuel/radius fields stay absent.
export const phase13SubaruBodySpecs = {
  'legacy:0': [{
    id: 'subaru-199005-legacy-sedan-gt-4at-awd',
    grade: '1990年5月 Sedan GT 2.0Lターボ・4AT・4WD・5人乗り',
    code: 'E-BC5', length: 4510, width: 1690, height: 1395,
    wheelbase: 2580, seats: 5, weight: 1380, drive: '4WD',
    powertrain: 'EJ20 1.994L 水平対向4気筒ガソリンターボ・4AT（無鉛プレミアム）',
    source: 'https://ucar.subaru.jp/php/catalog/grade.php?cat_id=4501024',
  }],
  'legacy:1': [{
    id: 'subaru-199709-legacy-sedan-gt-4at-awd',
    grade: '1997年9月 Sedan GT 2.0Lターボ・4AT・4WD・5人乗り',
    code: 'E-BD5', length: 4605, width: 1695, height: 1405,
    wheelbase: 2630, turningRadius: 5.4, seats: 5, weight: 1410,
    drive: '4WD', powertrain: 'EJ20 1.994L ガソリンターボ・4AT（無鉛プレミアム）',
    fuelEconomy: { cycle: '10・15', kmPerL: 10.2 },
    source: 'https://ucar.subaru.jp/php/catalog/grade.php?cat_id=4501058',
  }],
  'legacy:3': [{
    id: 'subaru-200306-legacy-b4-20r-4at-awd',
    grade: '2003年6月 B4 2.0R 2.0L・4AT・4WD・5人乗り',
    code: 'TA-BL5', length: 4635, width: 1730, height: 1425,
    wheelbase: 2670, turningRadius: 5.4, seats: 5, weight: 1360,
    drive: '4WD', powertrain: 'EJ20 1.994L ガソリン・4AT（無鉛プレミアム）',
    fuelEconomy: { cycle: '10・15', kmPerL: 13.0 },
    source: 'https://ucar.subaru.jp/php/catalog/grade.php?cat_id=10004577',
  }],
  'legacy:4': [{
    id: 'subaru-200905-legacy-b4-25i-awd',
    grade: '2009年5月 B4 2.5i 2.5L・4WD・5人乗り',
    code: 'DBA-BM9', length: 4730, width: 1780, height: 1505,
    wheelbase: 2750, seats: 5, weight: 1440, drive: '4WD',
    powertrain: 'EJ25 2.457L 水平対向4気筒ガソリン（無鉛レギュラー）',
    source: 'https://ucar.subaru.jp/php/catalog/grade.php?cat_id=10055380',
  }],
  'forester:0': [{
    id: 'subaru-199702-forester-stb-turbo-awd',
    grade: '1997年2月 S/tb 2.0Lターボ・4WD・5人乗り',
    code: 'E-SF5', length: 4450, width: 1735, height: 1580,
    wheelbase: 2525, seats: 5, weight: 1380, drive: '4WD',
    powertrain: 'EJ20 1.994L 水平対向4気筒ガソリンターボ',
    source: 'https://ucar.subaru.jp/php/catalog/grade.php?cat_id=4501806',
  }],
}
