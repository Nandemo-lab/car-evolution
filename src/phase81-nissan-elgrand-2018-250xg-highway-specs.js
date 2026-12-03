// Nissan December 2018 E52 columns, before the 2020 WLTC facelift.
const source = 'https://history.nissan.co.jp/ARCHIVES/PDF/ELGRAND/E52/20181213/elgrand_2001_specsheet.pdf#page=3'
const releaseSource = 'https://global.nissannews.com/ja-JP/releases/181213-01-j'
const row = ({ xg, drive, seats }) => {
  const code = drive === '2WD' ? 'DBA-TE52' : 'DBA-TNE52'
  const weight = drive === '2WD' ? (xg ? 1910 : 1930) : (xg ? 1980 : 2000)
  const economy = drive === '2WD' ? 10.8 : xg ? 10.4 : 10.2
  const trim = xg ? '250XG' : '250 Highway STAR S'
  return {
    id: `nissan-201812-elgrand-${xg ? '250xg' : '250-highway-s'}-${drive.toLowerCase()}-${seats}`,
    grade: `2018年12月 ${trim} ${drive}・${seats}人乗り（安全仕様向上後、メーカーオプション非装着）`,
    code, length: xg ? 4915 : 4945, width: 1850, height: xg ? 1805 : 1815,
    wheelbase: 3000, turningRadius: xg ? 5.4 : 5.7, seats, weight, drive,
    powertrain: 'QR25DE 2.488L 無鉛レギュラーガソリン・エクストロニックCVT-M6',
    fuelEconomy: { cycle: 'JC08', kmPerL: economy }, source, releaseSource,
    sourceTableColumn: `${trim} / ${drive} / ${code} / ${seats} / December 2018 no options`,
    sourceCondition: `2018年12月の標準車、${xg ? '215/65R16' : '225/55R18'}。車両重量${weight}kg、車両総重量${weight + (seats === 7 ? 385 : 440)}kg。${xg && drive === '4WD' ? 'メーカーオプション装着で2000kg以上の場合はJC08 10.2km/L。' : ''}`,
  }
}

export const phase81NissanElgrand2018250XgHighwaySpecs = {
  'elgrand:2': [
    row({ xg: true, drive: '2WD', seats: 8 }),
    row({ xg: true, drive: '4WD', seats: 8 }),
    row({ xg: false, drive: '2WD', seats: 7 }),
    row({ xg: false, drive: '4WD', seats: 7 }),
    row({ xg: false, drive: '4WD', seats: 8 }),
  ],
}
