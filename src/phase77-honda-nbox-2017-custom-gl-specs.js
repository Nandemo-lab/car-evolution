// Honda August 2017 full model change: Custom G・L, Honda SENSING equipped,
// bench-seat specification. The non-SENSING option has different mass.
const source = 'https://www.honda.co.jp/factbook/auto/nbox/201708/P26.pdf#page=1'
const releaseSource = 'https://global.honda/jp/news/2017/4170831-n-box.html'
export const phase77HondaNbox2017CustomGlSpecs = {
  'n-box:1': [
    ...[
      ['ff', 'FF', 'DBA-JF3', 1790, 900, 27.0, 4.5],
      ['4wd', '4WD', 'DBA-JF4', 1815, 970, 25.4, 4.7],
    ].map(([variant, drive, code, height, weight, economy, radius]) => ({
      id: `honda-201708-custom-gl-sensing-${variant}-phase77`,
      grade: `2017年8月 N-BOX Custom G・L Honda SENSING・${drive}・CVT・4人乗り（装着車標準諸元・ベンチシート）`,
      code, length: 3395, width: 1475, height, wheelbase: 2520,
      turningRadius: radius, seats: 4, weight, drive,
      powertrain: 'S07B 0.658L 自然吸気ガソリン・CVT',
      fuelEconomy: { cycle: 'JC08', kmPerL: economy }, source, releaseSource,
      sourceTableColumn: `N-BOX Custom G・L Honda SENSING / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / bench / ${weight}kg / JC08 ${economy.toFixed(1)}`,
    })),
  ],
}
