// Honda RG SPADA 2007-11 launch, 2009-09 archive. Table columns 10-13:
// 24SZ FF/4WD, followed by 24SZi FF/4WD. No optional equipment weights.
const source = 'https://www.honda.co.jp/auto-archive/stepwgn/spada/2009/webcatalogue/grade-data/spec-spada.html'
const releaseSource = 'https://global.honda/jp/news/2007/4071101-stepwgn.html'
export const phase80HondaStepwgn2007Spada24Specs = {
  'stepwgn:2': [
    ...[
      ['24sz', '24SZ', 'ff', 'FF', 'DBA-RG3', 1770, 1590, 12.2, 'CVT＋パドルシフト'],
      ['24sz', '24SZ', '4wd', '4WD', 'DBA-RG4', 1785, 1650, 11.2, '5AT'],
      ['24szi', '24SZi', 'ff', 'FF', 'DBA-RG3', 1770, 1600, 12.2, 'CVT＋パドルシフト'],
      ['24szi', '24SZi', '4wd', '4WD', 'DBA-RG4', 1785, 1660, 11.2, '5AT'],
    ].map(([variant, trim, driveSlug, drive, code, height, weight, economy, gearbox]) => ({
      id: `honda-200711-stepwgn-spada-${variant}-${driveSlug}-phase80`,
      grade: `2007年11月 スパーダ ${trim}・${drive}・${gearbox}・8人乗り（2009年9月終了時、メーカーオプション非装着）`,
      code, length: 4660, width: 1695, height, wheelbase: 2855,
      turningRadius: 5.3, seats: 8, weight, drive,
      powertrain: `K24A 2.354L ガソリン・${gearbox}`,
      fuelEconomy: { cycle: '10・15', kmPerL: economy }, source, releaseSource,
      sourceColumn: `${trim} / ${drive} / ${code} / 8 / 205/60R16 / ${weight}kg / 10・15 ${economy.toFixed(1)}`,
      sourceCondition: '2007年11月発表・2009年9月終了型のHonda公式HTML諸元。標準16インチ・8人仕様、メーカーオプションによる最大車重は除外',
    })),
  ],
}
