// Honda 2015-02 N-BOX naturally aspirated G・L / Custom G・L.
// Parenthesized weight is the sliding rear-seat factory option, not base car.
const source = 'https://www.honda.co.jp/auto-archive/nbox/2015-10/webcatalog/performance/spec/pdf/spec_nbox.pdf#page=1'
const releaseSource = 'https://global.honda/jp/news/2015/4150205-n-box.html'
export const phase72HondaNbox2015NaSlideSpecs = {
  'n-box:0': [
    ...[
      ['nbox-gl-ff', 'N-BOX G・Lパッケージ', 'FF', 'DBA-JF1', 1780, 960, 25.6, 4.5],
      ['nbox-gl-4wd', 'N-BOX G・Lパッケージ', '4WD', 'DBA-JF2', 1800, 1010, 23.6, 4.7],
      ['custom-gl-ff', 'N-BOX Custom G・Lパッケージ', 'FF', 'DBA-JF1', 1780, 970, 25.6, 4.5],
      ['custom-gl-4wd', 'N-BOX Custom G・Lパッケージ', '4WD', 'DBA-JF2', 1800, 1020, 23.6, 4.7],
    ].map(([variant, trim, drive, code, height, weight, economy, radius]) => ({
      id: `honda-201502-${variant}-slide-phase72`,
      grade: `2015年2月 ${trim}・自然吸気・${drive}・CVT・4人乗り（スライドリアシート装着）`,
      code, length: 3395, width: 1475, height, wheelbase: 2520,
      turningRadius: radius, seats: 4, weight, drive,
      powertrain: 'S07A 0.658L 自然吸気ガソリン・CVT',
      fuelEconomy: { cycle: 'JC08', kmPerL: economy }, source, releaseSource,
      sourceTableColumn: `${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / slide seat ${weight}kg / JC08 ${economy.toFixed(1)}`,
    })),
  ],
}
