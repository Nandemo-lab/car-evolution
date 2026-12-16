// GP系XVを発売月・安全装備・特別仕様で分離。GT系への読み替えを防ぐ。
const row = (id, month, grade, weight, economy, sourceId, condition, hybrid = false) => ({
  id: `subaru-phase-u-xv-gp-${id}`,
  grade: `${month} SUBARU XV${hybrid ? ' Hybrid' : ''} ${grade}・AWD・CVT・5人乗り`,
  code: hybrid ? 'DAA-GPE' : 'DBA-GP7',
  length: 4450, width: 1780, height: 1550, wheelbase: 2640,
  turningRadius: 5.3, seats: 5, weight, drive: 'AWD',
  powertrain: hybrid ? 'FB20 1.995L ガソリン＋モーター・CVT（マイルドハイブリッド）' : 'FB20 1.995L ガソリン・CVT',
  fuelEconomy: { cycle: 'JC08', kmPerL: economy }, tireSize: '225/55R17',
  source: `https://ucar.subaru.jp/php/catalog/grade.php?cat_id=${sourceId}`,
  sourceCondition: `SUBARU公式U-Car ${month}の個別グレード表。${condition} 写真は他グレード共通のため外観や装着品の証拠にしない。`,
})

export const phaseUSubaruXvGpGradeSpecs = {
  'crosstrek:0': [
    row('201210-20i', '2012年10月', '2.0i', 1380, 15.8, 10078720,
      '同年の2.0i-L EyeSightより10kg軽いベース車。現車のEyeSight装着確認を優先。'),
    row('201210-20il-eyesight', '2012年10月', '2.0i-L EyeSight', 1390, 15.8, 10078722,
      '2.0i-L同型式・同重量でもEyeSight有無は別条件。衝突支援装備を型式だけで判定しない。'),
    row('201412-popstar', '2014年12月', '2.0i-L EyeSight POP STAR', 1430, 16.0, 10094326,
      '特別仕様POP STARは同系の2.0i-L EyeSightと車両重量が異なる。'),
    row('201510-20il-eyesight', '2015年10月', '2.0i-L EyeSight', 1410, 16.2, 10100339,
      '2012年発売時の1390kg・JC08 15.8km/Lから改良後の条件へ変化。'),
    row('201510-hybrid-20i-eyesight', '2015年10月', '2.0i EyeSight', 1510, 20.4, 10100334,
      'GP7ガソリン車とは型式DAA-GPEと燃費が異なる。', true),
  ],
}
