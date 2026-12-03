// Four missing E52 columns in the dated Nissan 2018 JC08 and 2020 WLTC tables.
const source2018 = 'https://history.nissan.co.jp/ARCHIVES/PDF/ELGRAND/E52/20181213/elgrand_2001_specsheet.pdf#page=3'
const source2020 = 'https://history.nissan.co.jp/ARCHIVES/PDF/ELGRAND/E52/20201012/elgrand_specsheet.pdf#page=3'
const row = ({ year, drive }) => {
  const premium = year === 2018
  const trim = premium ? '250 Highway STAR Premium Urban CHROME' : '250 Highway STAR S Urban CHROME'
  const code = drive === '2WD' ? (premium ? 'DBA-TE52' : '5BA-TE52') : (premium ? 'DBA-TNE52' : '5BA-TNE52')
  const weight = (drive === '2WD' ? 1930 : 2000) + (premium ? 20 : 0)
  return {
    id: `nissan-${year === 2018 ? '201812' : '202010'}-elgrand-${premium ? '250-premium' : '250-highway-s'}-urban-${drive.toLowerCase()}-7`,
    grade: `${year}年${premium ? '12' : '10'}月 ${trim} ${drive}・7人乗り（${premium ? '安全仕様向上' : '改良'}後、メーカーオプション非装着）`,
    code, length: 4975, width: 1850, height: 1815, wheelbase: 3000,
    turningRadius: 5.7, seats: 7, weight, drive,
    powertrain: 'QR25DE 2.488L 無鉛レギュラーガソリン・エクストロニックCVT-M6',
    fuelEconomy: { cycle: premium ? 'JC08' : 'WLTC', kmPerL: drive === '2WD' ? (premium ? 10.8 : 10.0) : (premium ? 10.2 : 9.7) },
    source: premium ? source2018 : source2020,
    releaseSource: premium ? 'https://global.nissannews.com/ja-JP/releases/181213-01-j' : 'https://global.nissannews.com/ja-JP/releases/201012-01-j',
    sourceTableColumn: `${trim} / ${drive} / ${code} / 7 / ${year} ${premium ? 'December' : 'October'} no options`,
    sourceCondition: `${year}年${premium ? '12' : '10'}月、225/55R18、メーカーオプション非装着。車両重量${weight}kg、車両総重量${weight + 385}kg。${premium && drive === '2WD' ? 'オプション装着で車重2000kg以上ならJC08 10.6km/L。' : ''}`,
  }
}

export const phase84NissanElgrandUrbanSeatCompletionSpecs = {
  'elgrand:2': [
    row({ year: 2018, drive: '2WD' }),
    row({ year: 2018, drive: '4WD' }),
    row({ year: 2020, drive: '2WD' }),
    row({ year: 2020, drive: '4WD' }),
  ],
}
