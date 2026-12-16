// 同じGP系でも2015年改良後のガソリン、特別仕様、ハイブリッドを区別する。
const row = (id, month, grade, code, weight, economy, sourceId, condition, hybrid = false) => ({
  id: `subaru-phase-v-xv-gp-${id}`,
  grade: `${month} SUBARU XV${hybrid ? ' Hybrid' : ''} ${grade}・AWD・CVT・5人乗り`,
  code, length: 4450, width: 1780, height: 1550, wheelbase: 2640,
  turningRadius: 5.3, seats: 5, weight, drive: 'AWD',
  powertrain: hybrid ? 'FB20 1.995L ガソリン＋モーター・CVT（マイルドハイブリッド）' : 'FB20 1.995L ガソリン・CVT',
  fuelEconomy: { cycle: 'JC08', kmPerL: economy }, tireSize: '225/55R17',
  source: `https://ucar.subaru.jp/php/catalog/grade.php?cat_id=${sourceId}`,
  sourceCondition: `SUBARU公式U-Car ${month}の個別グレード表。${condition} カタログ写真は他グレード共通のため装備の根拠にしない。`,
})

export const phaseVSubaruXvGp2015Specs = {
  'crosstrek:0': [
    row('201510-20i-eyesight', '2015年10月', '2.0i EyeSight', 'DBA-GP7', 1390, 16.2, 10100337,
      '2.0i-L EyeSightの1410kgと混同しない。内装や装着オプションは現車確認。'),
    row('201605-20i-eyesight-proud', '2016年5月', '2.0i EyeSight Proud Edition', 'DBA-GP7', 1400, 16.2, 10103593,
      'Proud Editionは通常2.0i EyeSightより10kg重い。HID標準など装備差を個別確認。'),
    row('201510-hybrid-20il-eyesight', '2015年10月', '2.0i-L EyeSight', 'DAA-GPE', 1520, 20.4, 10100336,
      '同年Hybrid 2.0i EyeSightの1510kgより10kg重い。ガソリンGP7と比較する際は燃費測定条件を区別。', true),
  ],
}
