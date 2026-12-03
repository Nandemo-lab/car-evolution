// Honda 2020-12 N-BOX EX・ターボ ordinary super-slide seat, standard mass.
// Official 2021-11 ending archive; 2019 EX turbo has a different WLTC value.
const source = 'https://www.honda.co.jp/auto-archive/nbox/2021/common/pdf/nbox_spec_list.pdf#page=1'
const releaseSource = 'https://global.honda/jp/news/2020/4201224-n-box.html'
export const phase90HondaNbox2020ExTurboSpecs = {
  'n-box:1': [
    ...[
      ['ff', 'FF', '6BA-JF3', 1790, 940, 20.2],
      ['4wd', '4WD', '6BA-JF4', 1815, 1000, 19.0],
    ].map(([driveSlug, drive, code, height, weight, economy]) => ({
      id: `honda-202012-nbox-ex-turbo-${driveSlug}-phase90`,
      grade: `2020年12月 N-BOX EX・ターボ・${drive}・CVT＋パドルシフト・4人乗り（助手席スーパースライド、Honda SENSING標準）`,
      code, length: 3395, width: 1475, height, wheelbase: 2520,
      seats: 4, weight, drive,
      powertrain: 'S07B 0.658L ガソリンターボ・CVT＋パドルシフト',
      fuelEconomy: { cycle: 'WLTC', kmPerL: economy }, source, releaseSource,
      sourceTableColumn: `N-BOX EX・ターボ / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / super-slide / ${weight}kg / WLTC ${economy.toFixed(1)}`,
    })),
  ],
}
