// December 2013 N-BOX G and Custom G, both naturally aspirated.
// A-package and turbo grades have different equipment and are excluded.
const source = 'https://www.honda.co.jp/auto-archive/nbox/2015/webcatalog/performance/spec/pdf/spec_nbox.pdf#page=1'
const releaseSource = 'https://global.honda/jp/news/2013/4131225-n-box.html'
export const phase76HondaNbox2013NaGSpecs = {
  'n-box:0': [
    ...[
      ['nbox-g-ff', 'N-BOX G', 'FF', 'DBA-JF1', 1780, 950, 25.2, 4.5],
      ['nbox-g-4wd', 'N-BOX G', '4WD', 'DBA-JF2', 1800, 990, 23.2, 4.7],
      ['custom-g-ff', 'N-BOX Custom G', 'FF', 'DBA-JF1', 1780, 960, 25.2, 4.5],
      ['custom-g-4wd', 'N-BOX Custom G', '4WD', 'DBA-JF2', 1800, 1010, 23.2, 4.7],
    ].map(([variant, trim, drive, code, height, weight, economy, radius]) => ({
      id: `honda-201312-${variant}-phase76`,
      grade: `2013年12月 ${trim}・自然吸気・${drive}・CVT・4人乗り（2015年1月終売時標準仕様）`,
      code, length: 3395, width: 1475, height, wheelbase: 2520,
      turningRadius: radius, seats: 4, weight, drive,
      powertrain: 'S07A 0.658L 自然吸気ガソリン・CVT',
      fuelEconomy: { cycle: 'JC08', kmPerL: economy }, source, releaseSource,
      sourceTableColumn: `${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / ${weight}kg / JC08 ${economy.toFixed(1)}`,
    })),
  ],
}
