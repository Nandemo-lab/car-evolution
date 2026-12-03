// Honda 2020-12 N-BOX L・ターボ・スロープ, ordinary body and standard mass.
const source = 'https://www.honda.co.jp/auto-archive/nbox/2021/common/pdf/nbox_spec_list.pdf#page=1'
const releaseSource = 'https://global.honda/jp/news/2020/4201224-n-box.html'
export const phase92HondaNbox2020SlopeTurboSpecs = {
  'n-box:1': [
    ...[
      ['ff', 'FF', '6BA-JF3', 1790, 980, 20.2],
      ['4wd', '4WD', '6BA-JF4', 1815, 1030, 19.0],
    ].map(([driveSlug, drive, code, height, weight, economy]) => ({
      id: `honda-202012-nbox-slope-l-turbo-${driveSlug}-phase92`,
      grade: `2020年12月 N-BOX L・ターボ・スロープ・${drive}・CVT＋パドルシフト・4人乗り（スロープ仕様、Honda SENSING標準）`,
      code, length: 3395, width: 1475, height, wheelbase: 2520,
      seats: 4, weight, drive,
      powertrain: 'S07B 0.658L ガソリンターボ・CVT＋パドルシフト',
      fuelEconomy: { cycle: 'WLTC', kmPerL: economy }, source, releaseSource,
      sourceTableColumn: `N-BOX L・ターボ・スロープ / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / slope 2060mm / ${weight}kg / WLTC ${economy.toFixed(1)}`,
    })),
  ],
}
