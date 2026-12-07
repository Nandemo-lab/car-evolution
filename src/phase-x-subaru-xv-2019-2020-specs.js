// 2019年e-BOXER追加と2020年1.6L廉価仕様の個別諸元。
const base = (id, month, grade, code, weight, engine, economy, tire, sourceId, condition) => ({
  id: `subaru-phase-x-xv-${id}`,
  grade: `${month} SUBARU XV ${grade}・AWD・CVT・5人乗り`,
  code, length: 4465, width: 1800, height: 1550, wheelbase: 2670,
  turningRadius: 5.4, seats: 5, weight, drive: 'AWD', powertrain: engine,
  fuelEconomy: { cycle: 'JC08', kmPerL: economy }, tireSize: tire,
  source: `https://ucar.subaru.jp/php/catalog/grade.php?cat_id=${sourceId}`,
  releaseSource: 'https://www.subaru.co.jp/press/news/2019_10_10_7797/',
  sourceCondition: `SUBARU公式U-Car ${month}の個別グレード表。${condition} メーカー発表の2019年11月e-BOXER追加・2020年初頭1.6i販売時期を参照。`,
})

export const phaseXSubaruXv20192020Specs = {
  'crosstrek:1': [
    base('201911-20el', '2019年11月', '2.0e-L EyeSight 2.0L e-BOXER', '5AA-GTE', 1530,
      'FB20 1.995L ガソリン＋モーター・CVT', 19.2, '225/60R17', 10126000,
      'Advanceおよび2.0e-Sの18インチ・1550kgとは異なる17インチ・1530kg。'),
    base('202001-16il', '2020年1月', '1.6i-L EyeSight 1.6L', 'DBA-GT3', 1410,
      'FB16 1.599L ガソリン・CVT', 15.8, '225/60R17', 10127607,
      '2018年型1.6i-LのJC08 16.2km/Lを当該2020年型へ転用しない。'),
    base('202001-16i', '2020年1月', '1.6i EyeSight 1.6L', 'DBA-GT3', 1410,
      'FB16 1.599L ガソリン・CVT', 15.8, '225/60R17', 10127603,
      '1.6i-Lと同じ重量・燃費でも内装や装備条件が異なる廉価グレード。'),
  ],
}
