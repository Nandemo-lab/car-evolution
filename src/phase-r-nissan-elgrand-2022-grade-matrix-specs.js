// Nissan's November 1, 2022 E52 specification has twelve grade/seat columns
// for each of 2WD and 4WD. The row order below mirrors page 3 exactly; the
// anti-bacterial seat material was added across this revision.
const source = 'https://history.nissan.co.jp/ARCHIVES/PDF/ELGRAND/E52/20221101/elgrand_specsheet.pdf#page=3'
const releaseSource = 'https://global.nissannews.com/ja-JP/releases/release-4d3e710cf4911c36108b0a44ef0849ee-221101-00-j'

const columns = [
  // grade, seats, length, 2WD mass, 4WD mass, engine
  ['350 Highway STAR Premium Urban CHROME', 7, 4975, 2020, 2080, 'VQ35DE'],
  ['350 Highway STAR Premium', 7, 4965, 2020, 2080, 'VQ35DE'],
  ['350 Highway STAR Urban CHROME', 7, 4975, 2000, 2060, 'VQ35DE'],
  ['350 Highway STAR Urban CHROME', 8, 4975, 2000, 2060, 'VQ35DE'],
  ['350 Highway STAR', 7, 4965, 2000, 2060, 'VQ35DE'],
  ['350 Highway STAR', 8, 4965, 2000, 2060, 'VQ35DE'],
  ['250 Highway STAR Premium Urban CHROME', 7, 4975, 1950, 2020, 'QR25DE'],
  ['250 Highway STAR Premium', 7, 4965, 1950, 2020, 'QR25DE'],
  ['250 Highway STAR S Urban CHROME', 7, 4975, 1930, 2000, 'QR25DE'],
  ['250 Highway STAR S Urban CHROME', 8, 4975, 1930, 2000, 'QR25DE'],
  ['250 Highway STAR S', 7, 4965, 1930, 2000, 'QR25DE'],
  ['250 Highway STAR S', 8, 4965, 1930, 2000, 'QR25DE'],
]

const row = ([trim, seats, length, frontMass, allMass, engine], index, drive) => {
  const four = drive === '4WD'
  const large = engine === 'VQ35DE'
  const weight = four ? allMass : frontMass
  const economy = large ? (four ? 8.4 : 8.7) : (four ? 9.7 : 10.0)
  const code = large ? (four ? '5BA-PNE52' : '5BA-PE52') : (four ? '5BA-TNE52' : '5BA-TE52')
  return {
    id: `nissan-phase-r-202211-elgrand-${index + 1}-${four ? '4wd' : '2wd'}`,
    grade: `2022年11月 ${trim}・${four ? '4WD' : '2WD'}・${seats}人乗り（仕様向上後、メーカーオプション非装着）`,
    code, length, width: 1850, height: 1815, wheelbase: 3000,
    turningRadius: 5.7, seats, weight, drive: four ? '4WD' : 'FF',
    powertrain: `${engine} ${large ? '3.5L' : '2.5L'} ガソリン・エクストロニックCVT-M6`,
    fuelEconomy: { cycle: 'WLTC', kmPerL: economy },
    tireSize: '225/55R18', source, releaseSource,
    sourceTableColumn: `2022-11-01 / page 3 / ${four ? '4WD' : '2WD'} / column ${index + 1} / ${trim} / ${seats} seats / ${code} / ${length}mm / ${weight}kg / WLTC ${economy.toFixed(1)}`,
    sourceCondition: `日産2022年11月1日発売の仕様向上後、公式諸元表${four ? '4WD' : '2WD'}列${index + 1}。${large ? '3.5L VQ35DEは無鉛プレミアムガソリン指定。' : '2.5L QR25DEは3.5Lと燃費・型式が異なる。'}メーカーオプションで車重が変わる個体は現車確認。WLTCと旧JC08を混同しない。`,
  }
}

export const phaseRNissanElgrand2022GradeMatrixSpecs = {
  'elgrand:2': columns.flatMap((column, index) => ['FF', '4WD'].map(drive => row(column, index, drive))),
}
