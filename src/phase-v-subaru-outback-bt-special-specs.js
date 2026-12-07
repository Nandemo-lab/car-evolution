// BT型アウトバックの改良後・限定仕様。2021年型に安全装備差を遡及させない。
const row = (id, month, grade, sourceId, releaseSource, condition) => ({
  id: `subaru-phase-v-outback-bt-${id}`,
  grade: `${month} Outback ${grade}・1.8Lターボ・AWD・CVT・5人乗り`,
  code: '4BA-BT5', length: 4870, width: 1875, height: 1675,
  wheelbase: 2745, turningRadius: 5.5, seats: 5, weight: 1690,
  drive: 'AWD', powertrain: 'CB18 1.795L ガソリン直噴ターボ・CVT',
  fuelEconomy: { cycle: 'JC08', kmPerL: 15.8 }, tireSize: '225/60R18',
  source: `https://ucar.subaru.jp/php/catalog/grade.php?cat_id=${sourceId}`,
  releaseSource,
  sourceCondition: `SUBARU公式U-Car ${month}の個別グレード表。${condition} 公式発表の専用装備・限定条件は2021年型へ遡及しない。`,
})

export const phaseVSubaruOutbackBtSpecialSpecs = {
  'legacy:6': [
    row('202309-active-black', '2023年9月', 'Limited EX Active × Black', 10150399,
      'https://www.subaru.co.jp/news/2023_09_07_145107/',
      '広角単眼カメラ追加の改良後。撥水シートは専用だがサンルーフとハーマンカードンはメーカーオプション。'),
    row('202410-30th-anniversary', '2024年10月', '30th Anniversary', 10156585,
      'https://www.subaru.co.jp/news/2024_10_24_122621/',
      'Limited EXをベースとする30周年記念特別仕様。装備・販売条件は当該仕様を確認。'),
  ],
}
