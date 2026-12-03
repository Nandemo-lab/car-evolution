// Subaru's U-Car individual grade sheets distinguish the SJ trim, body
// height, transmission and JC08 cycle for each dated configuration.
const source = (id, mobile = false) => `https://ucar.subaru.jp/php/catalog/grade.php?${mobile ? 'baitai=iphone&' : ''}cat_id=${id}`
const row = (id, month, trim, length, height, weight, gearbox, economy, mobile = false) => ({
  id: `subaru-phase38-forester-sj-${id}`,
  grade: `${month} ${trim}・2.0L自然吸気・${gearbox}・4WD・5人乗り`,
  code: 'DBA-SJ5', length, width: 1795, height, wheelbase: 2640,
  turningRadius: 5.3, seats: 5, weight, drive: '4WD',
  powertrain: `FB20 1.995L ガソリン・${gearbox}`,
  fuelEconomy: { cycle: 'JC08', kmPerL: economy }, source: source(id, mobile),
  sourceCondition: 'SUBARU公式U-Carの対象月・個別グレード。JC08欄を採用し、10・15モードと混在させない。',
})

export const phase38SubaruForesterSjSpecs = {
  'forester:3': [
    row(10079762, '2012年11月', '2.0i-L', 4595, 1695, 1480, 'CVT', 15.2, true),
    row(10094330, '2014年11月', '2.0i-L', 4595, 1715, 1440, '6MT', 13.4, true),
    row(10100330, '2015年11月', '2.0i', 4610, 1715, 1450, '6MT', 13.4, true),
    row(10100341, '2015年11月', 'X-BREAK', 4610, 1735, 1510, 'CVT', 16.0),
    row(10100343, '2015年11月', 'S-Limited', 4595, 1715, 1510, 'CVT', 16.0),
  ],
}
