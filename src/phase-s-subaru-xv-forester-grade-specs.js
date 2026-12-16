// Subaru U-Car の個別グレード表で発売年月と型式を固定する。
// GT系XVの2017/2020年改良前後を比較。
const xv = (id, grade, code, length, weight, engine, fuel, tire, sourceId, condition) => ({
  id: `subaru-phase-s-${id}`, grade, code,
  length, width: 1800, height: 1550, wheelbase: 2670,
  turningRadius: 5.4, seats: 5, weight, drive: 'AWD',
  powertrain: `${engine} ガソリン・CVT`,
  fuelEconomy: { cycle: 'JC08', kmPerL: fuel }, tireSize: tire,
  source: `https://ucar.subaru.jp/php/catalog/grade.php?cat_id=${sourceId}`,
  sourceCondition: condition,
})

export const phaseSSubaruXvForesterGradeSpecs = {
  'crosstrek:1': [
    xv('201705-xv-16i-awd', '2017年5月 SUBARU XV 1.6i EyeSight・AWD・CVT・5人乗り', 'DBA-GT3', 4465, 1410, 'FB16 1.599L', 16.2, '225/60R17', 10109293,
      '発売時の1.6iは1.6i-Lと同じ車体・燃費でも、本革巻きステアリングなし、プライバシーガラスはオプション。写真でグレードを推定せず現車装備を確認。'),
    xv('202010-xv-16i-awd', '2020年10月 SUBARU XV 1.6i EyeSight・AWD・CVT・5人乗り', '3BA-GT3', 4485, 1410, 'FB16 1.599L', 15.8, '225/60R17', 10131020,
      '2020年改良で車体長4485mm、型式3BA-GT3、JC08モード15.8km/L。2017年発売時の4465mm、DBA-GT3、16.2km/Lと混同しない。'),
    xv('202010-xv-16il-awd', '2020年10月 SUBARU XV 1.6i-L EyeSight・AWD・CVT・5人乗り', '3BA-GT3', 4485, 1410, 'FB16 1.599L', 15.8, '225/60R17', 10131023,
      '2020年改良の1.6i-L。X-MODE・プライバシーガラスは標準、本革巻きステアリングとパワーシートはオプション。1.6iとの装備差は現車で照合。'),
    xv('202010-xv-20es-awd', '2020年10月 SUBARU XV 2.0e-S EyeSight e-BOXER・AWD・CVT・5人乗り', '5AA-GTE', 4485, 1550, 'FB20 1.995L＋モーター・e-BOXER', 19.2, '225/55R18', 10131121,
      '2.0e-Lの1530kg・17インチに対し2.0e-Sは1550kg・18インチ、パワーシート標準。JC08モード値でWLTC値に読み替えない。'),
  ],
}
