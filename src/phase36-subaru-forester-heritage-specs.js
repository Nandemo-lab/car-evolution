// Individual Subaru U-Car grade pages fix the year, transmission, type code,
// engine, dimensions and weight. Their fuel label combines two legacy cycles,
// so fuel economy is omitted instead of choosing an unverified cycle.
const source = id => `https://ucar.subaru.jp/php/catalog/grade.php?cat_id=${id}`
const condition = 'SUBARU公式U-Carの個別グレード。燃費欄の10モード／10・15モードを単一サイクルとみなさず未掲載。'
const row = (id, month, trim, code, height, weight, gearbox, radius = 5.4) => ({
  id: `subaru-phase36-forester-${id}`,
  grade: `${month} ${trim}・2.0L自然吸気・${gearbox}・4WD・5人乗り`,
  code, length: code.endsWith('SF5') ? 4450 : 4485, width: 1735, height,
  wheelbase: 2525, turningRadius: radius, seats: 5, weight, drive: '4WD',
  powertrain: `EJ20 1.994L ガソリン・${gearbox}`,
  source: source(id), sourceCondition: condition,
})

export const phase36SubaruForesterHeritageSpecs = {
  'forester:0': [
    row(4501803, '1998年1月', 'S/20', 'E-SF5', 1595, 1300, '5MT'),
    row(4501792, '1998年9月', 'C/20', 'GF-SF5', 1595, 1350, '4AT'),
  ],
  'forester:1': [
    row(10026042, '2005年1月', '2.0XS', 'CBA-SG5', 1590, 1370, '5MT'),
  ],
}
