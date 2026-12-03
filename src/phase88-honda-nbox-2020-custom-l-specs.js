// Honda 2020-12 minor-change N-BOX Custom L, ordinary bench seats.
// Standard weights and WLTC columns in 2021-11 ending manufacturer archive.
const source = 'https://www.honda.co.jp/auto-archive/nbox/2021/common/pdf/nbox_spec_list.pdf#page=1'
const releaseSource = 'https://global.honda/jp/news/2020/4201224-n-box.html'
export const phase88HondaNbox2020CustomLSpecs = {
  'n-box:1': [
    ...[
      ['l', 'N-BOX Custom L', 'ff', 'FF', '6BA-JF3', 1790, 910, 21.2, false, '14インチ'],
      ['l', 'N-BOX Custom L', '4wd', '4WD', '6BA-JF4', 1815, 970, 19.8, false, '14インチ'],
    ].map(([type, name, driveSlug, drive, code, height, weight, economy, turbo, wheel]) => ({
      id: `honda-202012-nbox-custom-${type}-${driveSlug}-phase88`,
      grade: `2020年12月 ${name}・${drive}・${turbo ? 'CVT＋パドルシフト' : 'CVT'}・4人乗り（ベンチシート、Honda SENSING標準）`,
      code, length: 3395, width: 1475, height, wheelbase: 2520,
      seats: 4, weight, drive,
      powertrain: `S07B 0.658L ガソリン${turbo ? 'ターボ・CVT＋パドルシフト' : '・CVT'}`,
      fuelEconomy: { cycle: 'WLTC', kmPerL: economy }, source, releaseSource,
      sourceTableColumn: `${name} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / bench ${wheel} / ${weight}kg / WLTC ${economy.toFixed(1)}`,
    })),
  ],
}
