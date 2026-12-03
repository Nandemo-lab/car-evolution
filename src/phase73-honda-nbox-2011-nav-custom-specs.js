// Honda 2011 launch N BOX, archive ending November 2012. Angle brackets
// apply to the N BOX navigation preparation option only; Custom is unbracketed.
const source = 'https://www.honda.co.jp/auto-archive/nbox/2012/webcatalog/spec/pdf/PDF_Nbox_spec.pdf#page=1'
const releaseSource = 'https://global.honda/jp/news/2011/4111130-nbox.html'
export const phase73HondaNbox2011NavCustomSpecs = {
  'n-box:0': [
    ...[
      ['nbox-gl-nav-ff', 'N BOX G・Lパッケージ', 'FF', 'DBA-JF1', 1780, 940, 22.2, 4.5, 'ナビ装着用スペシャルパッケージ装着'],
      ['nbox-gl-nav-4wd', 'N BOX G・Lパッケージ', '4WD', 'DBA-JF2', 1800, 1000, 20.8, 4.7, 'ナビ装着用スペシャルパッケージ装着'],
      ['custom-gl-ff', 'N BOX Custom G・Lパッケージ', 'FF', 'DBA-JF1', 1780, 960, 22.0, 4.5, '主要諸元の標準値'],
      ['custom-gl-4wd', 'N BOX Custom G・Lパッケージ', '4WD', 'DBA-JF2', 1800, 1010, 20.6, 4.7, '主要諸元の標準値'],
    ].map(([variant, trim, drive, code, height, weight, economy, radius, condition]) => ({
      id: `honda-201111-${variant}-phase73`,
      grade: `2011年11月 ${trim}・${drive}・CVT・4人乗り（2012年11月終売時・${condition}）`,
      code, length: 3395, width: 1475, height, wheelbase: 2520,
      turningRadius: radius, seats: 4, weight, drive,
      powertrain: 'S07A 0.658L 自然吸気ガソリン・CVT',
      fuelEconomy: { cycle: 'JC08', kmPerL: economy }, source, releaseSource,
      sourceTableColumn: `${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / ${condition} / ${height}mm / ${weight}kg / JC08 ${economy.toFixed(1)}`,
    })),
  ],
}
