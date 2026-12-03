// June 2026 P16 Nissan matrix: X+ columns 3 and 7. X+ FF has a distinct
// mass; the AWD row keeps its own grade identity for equipment selection.
const source = 'https://history.nissan.co.jp/ARCHIVES/PDF/KICKS/P16/20260617/kicks_specsheet.pdf#page=2'
const releaseSource = 'https://global.nissannews.com/ja-JP/releases/260617-01-j'
const row = ({ drive, weight, height, economy, column }) => ({
  id: `nissan-202606-kicks-xplus-${drive.toLowerCase()}`,
  grade: `2026年6月 X＋ ${drive === 'FF' ? '2WD' : 'e-4ORCE 4WD'}・5人乗り（メーカーオプション非装着）`,
  code: drive === 'FF' ? '6AA-P16' : '6AA-SNP16',
  length: 4365, width: 1800, height, wheelbase: 2655, turningRadius: 5.3,
  seats: 5, weight, drive,
  powertrain: `HR14DDe 1.433L 発電用レギュラーガソリンエンジン＋YM52前輪モーター${drive === 'FF' ? '' : '＋MM48後輪モーター'}・e-POWER`,
  fuelEconomy: { cycle: 'WLTC', kmPerL: economy }, source, releaseSource,
  sourceTableColumn: `X＋ / ${drive === 'FF' ? '2WD' : '4WD'} / ${drive === 'FF' ? '6AA-P16' : '6AA-SNP16'} / 5 / 2026 matrix column ${column}`,
  sourceCondition: `2026年6月発売時・標準重量。215/60R17。${drive === 'FF' ? 'メーカーオプションの組合せによりWLTC総合25.4km/Lとなる場合がある。' : 'メーカーオプションで車両重量が変わる場合がある。'}`,
})

export const phase68NissanKicksP16XplusSpecs = {
  'kicks:1': [
    row({ drive: 'FF', weight: 1450, height: 1615, economy: 25.7, column: 3 }),
    row({ drive: '4WD', weight: 1550, height: 1610, economy: 21.5, column: 7 }),
  ],
}
