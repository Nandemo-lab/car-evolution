// Subaru official U-Car: February 1989 first-generation Touring Wagon grades.
// Transmission, air suspension and part-time 4WD change the exact catalog row.
const row = (catalogId, name, code, height, weight, gearbox, drive = 'フルタイム4WD') => {
  const engine = code === 'E-BF3' ? 'EJ18 1.820L' : 'EJ20 1.994L'
  return {
    id: `subaru-198902-legacy-wagon-${catalogId}`,
    grade: `1989年2月 Touring Wagon ${name}・${engine}・${gearbox}・${drive}・5人乗り`,
    code, length: 4600, width: 1690, height, wheelbase: 2580,
    turningRadius: 5.1, seats: 5, weight, drive: '4WD',
    powertrain: `${engine} ガソリン・${gearbox}`,
    source: `https://ucar.subaru.jp/php/catalog/grade.php?cat_id=${catalogId}`,
    sourceCondition: 'SUBARU公式中古車の1989年2月発売型個別グレード。車体・変速機・標準重量を照合。旧カタログの10モード／10・15モード複合表記は燃費値に転記しない。',
  }
}

export const phase121SubaruLegacy1989WagonSpecs = {
  'legacy:0': [
    row('4501567', 'VZ エアサス', 'E-BFA', 1490, 1370, '4AT'),
    row('4501575', 'VZ エアサス', 'E-BFA', 1490, 1330, '5MT'),
    row('4501571', 'VZ', 'E-BF5', 1500, 1310, '5MT'),
    row('4501573', 'VZ', 'E-BF5', 1500, 1350, '4AT'),
    row('4501574', 'Ti', 'E-BF3', 1470, 1240, '5MT'),
    row('4501591', 'Ti', 'E-BF3', 1470, 1280, '4AT'),
    row('4501569', 'TZ', 'E-BF5', 1470, 1280, '5MT'),
    row('4501576', 'Mi', 'E-BF3', 1470, 1250, '4AT'),
    row('4501599', 'Mi', 'E-BF3', 1470, 1210, '5MT', 'パートタイム4WD'),
  ],
}
