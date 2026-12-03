// Unrepresented VQ35DE columns in Nissan's December 2018 E52 table.
// The Premium standard 4WD seven-seat column is already registered.
const source = 'https://history.nissan.co.jp/ARCHIVES/PDF/ELGRAND/E52/20181213/elgrand_2001_specsheet.pdf#page=3'
const releaseSource = 'https://global.nissannews.com/ja-JP/releases/181213-01-j'
const row = ({ premium, urban, drive, seats }) => {
  const code = drive === '2WD' ? 'DBA-PE52' : 'DBA-PNE52'
  const trim = `350 Highway STAR${premium ? ' Premium' : ''}${urban ? ' Urban CHROME' : ''}`
  const weight = (drive === '2WD' ? 2000 : 2060) + (premium ? 40 : 0)
  return {
    id: `nissan-201812-elgrand-350-${premium ? 'premium' : 'standard'}-${urban ? 'urban' : 'normal'}-${drive.toLowerCase()}-${seats}`,
    grade: `2018年12月 ${trim} ${drive}・${seats}人乗り（安全仕様向上後、メーカーオプション非装着）`,
    code, length: urban ? 4975 : 4945, width: 1850, height: 1815,
    wheelbase: 3000, turningRadius: 5.7, seats, weight, drive,
    powertrain: 'VQ35DE 3.498L 無鉛プレミアムガソリン・エクストロニックCVT-M6',
    fuelEconomy: { cycle: 'JC08', kmPerL: drive === '2WD' ? 9.4 : 9.2 }, source, releaseSource,
    sourceTableColumn: `${trim} / ${drive} / ${code} / ${seats} / December 2018 no options`,
    sourceCondition: `2018年12月標準、225/55R18。車両重量${weight}kg、総重量${weight + (seats === 7 ? 385 : 440)}kg。${drive === '4WD' ? 'メーカーオプションで重量2110kg以上ならJC08 9.0km/L。' : ''}`,
  }
}

export const phase83NissanElgrand2018350TrimSpecs = {
  'elgrand:2': [
    row({ premium: false, urban: false, drive: '2WD', seats: 7 }),
    row({ premium: false, urban: false, drive: '2WD', seats: 8 }),
    row({ premium: false, urban: false, drive: '4WD', seats: 7 }),
    row({ premium: false, urban: false, drive: '4WD', seats: 8 }),
    row({ premium: false, urban: true, drive: '2WD', seats: 7 }),
    row({ premium: false, urban: true, drive: '2WD', seats: 8 }),
    row({ premium: false, urban: true, drive: '4WD', seats: 7 }),
    row({ premium: false, urban: true, drive: '4WD', seats: 8 }),
    row({ premium: true, urban: false, drive: '2WD', seats: 7 }),
    row({ premium: true, urban: true, drive: '2WD', seats: 7 }),
    row({ premium: true, urban: true, drive: '4WD', seats: 7 }),
  ],
}
