// Honda 2020-12 minor-changed ordinary N-BOX EX, natural aspiration and super-slide.
// 2021-11 ending archive standard mass, unlike option-combined maximum mass.
const source = 'https://www.honda.co.jp/auto-archive/nbox/2021/common/pdf/nbox_spec_list.pdf#page=1'
const releaseSource = 'https://global.honda/jp/news/2020/4201224-n-box.html'
export const phase89HondaNbox2020ExSeatSpecs = {
  'n-box:1': [
    ...[
      ['ff', 'FF', '6BA-JF3', 1790, 930, 21.2],
      ['4wd', '4WD', '6BA-JF4', 1815, 990, 19.8],
    ].map(([driveSlug, drive, code, height, weight, economy]) => ({
      id: `honda-202012-nbox-ex-${driveSlug}-phase89`,
      grade: `2020年12月 N-BOX EX・${drive}・CVT・4人乗り（助手席スーパースライド、Honda SENSING標準）`,
      code, length: 3395, width: 1475, height, wheelbase: 2520,
      seats: 4, weight, drive,
      powertrain: 'S07B 0.658L ガソリン・CVT',
      fuelEconomy: { cycle: 'WLTC', kmPerL: economy }, source, releaseSource,
      sourceTableColumn: `N-BOX EX / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / super-slide / ${weight}kg / WLTC ${economy.toFixed(1)}`,
    })),
  ],
}
