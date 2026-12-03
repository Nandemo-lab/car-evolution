// Honda 2011 launch N BOX Custom G and G Turbo, archived November 2012.
// The turbo columns are not the N BOX non-turbo navigation option brackets.
const source = 'https://www.honda.co.jp/auto-archive/nbox/2012/webcatalog/spec/pdf/PDF_Nbox_spec.pdf#page=1'
const releaseSource = 'https://global.honda/jp/news/2011/4111130-nbox.html'
export const phase74HondaNbox2011CustomPowertrainSpecs = {
  'n-box:0': [
    ...[
      ['custom-g-ff', 'N BOX Custom G', 'FF', 'DBA-JF1', 1780, 950, 22.0, 'S07A 0.658L 自然吸気ガソリン・CVT'],
      ['custom-g-4wd', 'N BOX Custom G', '4WD', 'DBA-JF2', 1800, 1000, 20.6, 'S07A 0.658L 自然吸気ガソリン・CVT'],
      ['custom-turbo-ff', 'N BOX Custom G・ターボパッケージ', 'FF', 'DBA-JF1', 1780, 980, 18.8, 'S07A 0.658L ガソリンターボ・CVT＋パドルシフト'],
      ['custom-turbo-4wd', 'N BOX Custom G・ターボパッケージ', '4WD', 'DBA-JF2', 1800, 1030, 18.2, 'S07A 0.658L ガソリンターボ・CVT＋パドルシフト'],
    ].map(([variant, trim, drive, code, height, weight, economy, powertrain]) => ({
      id: `honda-201111-${variant}-phase74`,
      grade: `2011年11月 ${trim}・${drive}・CVT・4人乗り（2012年11月終売時主要諸元）`,
      code, length: 3395, width: 1475, height, wheelbase: 2520,
      seats: 4, weight, drive, powertrain,
      fuelEconomy: { cycle: 'JC08', kmPerL: economy }, source, releaseSource,
      sourceTableColumn: `${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / ${height}mm / ${weight}kg / JC08 ${economy.toFixed(1)}`,
    })),
  ],
}
