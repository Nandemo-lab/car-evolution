// GU型2024年の駆動方式・装備・ストロングHEV非EXを個別の公式表で固定。
const press = 'https://www.subaru.co.jp/news/2024_12_05_160746/'
const table = 'https://scdam.subaru.jp/20241108/20241108171116crosstrek_specifications.pdf#page=1'
const row = (id, month, grade, code, weight, drive, engine, fuel, tire, sourceId, condition) => ({
  id: `subaru-phase-aa-${id}`,
  grade: `${month} CROSSTREK ${grade}・${drive === 'FF' ? 'FWD' : 'AWD'}・CVT・5人乗り`,
  code, length: 4480, width: 1800, height: 1575,
  wheelbase: 2670, turningRadius: 5.4, seats: 5, weight, drive,
  powertrain: engine, fuelEconomy: { cycle: 'WLTC', kmPerL: fuel }, tireSize: tire,
  source: `https://ucar.subaru.jp/php/catalog/grade.php?cat_id=${sourceId}`,
  fuelEconomySource: table,
  sourceCondition: `SUBARU公式U-Car ${month}個別グレード表と2024年11月公式諸元表の駆動・グレード列（標準仕様）。${condition} オプション装着時の括弧内重量は転記しない。`,
})

export const phaseAASubaruCrosstrekGu2024Specs = {
  'crosstrek:2': [
    row('202409-limited-ff', '2024年9月', 'Limited 2.0L e-BOXER', '5AA-GUD', 1560, 'FF',
      'FB20 1.995L ガソリン＋モーター・e-BOXER・CVT', 16.4, '225/55R18', 10154627,
      '同年Limited AWDの1610kg、Touring FWDの1550kgと区別。'),
    row('202409-touring-awd', '2024年9月', 'Touring 2.0L e-BOXER', '5AA-GUE', 1600, 'AWD',
      'FB20 1.995L ガソリン＋モーター・e-BOXER・CVT', 15.8, '225/60R17', 10154633,
      '同年Limited AWDの18インチ・1610kgと区別。'),
    {
      ...row('202412-premium-shev', '2024年12月', 'Premium S:HEV 2.5L', '5AA-GUF', 1660, 'AWD',
        'FB25 2.498L ガソリン＋2モーター・ストロングハイブリッド・CVT', 18.9, '225/55R18', 10155518,
        'アイサイトXはEXの装備であり非EXへ転記しない。'),
      releaseSource: press,
    },
  ],
}
