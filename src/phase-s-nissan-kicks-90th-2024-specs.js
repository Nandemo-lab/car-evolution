// 日産90周年記念車の専用諸元と装備表。通常X/AUTECHとは分ける。
const source = 'https://history.nissan.co.jp/ARCHIVES/PDF/KICKS/P15/20240516/kicks_90th_specsheet.pdf#page=2'
const equipmentSource = 'https://history.nissan.co.jp/ARCHIVES/PDF/KICKS/P15/20240516/kicks_90th_specsheet.pdf#page=1'
const releaseSource = 'https://global.nissannews.com/ja-JP/releases/240516-02-j'

const row = (drive, weight, economy) => ({
  id: `nissan-phase-s-202406-kicks-90th-${drive === 'FF' ? '2wd' : '4wd'}`,
  grade: `2024年6月 X${drive === '4WD' ? ' FOUR' : ''} 90周年記念（90th Anniversary）・${drive === 'FF' ? '2WD' : '4WD'}・5人乗り`,
  code: drive === 'FF' ? '6AA-RP15' : '6AA-SNP15',
  length: 4290, width: 1760, height: 1605, wheelbase: 2620,
  turningRadius: 5.1, seats: 5, weight, drive,
  powertrain: `HR12DE 1.198L 発電用ガソリン＋EM47前輪モーター${drive === '4WD' ? '＋MM48後輪モーター' : ''}・e-POWER`,
  fuelEconomy: { cycle: 'WLTC', kmPerL: economy }, tireSize: '205/55R17 91V',
  source, equipmentSource, releaseSource,
  sourceTableColumn: `X${drive === '4WD' ? ' FOUR' : ''} 90周年記念 / ${drive === 'FF' ? '2WD' : '4WD'} / ${drive === 'FF' ? '6AA-RP15' : '6AA-SNP15'} / 5 / 2024年6月`,
  sourceCondition: '90周年専用17インチカンチレバーアルミホイールと寒冷地仕様を専用装備表で確認。寸法・燃費は90周年専用諸元表の列であり、通常Xと数値が同じでも装備条件は異なる。',
})

export const phaseSNissanKicks90th2024Specs = {
  'kicks:0': [row('FF', 1360, 23.0), row('4WD', 1480, 19.2)],
}
