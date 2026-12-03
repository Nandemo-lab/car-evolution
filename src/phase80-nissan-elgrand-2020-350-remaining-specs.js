// Only previously unrepresented columns from Nissan's October 2020 E52 table.
// The 350 Premium Urban FF and both Premium 4WD rows already exist elsewhere.
const source = 'https://history.nissan.co.jp/ARCHIVES/PDF/ELGRAND/E52/20201012/elgrand_specsheet.pdf#page=3'
const releaseSource = 'https://global.nissannews.com/ja-JP/releases/201012-01-j'
const row = ({ premium, drive, seats }) => {
  const code = drive === '2WD' ? '5BA-PE52' : '5BA-PNE52'
  const weight = (drive === '2WD' ? 2000 : 2060) + (premium ? 20 : 0)
  const trim = premium ? '350 Highway STAR Premium' : '350 Highway STAR Urban CHROME'
  return {
    id: `nissan-202010-elgrand-350-${premium ? 'premium' : 'urban'}-${drive.toLowerCase()}-${seats}`,
    grade: `2020年10月 ${trim} ${drive}・${seats}人乗り（改良後、メーカーオプション非装着）`,
    code, length: premium ? 4965 : 4975, width: 1850, height: 1815,
    wheelbase: 3000, turningRadius: 5.7, seats, weight, drive,
    powertrain: 'VQ35DE 3.498L 無鉛プレミアムガソリン・エクストロニックCVT-M6',
    fuelEconomy: { cycle: 'WLTC', kmPerL: drive === '2WD' ? 8.7 : 8.4 },
    source, releaseSource,
    sourceTableColumn: `${trim} / ${drive} / ${code} / ${seats} / 2020 October`,
    sourceCondition: `メーカーオプション非装着、225/55R18。車両重量${weight}kg・車両総重量${weight + (seats === 7 ? 385 : 440)}kg。${premium ? 'Premium通常外装の7人乗りのみ。' : 'Urban CHROME全長4975mm。'}`,
  }
}

export const phase80NissanElgrand2020350RemainingSpecs = {
  'elgrand:2': [
    row({ premium: true, drive: '2WD', seats: 7 }),
    row({ premium: false, drive: '2WD', seats: 7 }),
    row({ premium: false, drive: '2WD', seats: 8 }),
    row({ premium: false, drive: '4WD', seats: 7 }),
    row({ premium: false, drive: '4WD', seats: 8 }),
  ],
}
