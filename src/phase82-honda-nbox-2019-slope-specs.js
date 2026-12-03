// Honda 2019-10 N-BOX slope (2020-11 ending model), SENSING equipped.
// Standard mass, not the maximum with optional equipment or non-SENSING mass.
const source = 'https://www.honda.co.jp/auto-archive/nbox/2020/common/pdf/nbox_spec_list.pdf#page=1'
const releaseSource = 'https://global.honda/jp/news/2019/4191003-n-box.html'
export const phase82HondaNbox2019SlopeSpecs = {
  'n-box:1': [
    ...[
      ['g', 'G・スロープ Honda SENSING', 'ff', 'FF', '6BA-JF3', 1790, 940, 21.8, false],
      ['g', 'G・スロープ Honda SENSING', '4wd', '4WD', '6BA-JF4', 1815, 1010, 20.4, false],
      ['l-turbo', 'G・スロープL ターボ Honda SENSING', 'ff', 'FF', '6BA-JF3', 1790, 970, 20.4, true],
      ['l-turbo', 'G・スロープL ターボ Honda SENSING', '4wd', '4WD', '6BA-JF4', 1815, 1030, 19.4, true],
    ].map(([variant, name, driveSlug, drive, code, height, weight, economy, turbo]) => ({
      id: `honda-201910-nbox-slope-${variant}-${driveSlug}-phase82`,
      grade: `2019年10月 N-BOX ${name}・${drive}・CVT・4人乗り（スロープ仕様、SENSING装着車）`,
      code, length: 3395, width: 1475, height, wheelbase: 2520,
      seats: 4, weight, drive,
      powertrain: `S07B 0.658L ガソリン${turbo ? 'ターボ・CVT＋パドルシフト' : '・CVT'}`,
      fuelEconomy: { cycle: 'WLTC', kmPerL: economy }, source, releaseSource,
      sourceTableColumn: `N-BOX ${name} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / slope 2060mm / ${weight}kg / WLTC ${economy.toFixed(1)}`,
    })),
  ],
}
