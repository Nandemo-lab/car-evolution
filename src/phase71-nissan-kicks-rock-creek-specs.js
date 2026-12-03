// August 2026 NMC catalogue: the ROCK CREEK 2WD/e-4ORCE columns are distinct
// exterior variants of X. Their 1430/1550kg figures are design values;
// actual carry-in registration mass is measured, and no WLTC is printed.
const source = 'https://www.autech.co.jp/sv/sf759000000373yo-att/p16_rockcreek_spec.pdf#page=1'
const row = (trim, code, drive, height, powertrain) => ({
  id: `nissan-202608-kicks-p16-rock-creek-${drive === 'FF' ? '2wd' : 'e4orce'}`,
  grade: `2026年8月 ROCK CREEK ${trim}・${drive === 'FF' ? '2WD' : '4WD'}・5人乗り（8月発表、12月23日発売予定、NMC持込み登録）`,
  code, length: 4365, width: 1800, height, wheelbase: 2655,
  turningRadius: 5.3, seats: 5, drive, powertrain, source,
  sourceTableColumn: `ROCK CREEK ${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 5 / August 2026 NMC design specification`,
  sourceCondition: 'NMC持込み登録。公表重量は設計値で登録時の実測値ではないため重量欄に登録しない。ROCK CREEK PDFはWLTC燃費非掲載。用品装着後の全高は現車で確認。',
})

export const phase71NissanKicksRockCreekSpecs = {
  'kicks:1': [
    row('標準', '6AA-P16', 'FF', 1615, 'HR14DDe 1.433L 発電用レギュラーガソリン＋YM52前輪モーター・e-POWER'),
    row('e-4ORCE', '6AA-SNP16', '4WD', 1610, 'HR14DDe 1.433L 発電用レギュラーガソリン＋YM52前輪／MM48後輪モーター・e-4ORCE'),
  ],
}
