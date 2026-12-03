// Honda 2021-12 announced / 2023-09 ending model: ordinary N-BOX EX Turbo.
// Use standard mass from ending-model sheet, excluding option-equipped maximum.
const source = 'https://www.honda.co.jp/auto-archive/nbox/2023/common/pdf/nbox_spec_list.pdf#page=1'
const releaseSource = 'https://global.honda/jp/news/2021/4211216-n-box.html'
export const phase96HondaNbox2023ExTurboSpecs = {
  'n-box:1': [
    ...[
      ['ff', 'FF', '6BA-JF3', 1790, 950, 20.2],
      ['4wd', '4WD', '6BA-JF4', 1815, 1010, 19.0],
    ].map(([driveSlug, drive, code, height, weight, economy]) => ({
      id: `honda-202112-nbox-ex-turbo-${driveSlug}-phase96`,
      grade: `2021年12月 N-BOX EX・ターボ・${drive}・CVT＋パドルシフト・4人乗り（改良系の2023年9月終了モデル諸元、助手席スーパースライド）`,
      code, length: 3395, width: 1475, height, wheelbase: 2520,
      seats: 4, weight, drive,
      powertrain: 'S07B 0.658L ガソリンターボ・CVT＋パドルシフト',
      fuelEconomy: { cycle: 'WLTC', kmPerL: economy }, source, releaseSource,
      sourceTableColumn: `N-BOX EX・ターボ / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / super-slide / standard ${weight}kg / WLTC ${economy.toFixed(1)}`,
    })),
  ],
}
