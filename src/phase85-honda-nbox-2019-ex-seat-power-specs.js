// Honda 2019-10 N-BOX G・EX Honda SENSING and G・EX turbo Honda SENSING.
// All columns are ordinary super-slide front seat cars, not slope vehicles.
const source = 'https://www.honda.co.jp/auto-archive/nbox/2020/common/pdf/nbox_spec_list.pdf#page=1'
const releaseSource = 'https://global.honda/jp/news/2019/4191003-n-box.html'
export const phase85HondaNbox2019ExSeatPowerSpecs = {
  'n-box:1': [
    ...[
      ['na', 'N-BOX G・EX Honda SENSING', 'ff', 'FF', '6BA-JF3', 1790, 930, 21.8],
      ['na', 'N-BOX G・EX Honda SENSING', '4wd', '4WD', '6BA-JF4', 1815, 990, 20.4],
      ['turbo', 'N-BOX G・EXターボ Honda SENSING', 'ff', 'FF', '6BA-JF3', 1790, 940, 20.4],
      ['turbo', 'N-BOX G・EXターボ Honda SENSING', '4wd', '4WD', '6BA-JF4', 1815, 1000, 19.4],
    ].map(([engine, name, driveSlug, drive, code, height, weight, economy]) => ({
      id: `honda-201910-nbox-ex-${engine}-${driveSlug}-phase85`,
      grade: `2019年10月 ${name}・${drive}・${engine === 'turbo' ? 'CVT＋パドルシフト' : 'CVT'}・4人乗り（助手席スーパースライド、SENSING装着車）`,
      code, length: 3395, width: 1475, height, wheelbase: 2520,
      seats: 4, weight, drive,
      powertrain: `S07B 0.658L ガソリン${engine === 'turbo' ? 'ターボ・CVT＋パドルシフト' : '・CVT'}`,
      fuelEconomy: { cycle: 'WLTC', kmPerL: economy }, source, releaseSource,
      sourceTableColumn: `${name} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / super-slide ${engine} / ${weight}kg / WLTC ${economy.toFixed(1)}`,
    })),
  ],
}
