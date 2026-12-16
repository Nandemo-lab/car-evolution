// Nissan's 2022/7 specification sheet lists X and the Two-Tone Interior
// Edition in the same drivetrain columns. Interior trim is a separate grade;
// mechanical figures below apply to the stated no-option configuration only.
const source = 'https://history.nissan.co.jp/ARCHIVES/PDF/KICKS/P15/20220719/kicks_specsheet.pdf#page=2'
const equipmentSource = 'https://history.nissan.co.jp/ARCHIVES/PDF/KICKS/P15/20220719/kicks_specsheet.pdf#page=1'

const row = (drive, weight, economy) => ({
  id: `nissan-202207-kicks-p15-two-tone-${drive === 'FF' ? '2wd' : '4wd'}`,
  grade: `2022年7月 X${drive === '4WD' ? ' FOUR' : ''} ツートーンインテリアエディション・${drive === 'FF' ? '2WD' : '4WD'}・5人乗り（メーカーオプション非装着）`,
  code: drive === 'FF' ? '6AA-RP15' : '6AA-SNP15',
  length: 4290, width: 1760, height: 1605, wheelbase: 2620,
  turningRadius: 5.1, seats: 5, weight, drive,
  powertrain: `HR12DE 1.198L 発電用ガソリン＋EM47モーター${drive === '4WD' ? '＋MM48後輪モーター' : ''}・e-POWER`,
  fuelEconomy: { cycle: 'WLTC', kmPerL: economy },
  source, equipmentSource,
  sourceTableColumn: `X${drive === '4WD' ? ' FOUR' : ''} ツートーンインテリアエディション / ${drive === 'FF' ? '2WD' : '4WD'} / ${drive === 'FF' ? '6AA-RP15' : '6AA-SNP15'} / 5 / 2022年7月`,
  sourceCondition: '日産2022年7月主要諸元表のXツートーンインテリアエディション列と駆動方式別の共通値。X、スタイルエディションと機械諸元が同じでも内装グレードは別。現車の色・装備・メーカーオプションを照合する。',
})

export const phaseRNissanKicks2022TwoToneSpecs = {
  'kicks:0': [row('FF', 1360, 23.0), row('4WD', 1480, 19.2)],
}
