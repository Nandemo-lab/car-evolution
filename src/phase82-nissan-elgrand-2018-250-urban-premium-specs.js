// Six previously unrepresented QR25DE columns in the December 2018 E52 table.
const source = 'https://history.nissan.co.jp/ARCHIVES/PDF/ELGRAND/E52/20181213/elgrand_2001_specsheet.pdf#page=3'
const releaseSource = 'https://global.nissannews.com/ja-JP/releases/181213-01-j'
const row = ({ premium, drive, seats }) => {
  const trim = premium ? '250 Highway STAR Premium' : '250 Highway STAR S Urban CHROME'
  const weight = (drive === '2WD' ? 1930 : 2000) + (premium ? 20 : 0)
  const code = drive === '2WD' ? 'DBA-TE52' : 'DBA-TNE52'
  return {
    id: `nissan-201812-elgrand-250-${premium ? 'premium' : 'urban'}-${drive.toLowerCase()}-${seats}`,
    grade: `2018年12月 ${trim} ${drive}・${seats}人乗り（安全仕様向上後、メーカーオプション非装着）`,
    code, length: premium ? 4945 : 4975, width: 1850, height: 1815,
    wheelbase: 3000, turningRadius: 5.7, seats, weight, drive,
    powertrain: 'QR25DE 2.488L 無鉛レギュラーガソリン・エクストロニックCVT-M6',
    fuelEconomy: { cycle: 'JC08', kmPerL: drive === '2WD' ? 10.8 : 10.2 },
    source, releaseSource,
    sourceTableColumn: `${trim} / ${drive} / ${code} / ${seats} / December 2018 no options`,
    sourceCondition: `2018年12月、225/55R18、メーカーオプション非装着。車両重量${weight}kg、総重量${weight + (seats === 7 ? 385 : 440)}kg。${premium && drive === '2WD' ? 'オプションで重量2000kg以上のときJC08 10.6km/L。' : ''}`,
  }
}

export const phase82NissanElgrand2018250UrbanPremiumSpecs = {
  'elgrand:2': [
    row({ premium: false, drive: '2WD', seats: 7 }),
    row({ premium: false, drive: '2WD', seats: 8 }),
    row({ premium: false, drive: '4WD', seats: 7 }),
    row({ premium: false, drive: '4WD', seats: 8 }),
    row({ premium: true, drive: '2WD', seats: 7 }),
    row({ premium: true, drive: '4WD', seats: 7 }),
  ],
}
