// July 2022 P15 facelift: second-generation e-POWER, first e-POWER 4WD.
// The manufacturer table groups trim names, so register one X per drive.
const source = 'https://history.nissan.co.jp/ARCHIVES/PDF/KICKS/P15/20220719/kicks_specsheet.pdf#page=2'
const releaseSource = 'https://global.nissannews.com/ja-JP/releases/220719-01-j'
const row = ({ drive, code, weight, economy }) => ({
  id: `nissan-202207-kicks-p15-x-${drive === 'FF' ? '2wd' : '4wd'}`,
  grade: `2022年7月 X${drive === '4WD' ? ' FOUR' : ''} 第2世代e-POWER・${drive === 'FF' ? '2WD' : '4WD'}・5人乗り（改良発売、メーカーオプション非装着）`,
  code, length: 4290, width: 1760, height: 1605, wheelbase: 2620,
  turningRadius: 5.1, seats: 5, weight, drive,
  powertrain: `HR12DE 1.198L 発電用レギュラーガソリン＋EM47 駆動モーター${drive === '4WD' ? '＋MM48 後輪モーター' : ''}・e-POWER シリーズ式`,
  fuelEconomy: { cycle: 'WLTC', kmPerL: economy }, source, releaseSource,
  sourceTableColumn: `X${drive === '4WD' ? ' FOUR' : ''} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 5 / July 2022 X group`,
  sourceCondition: `2022年7月改良のX。車両重量${weight}kg、車両総重量${weight + 275}kg、タンク${drive === 'FF' ? 41 : 35}L。専用外装のAUTECHは含めない。`,
})

export const phase78NissanKicksP152022XSpecs = {
  'kicks:0': [
    row({ drive: 'FF', code: '6AA-RP15', weight: 1360, economy: 23.0 }),
    row({ drive: '4WD', code: '6AA-SNP15', weight: 1480, economy: 19.2 }),
  ],
}
