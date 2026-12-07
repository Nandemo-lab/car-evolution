// BT型の2022年小改良、2023年広角単眼カメラ、2024年特別仕様を発売年月ごとに区別。
const revisions = {
  2022: 'https://www.subaru.co.jp/news/2022_09_08_111846/',
  2023: 'https://www.subaru.co.jp/news/2023_09_07_145107/',
  2024: 'https://www.subaru.co.jp/news/2024_09_06_163340/',
}

const row = (id, month, grade, catId, height, weight, releaseSource, condition) => ({
  id: `subaru-phase-ab-outback-bt-${id}`,
  grade: `${month} レガシィ アウトバック ${grade}・1.8Lターボ・AWD・CVT・5人乗り`,
  code: '4BA-BT5', length: 4870, width: 1875, height,
  wheelbase: 2745, turningRadius: 5.5, seats: 5, weight,
  drive: 'AWD', powertrain: 'CB18 1.795L ガソリン直噴ターボ・CVT',
  fuelEconomy: { cycle: 'JC08', kmPerL: 15.8 }, tireSize: '225/60R18',
  source: `https://ucar.subaru.jp/php/catalog/grade.php?cat_id=${catId}`,
  releaseSource,
  sourceCondition: `SUBARU公式U-Car ${month}${grade}個別表。${condition} 発売年月を固定し、旧年型に新装備を遡及しない。JC08とWLTCを直接比較しない。`,
})

export const phaseABSubaruOutbackBt2022To2024Specs = {
  'legacy:6': [
    row('202209-limited-ex', '2022年9月', 'Limited EX', 10145058, 1675, 1690, revisions[2022],
      '一部改良で車幅灯・尾灯とOFFのスイッチ位置を分離。2023年以降の広角単眼カメラは未搭載。'),
    row('202209-xbreak-ex', '2022年9月', 'X-BREAK EX', 10145059, 1670, 1680, revisions[2022],
      'Limited EXの1675mm・1690kgとは全高と車両重量が異なる。'),
    row('202309-limited-ex', '2023年9月', 'Limited EX', 10150397, 1675, 1690, revisions[2023],
      '改良で広角単眼カメラを追加。2022年9月型と安全装備を区別。'),
    row('202409-black-selection', '2024年9月', 'Black Selection', 10154573, 1675, 1690, revisions[2024],
      'Limited EXをベースとした特別仕様。専用黒加飾を通常Limitedに適用しない。'),
  ],
}
