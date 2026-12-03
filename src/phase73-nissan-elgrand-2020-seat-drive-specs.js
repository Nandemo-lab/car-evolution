// Nissan's October 2020 E52 table, standard vehicles without manufacturer options.
// The 7/8-seat rows share curb weight; their gross vehicle weights differ.
const source = 'https://history.nissan.co.jp/ARCHIVES/PDF/ELGRAND/E52/20201012/elgrand_specsheet.pdf#page=3'
const releaseSource = 'https://global.nissannews.com/ja-JP/releases/201012-01-j'

const row = ({ trim, drive, seats, code, length, weight, economy, suffix }) => ({
  id: `nissan-202010-elgrand-250-hs-s-${suffix}`,
  grade: `2020年10月 ${trim} ${drive}・${seats}人乗り（改良後、メーカーオプション非装着）`,
  code, length, width: 1850, height: 1815, wheelbase: 3000,
  turningRadius: 5.7, seats, weight, drive,
  powertrain: 'QR25DE 2.488L レギュラーガソリン・エクストロニックCVT-M6',
  fuelEconomy: { cycle: 'WLTC', kmPerL: economy }, source, releaseSource,
  sourceTableColumn: `${trim} / ${drive} / ${code} / ${seats} / October 2020 no options`,
  sourceCondition: `2020年10月版、225/55R18、メーカーオプション非装着の標準値。${seats}人乗りの車両総重量は${weight + (seats === 7 ? 385 : 440)}kg。車両重量と車両総重量を混同しない。`,
})

export const phase73NissanElgrand2020SeatDriveSpecs = {
  'elgrand:2': [
    row({ trim: '250 Highway STAR S', drive: '2WD', seats: 7, code: '5BA-TE52', length: 4965, weight: 1930, economy: 10.0, suffix: 'ff-seven' }),
    row({ trim: '250 Highway STAR S', drive: '4WD', seats: 7, code: '5BA-TNE52', length: 4965, weight: 2000, economy: 9.7, suffix: '4wd-seven' }),
    row({ trim: '250 Highway STAR S Urban CHROME', drive: '2WD', seats: 8, code: '5BA-TE52', length: 4975, weight: 1930, economy: 10.0, suffix: 'urban-ff-eight' }),
    row({ trim: '250 Highway STAR S Urban CHROME', drive: '4WD', seats: 8, code: '5BA-TNE52', length: 4975, weight: 2000, economy: 9.7, suffix: 'urban-4wd-eight' }),
  ],
}
