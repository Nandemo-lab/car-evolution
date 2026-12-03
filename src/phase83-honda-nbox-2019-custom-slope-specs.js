// 2019-10 N-BOX Custom G・スロープL, 2020-11 ending model.
// Standard SENSING-equipped mass, not maximum options or normal-body Custom.
const source = 'https://www.honda.co.jp/auto-archive/nbox/2020/common/pdf/nbox_spec_list.pdf#page=1'
const releaseSource = 'https://global.honda/jp/news/2019/4191003-n-box.html'
export const phase83HondaNbox2019CustomSlopeSpecs = {
  'n-box:1': [
    ...[
      ['ff', 'FF', '6BA-JF3', 1790, 960, 21.8],
      ['4wd', '4WD', '6BA-JF4', 1815, 1020, 20.4],
    ].map(([variant, drive, code, height, weight, economy]) => ({
      id: `honda-201910-nbox-custom-slope-l-${variant}-phase83`,
      grade: `2019年10月 N-BOX Custom G・スロープL Honda SENSING・${drive}・CVT・4人乗り（スロープ仕様、SENSING装着車）`,
      code, length: 3395, width: 1475, height, wheelbase: 2520,
      seats: 4, weight, drive,
      powertrain: 'S07B 0.658L ガソリン・CVT',
      fuelEconomy: { cycle: 'WLTC', kmPerL: economy }, source, releaseSource,
      sourceTableColumn: `N-BOX Custom G・スロープL Honda SENSING / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / slope 2060mm / ${weight}kg / WLTC ${economy.toFixed(1)}`,
    })),
  ],
}
