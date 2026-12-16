// SUBARU individual U-Car grade catalogues for the 2025 special editions and
// 2026 Limited Black FWD. The 2026 Black AWD catalogue reports the same mass
// as FWD despite the different type; it is held out pending reconciliation.
const source = id => `https://ucar.subaru.jp/php/catalog/grade.php?cat_id=${id}`

const row = (id, variant, date, trim, drive, weight) => ({
  id: `subaru-${date.replace('年', '').replace('月', '')}-crosstrek-${variant}`,
  grade: `${date} ${trim}・2.0L e-BOXER・${drive}・CVT・5人乗り`,
  code: drive === 'FF' ? '5AA-GUD' : '5AA-GUE',
  length: 4480, width: 1800, height: 1575, wheelbase: 2670,
  turningRadius: 5.4, seats: 5, weight, drive,
  powertrain: 'FB20 1.995L ガソリン＋モーター e-BOXER・リニアトロニック',
  source: source(id),
  sourceCondition: 'SUBARU個別グレード諸元の型式・車重・タイヤを確認。U-Car表にWLTC値がないため燃費は未登録。',
})

export const phasePSubaruCrosstrekSpecialSpecs = {
  'crosstrek:2': [
    row(10157005, 'sunblaze-ff', '2025年3月', 'Limited Sunblaze Edition', 'FF', 1560),
    row(10157006, 'sunblaze-awd', '2025年3月', 'Limited Sunblaze Edition', '4WD', 1610),
    row(10159006, 'style-ff', '2025年7月', 'Limited Style Edition', 'FF', 1570),
    row(10159012, 'style-awd', '2025年7月', 'Limited Style Edition', '4WD', 1610),
    row(10162796, 'black-ff', '2026年4月', 'Limited Black', 'FF', 1560),
  ],
}
