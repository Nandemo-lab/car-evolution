// Four missing 350 Highway STAR columns in the October 2020 Nissan E52 table.
// The 7/8-seat pairs share curb weight but differ in gross vehicle weight.
const source = 'https://history.nissan.co.jp/ARCHIVES/PDF/ELGRAND/E52/20201012/elgrand_specsheet.pdf#page=3'
const releaseSource = 'https://global.nissannews.com/ja-JP/releases/201012-01-j'
const fuelSource = 'https://faq2.nissan.co.jp/faq/show/8073?category_id=603&site_domain=default'
const row = (drive, seats, code, weight, economy) => ({
  id: `nissan-202010-elgrand-350-highway-${drive.toLowerCase()}-${seats}`,
  grade: `2020年10月 350 Highway STAR ${drive}・${seats}人乗り（改良後、メーカーオプション非装着）`,
  code, length: 4965, width: 1850, height: 1815, wheelbase: 3000,
  turningRadius: 5.7, seats, weight, drive,
  powertrain: 'VQ35DE 3.498L 無鉛プレミアムガソリン・エクストロニックCVT-M6',
  fuelEconomy: { cycle: 'WLTC', kmPerL: economy }, source, releaseSource, fuelSource,
  sourceTableColumn: `350 Highway STAR / ${drive} / ${code} / ${seats} / October 2020 no options`,
  sourceCondition: `メーカーオプション非装着、225/55R18の2020年改良後。車両総重量${weight + (seats === 7 ? 385 : 440)}kg。車両重量が同じでも定員で総重量が55kg異なる。`,
})

export const phase75NissanElgrand2020350HighwaySpecs = {
  'elgrand:2': [
    row('2WD', 7, '5BA-PE52', 2000, 8.7),
    row('2WD', 8, '5BA-PE52', 2000, 8.7),
    row('4WD', 7, '5BA-PNE52', 2060, 8.4),
    row('4WD', 8, '5BA-PNE52', 2060, 8.4),
  ],
}
