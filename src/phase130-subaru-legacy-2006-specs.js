// SUBARU official U-Car: May 2006 fourth-generation LEGACY major update.
// Each row is a transmission-specific official grade; fuel economy is not
// copied because the archive labels the legacy test cycle ambiguously.
const sourceCondition = 'SUBARU公式中古車の2006年5月発売型個別グレード。寸法・型式・重量・出力・駆動・変速機・最小回転半径を照合。10モード／10・15モードの複合表示は燃費値に転記しない。'

const wagon = (catalogId, name, height, weight, gearbox, output) => ({
  id: `subaru-200605-legacy-wagon-${catalogId}`,
  grade: `2006年5月 Touring Wagon ${name}・EJ20 1.994L ${output}・${gearbox}・フルタイム4WD・5人乗り`,
  code: 'CBA-BP5', length: 4680, width: 1730, height, wheelbase: 2670,
  turningRadius: 5.4, seats: 5, weight, drive: '4WD',
  powertrain: `EJ20 1.994L ${output}・${gearbox}`,
  source: `https://ucar.subaru.jp/php/catalog/grade.php?cat_id=${catalogId}`,
  releaseSource: 'https://www.subaru.co.jp/news/archives/06_04_06/06_05_24.html',
  sourceCondition,
})

const sedan = (catalogId, name, height, weight, gearbox, output) => ({
  id: `subaru-200605-legacy-b4-${catalogId}`,
  grade: `2006年5月 B4 ${name}・EJ20 1.994L ${output}・${gearbox}・フルタイム4WD・5人乗り`,
  code: 'CBA-BL5', length: 4635, width: 1730, height, wheelbase: 2670,
  turningRadius: 5.4, seats: 5, weight, drive: '4WD',
  powertrain: `EJ20 1.994L ${output}・${gearbox}`,
  source: `https://ucar.subaru.jp/php/catalog/grade.php?cat_id=${catalogId}`,
  releaseSource: 'https://www.subaru.co.jp/news/archives/06_04_06/06_05_24.html',
  sourceCondition,
})

const na140 = 'SOHC 140ps レギュラーガソリン'
const turbo280 = 'DOHCターボ 280ps プレミアムガソリン'

export const phase130SubaruLegacy2006Specs = {
  'legacy:3': [
    wagon('10033920', '2.0i', 1470, 1350, '5MT', na140),
    wagon('10033926', '2.0GT', 1470, 1450, '5MT', turbo280),
    sedan('10033909', '2.0i', 1425, 1330, '5MT', na140),
    sedan('10033912', '2.0GT', 1425, 1430, '5MT', turbo280),
    sedan('10033916', '2.0GT spec.B', 1435, 1480, '6MT', turbo280),
  ],
}
