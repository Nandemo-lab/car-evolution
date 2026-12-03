// Honda 2020-12 N-BOX Custom L・スロープ. Standard mass, not option-equipped maximum.
const source = 'https://www.honda.co.jp/auto-archive/nbox/2021/common/pdf/nbox_spec_list.pdf#page=1'
const releaseSource = 'https://global.honda/jp/news/2020/4201224-n-box.html'
export const phase93HondaNbox2020CustomSlopeSpecs = {
  'n-box:1': [
    ...[
      ['ff', 'FF', '6BA-JF3', 1790, 960, 21.2],
      ['4wd', '4WD', '6BA-JF4', 1815, 1020, 19.8],
    ].map(([driveSlug, drive, code, height, weight, economy]) => ({
      id: `honda-202012-nbox-custom-slope-l-${driveSlug}-phase93`,
      grade: `2020年12月 N-BOX Custom L・スロープ・${drive}・CVT・4人乗り（スロープ仕様、Honda SENSING標準）`,
      code, length: 3395, width: 1475, height, wheelbase: 2520,
      seats: 4, weight, drive,
      powertrain: 'S07B 0.658L ガソリン・CVT',
      fuelEconomy: { cycle: 'WLTC', kmPerL: economy }, source, releaseSource,
      sourceTableColumn: `N-BOX Custom L・スロープ / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / slope 2060mm / ${weight}kg / WLTC ${economy.toFixed(1)}`,
    })),
  ],
}
