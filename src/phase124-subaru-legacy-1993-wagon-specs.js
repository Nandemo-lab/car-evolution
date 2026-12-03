// SUBARU official U-Car catalog: October 1993 second-generation LEGACY Touring Wagon.
// Grade-specific catalog pages distinguish the 2.2L and air-suspension versions.
const row = (catalogId, name, code, weight, gearbox, drive, engine) => ({
  id: `subaru-199310-legacy-wagon-${catalogId}`,
  grade: `1993年10月 Touring Wagon ${name}・${engine}・${gearbox}・${drive}・5人乗り`,
  code, length: 4670, width: 1695, height: 1490, wheelbase: 2630,
  turningRadius: code === 'E-BG5' && name === 'GT' ? 5.4 : 5.3,
  seats: 5, weight, drive: drive === 'FF' ? 'FF' : '4WD',
  powertrain: `${engine}・${gearbox}`,
  source: `https://ucar.subaru.jp/php/catalog/grade.php?cat_id=${catalogId}`,
  sourceCondition: 'SUBARU公式中古車の1993年10月発売型個別グレード。型式・車体寸法・標準重量・変速機・駆動・最小回転半径を照合。旧カタログの10モード／10・15モード複合表記は燃費値に転記しない。',
})

const sohc = 'EJ20 1.994L SOHC 125ps レギュラーガソリン'
const sohc220 = 'EJ20 2.212L SOHC 135ps レギュラーガソリン'
const dohc = 'EJ20 1.994L DOHC 150ps レギュラーガソリン'
const turbo = 'EJ20 1.994L ツインターボ 250ps プレミアムガソリン'

export const phase124SubaruLegacy1993WagonSpecs = {
  'legacy:1': [
    row('4502076', 'ブライトン エアサス', 'E-BGA', 1310, '4AT', 'フルタイム4WD', sohc),
    row('4502080', 'ブライトン220 エアサス', 'E-BGB', 1330, '4AT', 'フルタイム4WD', sohc220),
    row('4502081', 'ブライトン220', 'E-BG7', 1320, '4AT', 'フルタイム4WD', sohc220),
    row('4502078', 'ブライトン', 'E-BG5', 1310, '4AT', 'フルタイム4WD', sohc),
    row('4502083', 'ブライトン', 'E-BG4', 1240, '4AT', 'FF', sohc),
    row('4502073', 'TX', 'E-BG5', 1270, '5MT', 'フルタイム4WD', sohc),
    row('4502086', 'TX', 'E-BG4', 1230, '4AT', 'FF', sohc),
    row('4502087', 'TX', 'E-BG4', 1190, '5MT', 'FF', sohc),
    row('4502066', 'TSタイプR', 'E-BG5', 1330, '4AT', 'フルタイム4WD', dohc),
    row('4502067', 'TSタイプR', 'E-BG5', 1300, '5MT', 'フルタイム4WD', dohc),
    row('4502062', 'GT', 'E-BG5', 1420, '4AT', 'フルタイム4WD', turbo),
  ],
}
