// Honda RK 2011-08 HDD navigation Smart Style edition, March 2012 archive.
// The similarly named 2008 special model is RG, not this RK generation.
const source = 'https://www.honda.co.jp/auto-archive/stepwgn/normal/2012/webcatalog/spec/pdf/stepwgn_spec0401.pdf#page=1'
const releaseSource = 'https://global.honda/jp/news/2011/4110801-stepwgn.html'
export const phase78HondaStepwgn2011HddSmartSpecs = {
  'stepwgn:3': [
    ...[
      ['ff', 'FF', 'DBA-RK1', 1815, 1610, 13.4, 'CVT'],
      ['4wd', '4WD', 'DBA-RK2', 1830, 1680, 11.6, '5AT'],
    ].map(([variant, drive, code, height, weight, economy, gearbox]) => ({
      id: `honda-201108-stepwgn-hdd-smart-${variant}-phase78`,
      grade: `2011年8月 G・HDDナビ スマートスタイル エディション・${drive}・${gearbox}・8人乗り（2012年3月終了時、メーカーオプション非装着）`,
      code, length: 4690, width: 1695, height, wheelbase: 2855,
      turningRadius: 5.3, seats: 8, weight, drive,
      powertrain: `R20A 1.997L ガソリン・${gearbox}`,
      fuelEconomy: { cycle: 'JC08', kmPerL: economy }, source, releaseSource,
      sourceTableColumn: `G・HDDナビ スマートスタイル エディション / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 8 / 15-inch / ${weight}kg / JC08 ${economy.toFixed(1)}`,
    })),
  ],
}
