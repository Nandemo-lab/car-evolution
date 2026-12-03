// The 2020 E52's Premium is 7-seat only; Urban CHROME adds 10 mm length,
// whereas the 250 Highway STAR S also offers an 8-seat bench.
const source = 'https://history.nissan.co.jp/ARCHIVES/PDF/ELGRAND/E52/20201012/elgrand_specsheet.pdf#page=3'
const releaseSource = 'https://global.nissannews.com/ja-JP/releases/201012-01-j'
const row = ({ drive, urban, weight }) => ({
  id: `nissan-202010-elgrand-250-premium-${urban ? 'urban-' : ''}${drive === 'FF' ? '2wd' : '4wd'}-7`,
  grade: `2020年10月 250 Highway STAR Premium${urban ? ' Urban CHROME' : ''} ${drive === 'FF' ? '2WD' : '4WD'}・7人乗り（改良後、メーカーオプション非装着）`,
  code: drive === 'FF' ? '5BA-TE52' : '5BA-TNE52',
  length: urban ? 4975 : 4965, width: 1850, height: 1815,
  wheelbase: 3000, turningRadius: 5.7, seats: 7, weight, drive,
  powertrain: 'QR25DE 2.488L レギュラーガソリン・CVT-M6',
  fuelEconomy: { cycle: 'WLTC', kmPerL: drive === 'FF' ? 10.0 : 9.7 },
  source, releaseSource,
  sourceTableColumn: `250 Highway STAR Premium${urban ? ' Urban CHROME' : ''} / ${drive === 'FF' ? '2WD' : '4WD'} / ${drive === 'FF' ? '5BA-TE52' : '5BA-TNE52'} / 7 / 2020 October`,
  sourceCondition: `${urban ? 'Urban CHROMEの全長4975mm。' : '標準外装の全長4965mm。'}車両重量${weight}kg、車両総重量${weight + 385}kg。7人乗りキャプテンシート。2020年WLTC値。`,
})

export const phase79NissanElgrand2020250PremiumSpecs = {
  'elgrand:2': [
    row({ drive: 'FF', urban: false, weight: 1950 }),
    row({ drive: '4WD', urban: false, weight: 2020 }),
    row({ drive: 'FF', urban: true, weight: 1950 }),
    row({ drive: '4WD', urban: true, weight: 2020 }),
  ],
}
