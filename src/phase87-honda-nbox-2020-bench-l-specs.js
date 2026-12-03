// 2020-12 minor-changed N-BOX L and L・ターボ, ordinary bench and standard mass.
// Honda 2021-11 ending archive. Do not confuse the 2019 G・L grades and their WLTC.
const source = 'https://www.honda.co.jp/auto-archive/nbox/2021/common/pdf/nbox_spec_list.pdf#page=1'
const releaseSource = 'https://global.honda/jp/news/2020/4201224-n-box.html'
export const phase87HondaNbox2020BenchLSpecs = {
  'n-box:1': [
    ...[
      ['l', 'N-BOX L', 'ff', 'FF', '6BA-JF3', 1790, 900, 21.2, false],
      ['l', 'N-BOX L', '4wd', '4WD', '6BA-JF4', 1815, 960, 19.8, false],
      ['l-turbo', 'N-BOX L・ターボ', 'ff', 'FF', '6BA-JF3', 1790, 910, 20.2, true],
      ['l-turbo', 'N-BOX L・ターボ', '4wd', '4WD', '6BA-JF4', 1815, 980, 19.0, true],
    ].map(([type, name, driveSlug, drive, code, height, weight, economy, turbo]) => ({
      id: `honda-202012-nbox-${type}-${driveSlug}-phase87`,
      grade: `2020年12月 ${name}・${drive}・${turbo ? 'CVT＋パドルシフト' : 'CVT'}・4人乗り（ベンチシート、Honda SENSING標準）`,
      code, length: 3395, width: 1475, height, wheelbase: 2520,
      seats: 4, weight, drive,
      powertrain: `S07B 0.658L ガソリン${turbo ? 'ターボ・CVT＋パドルシフト' : '・CVT'}`,
      fuelEconomy: { cycle: 'WLTC', kmPerL: economy }, source, releaseSource,
      sourceTableColumn: `${name} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / bench / ${weight}kg / WLTC ${economy.toFixed(1)}`,
    })),
  ],
}
