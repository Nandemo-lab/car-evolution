// 2024年の90周年記念車は通常Xと同一の寸法・燃費だが、
// ヒーターとインテリジェントルームミラーが標準という独立装備。
const source = 'https://history.nissan.co.jp/ARCHIVES/PDF/KICKS/P15/20240516/kicks_90th_specsheet.pdf#page=2'
const equipmentSource = 'https://history.nissan.co.jp/ARCHIVES/PDF/KICKS/P15/20240516/kicks_90th_specsheet.pdf#page=1'
const releaseSource = 'https://global.nissannews.com/ja-JP/releases/240516-02-j'

const row = (drive, weight, economy) => ({
  id: `nissan-phase-r-kicks-202406-90th-${drive === 'FF' ? '2wd' : '4wd'}`,
  grade: `2024年6月 X${drive === '4WD' ? ' FOUR' : ''} 90周年記念車・e-POWER・${drive === 'FF' ? '2WD' : '4WD'}・5人乗り`,
  code: drive === 'FF' ? '6AA-RP15' : '6AA-SNP15',
  length: 4290, width: 1760, height: 1605, wheelbase: 2620,
  turningRadius: 5.1, seats: 5, weight, drive,
  powertrain: `HR12DE 1.198L 発電用レギュラーガソリン＋EM47駆動モーター${drive === '4WD' ? '＋MM48後輪モーター' : ''}・e-POWER`,
  tireSize: '205/55R17 91V', fuelEconomy: { cycle: 'WLTC', kmPerL: economy },
  source, equipmentSource, releaseSource,
  sourceTableColumn: `X${drive === '4WD' ? ' FOUR' : ''} 90周年記念車 / ${drive === 'FF' ? '2WD' : '4WD'} / ${drive === 'FF' ? '6AA-RP15' : '6AA-SNP15'} / 5 / 2024年6月`,
  sourceCondition: '90周年記念車専用カッパー装飾・ガンメタ17インチホイール。前席・ステアリングヒーター、寒冷地仕様、インテリジェントルームミラーが標準。重量・WLTCは当該特別仕様車の専用諸元表。',
})

export const phaseRNissanKicks202490thSpecs = {
  'kicks:0': [row('FF', 1360, 23.0), row('4WD', 1480, 19.2)],
}
