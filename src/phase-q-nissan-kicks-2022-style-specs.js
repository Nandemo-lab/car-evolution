// Nissan's July 2022 facelift introduced Style Edition as a separate trim.
// The official dimensions and fuel table groups trim columns by drivetrain;
// the dedicated equipment list and launch release establish the distinction.
const source = 'https://history.nissan.co.jp/ARCHIVES/PDF/KICKS/P15/20220719/kicks_specsheet.pdf#page=2'
const equipmentSource = 'https://history.nissan.co.jp/ARCHIVES/PDF/KICKS/P15/20220719/kicks_specsheet.pdf#page=1'
const releaseSource = 'https://global.nissannews.com/ja-JP/releases/release-78c2698d60c264e7844a86167e21c15f-220719-01-j'

const row = (drive, weight, economy) => ({
  id: `nissan-202207-kicks-p15-style-${drive === 'FF' ? '2wd' : '4wd'}`,
  grade: `2022年7月 X${drive === '4WD' ? ' FOUR' : ''} スタイルエディション・${drive === 'FF' ? '2WD' : '4WD'}・5人乗り（メーカーオプション非装着）`,
  code: drive === 'FF' ? '6AA-RP15' : '6AA-SNP15',
  length: 4290, width: 1760, height: 1605, wheelbase: 2620,
  turningRadius: 5.1, seats: 5, weight, drive,
  powertrain: `HR12DE 1.198L 発電用ガソリン＋EM47モーター${drive === '4WD' ? '＋MM48後輪モーター' : ''}・e-POWER`,
  fuelEconomy: { cycle: 'WLTC', kmPerL: economy },
  source, equipmentSource, releaseSource,
  sourceTableColumn: `X${drive === '4WD' ? ' FOUR' : ''} スタイルエディション / ${drive === 'FF' ? '2WD' : '4WD'} / ${drive === 'FF' ? '6AA-RP15' : '6AA-SNP15'} / 5 / 2022年7月`,
  sourceCondition: '専用ダーククローム調グリル、ブラウン内装、LEDリヤコンビランプ一体型フィニッシャーはメーカー公式発売資料による。重量とWLTCは主要諸元表の駆動方式ごとの共通値。実車のメーカーオプション装着状況を確認。',
})

export const phaseQNissanKicks2022StyleSpecs = {
  'kicks:0': [row('FF', 1360, 23.0), row('4WD', 1480, 19.2)],
}
