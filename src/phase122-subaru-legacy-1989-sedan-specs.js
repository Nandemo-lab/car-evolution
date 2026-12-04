// SUBARU official U-Car catalog: February 1989 first-generation LEGACY Sedan.
// The individual grade pages distinguish BC body, transmission, engine and drive.
const row = (catalogId, name, code, height, weight, gearbox, drive, radius = 5.1) => {
  const engine = code === 'E-BC2' || code === 'E-BC3' ? 'EJ18 1.820L' : 'EJ20 1.994L'
  const turbo = name === 'RS' ? ' ICターボ・プレミアムガソリン' : ''
  return {
    id: `subaru-198902-legacy-sedan-${catalogId}`,
    grade: `1989年2月 Sedan ${name}・${engine}${turbo}・${gearbox}・${drive}・5人乗り`,
    code, length: 4510, width: 1690, height, wheelbase: 2580,
    turningRadius: radius, seats: 5, weight,
    drive: drive === 'FF' ? 'FF' : '4WD',
    powertrain: `${engine}${turbo || ' レギュラーガソリン'}・${gearbox}`,
    source: `https://ucar.subaru.jp/php/catalog/grade.php?cat_id=${catalogId}`,
    sourceCondition: 'SUBARU公式中古車の1989年2月発売型の個別グレード。型式・車体寸法・駆動方式・変速機・標準重量を照合。旧カタログの10モード／10・15モード複合表記は燃費値に転記しない。',
  }
}

export const phase122SubaruLegacy1989SedanSpecs = {
  'legacy:0': [
    row('4501022', 'Vi', 'E-BC2', 1385, 1160, '4AT', 'FF'),
    row('4501051', 'Vi', 'E-BC2', 1385, 1110, '5MT', 'FF'),
    row('4501031', 'VZ', 'E-BC5', 1395, 1290, '4AT', 'フルタイム4WD'),
    row('4501043', 'VZ', 'E-BC4', 1385, 1210, '4AT', 'FF'),
    row('4501044', 'VZ', 'E-BC5', 1395, 1250, '5MT', 'フルタイム4WD'),
    row('4501053', 'VZ', 'E-BC4', 1385, 1170, '5MT', 'FF'),
    row('4501040', 'Ti', 'E-BC3', 1395, 1180, '5MT', 'フルタイム4WD'),
    row('4501041', 'Ti', 'E-BC3', 1395, 1220, '4AT', 'フルタイム4WD'),
    row('4501049', 'Ti', 'E-BC2', 1385, 1090, '5MT', 'FF'),
    row('4501050', 'Ti', 'E-BC2', 1385, 1140, '4AT', 'FF'),
    row('4501042', 'TZ', 'E-BC5', 1395, 1220, '5MT', 'フルタイム4WD'),
    row('4501057', 'TZ', 'E-BC5', 1395, 1260, '4AT', 'フルタイム4WD'),
    row('4501037', 'RS', 'E-BC5', 1395, 1290, '5MT', 'フルタイム4WD', 5.3),
    row('4501038', 'Mi', 'E-BC3', 1395, 1150, '5MT', 'パートタイム4WD'),
    row('4501039', 'Mi', 'E-BC3', 1395, 1190, '4AT', 'フルタイム4WD'),
    row('4501047', 'Mi', 'E-BC2', 1385, 1060, '5MT', 'FF'),
    row('4501048', 'Mi', 'E-BC2', 1385, 1110, '4AT', 'FF'),
  ],
}
