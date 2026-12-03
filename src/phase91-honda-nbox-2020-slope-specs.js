// Honda 2020-12 N-BOX G・スロープ and L・スロープ, standard mass.
// L slope 4WD shares every measured comparison field with G slope 4WD;
// retain that official fact in the guide without a duplicate registry row.
const source = 'https://www.honda.co.jp/auto-archive/nbox/2021/common/pdf/nbox_spec_list.pdf#page=1'
const releaseSource = 'https://global.honda/jp/news/2020/4201224-n-box.html'
export const phase91HondaNbox2020SlopeSpecs = {
  'n-box:1': [
    ...[
      ['g', 'N-BOX G・スロープ', 'ff', 'FF', '6BA-JF3', 1790, 940, 21.2],
      ['g', 'N-BOX G・スロープ', '4wd', '4WD', '6BA-JF4', 1815, 1010, 19.8],
      ['l', 'N-BOX L・スロープ', 'ff', 'FF', '6BA-JF3', 1790, 950, 21.2],
    ].map(([trim, name, driveSlug, drive, code, height, weight, economy]) => ({
      id: `honda-202012-nbox-slope-${trim}-${driveSlug}-phase91`,
      grade: `2020年12月 ${name}・${drive}・CVT・4人乗り（スロープ仕様、Honda SENSING標準）`,
      code, length: 3395, width: 1475, height, wheelbase: 2520,
      seats: 4, weight, drive,
      powertrain: 'S07B 0.658L ガソリン・CVT',
      fuelEconomy: { cycle: 'WLTC', kmPerL: economy }, source, releaseSource,
      sourceTableColumn: `${name} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / slope 2060mm / ${weight}kg / WLTC ${economy.toFixed(1)}`,
    })),
  ],
}
