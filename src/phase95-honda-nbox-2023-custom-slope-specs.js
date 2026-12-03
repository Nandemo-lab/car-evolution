// Honda 2021-12 announced / 2023-09 ending model, as recorded in the ending-model spec sheet.
// Custom L slope natural aspiration, standard weight (not maximum with optional equipment).
const source = 'https://www.honda.co.jp/auto-archive/nbox/2023/common/pdf/nbox_spec_list.pdf#page=1'
const releaseSource = 'https://global.honda/jp/news/2021/4211216-n-box.html'
export const phase95HondaNbox2023CustomSlopeSpecs = {
  'n-box:1': [
    ...[
      ['ff', 'FF', '6BA-JF3', 1790, 970, 21.2],
      ['4wd', '4WD', '6BA-JF4', 1815, 1030, 19.8],
    ].map(([driveSlug, drive, code, height, weight, economy]) => ({
      id: `honda-202112-nbox-custom-slope-l-${driveSlug}-phase95`,
      grade: `2021年12月 N-BOX Custom L・スロープ・${drive}・CVT・4人乗り（改良系の2023年9月終了モデル諸元、Honda SENSING標準）`,
      code, length: 3395, width: 1475, height, wheelbase: 2520,
      seats: 4, weight, drive,
      powertrain: 'S07B 0.658L ガソリン・CVT',
      fuelEconomy: { cycle: 'WLTC', kmPerL: economy }, source, releaseSource,
      sourceTableColumn: `N-BOX Custom L・スロープ / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / slope 2060mm / standard ${weight}kg / WLTC ${economy.toFixed(1)}`,
    })),
  ],
}
