// April 2023 release / June sale BA1 catalog, page 3. Only eight columns
// with a distinct measured setup are added: X and S share the same NA
// measurements, while the turbo and ProPILOT rows differ in mass/engine.
const source = 'https://history.nissan.co.jp/ARCHIVES/PDF/ROOX/BA1/20230417/roox_specsheet.pdf#page=3'
const releaseSource = 'https://global.nissannews.com/ja-JP/releases/230417-01-j'
const row = (trim, drive, column, weight, turbo) => ({
  id: `nissan-202306-roox-phase38-${drive.toLowerCase()}-${column}`,
  grade: `2023年6月 ${trim}・${drive}・CVT・4人乗り（2023年4月発表、メーカーオプション非装着）`,
  code: drive === 'FF' ? (turbo ? '4AA-B45A' : '5AA-B44A') : (turbo ? '4AA-B48A' : '5AA-B47A'),
  length: 3395, width: 1475, height: drive === 'FF' ? 1780 : 1800,
  wheelbase: 2495, turningRadius: turbo ? 4.8 : 4.5,
  seats: 4, weight, drive,
  powertrain: `BR06 0.659L ガソリン${turbo ? 'ICターボ' : ''}＋SM21マイルドハイブリッド・CVT`,
  fuelEconomy: { cycle: 'WLTC', kmPerL: drive === 'FF' ? (turbo ? 19.2 : 20.9) : (turbo ? 17.5 : 19.0) },
  source, releaseSource,
  sourceColumn: `${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / ${column} / ${weight}kg / 2023 facelift standard`,
  sourceCondition: '2023年4月17日付の改良発表・2023年6月発売車。メーカーオプション非装着、WLTC総合値。',
})

export const phase38NissanRoox2023Specs = {
  'roox:0': [
    row('ハイウェイスターX', 'FF', 4, 960, false),
    row('ハイウェイスターX プロパイロットエディション', 'FF', 5, 980, false),
    row('ハイウェイスターGターボ', 'FF', 6, 990, true),
    row('ハイウェイスターGターボ プロパイロットエディション', 'FF', 7, 1010, true),
    row('ハイウェイスターX', '4WD', 4, 1020, false),
    row('ハイウェイスターX プロパイロットエディション', '4WD', 5, 1040, false),
    row('ハイウェイスターGターボ', '4WD', 6, 1040, true),
    row('ハイウェイスターGターボ プロパイロットエディション', '4WD', 7, 1060, true),
  ],
}
