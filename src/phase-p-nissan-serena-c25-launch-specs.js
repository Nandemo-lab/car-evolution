// Nissan's C25 archive lists the launch 20RS/20RX and 20S/20G separately.
// The Highway Star body uses CC25/CNC25 and is deliberately excluded here:
// its type code is not registered on this generation's comparison index.
const specificationSource = 'https://history.nissan.co.jp/SERENA/C25/0505/GRADE/data02.html'
const releaseSource = 'https://global.nissannews.com/ja-JP/releases/050531-01-j'
const gradePages = {
  '20RS:FF': 'main1_2.html', '20RX:FF': 'main1_3.html',
  '20S:FF': 'main1_1.html', '20G:FF': 'main1_4.html',
  '20RS:4WD': 'main1_7.html', '20RX:4WD': 'main1_8.html',
  '20S:4WD': 'main1_6.html', '20G:4WD': 'main1_9.html',
}

const row = (trim, drive, length, code) => ({
  id: `nissan-phase-p-200505-serena-c25-${trim.toLowerCase()}-${drive.toLowerCase()}`,
  grade: `2005年5月 ${trim}・${drive}・8人乗り（発売時のMR20DE/CVT、標準タイヤ）`,
  code, length, width: 1695, height: drive === 'FF' ? 1840 : 1850,
  wheelbase: 2860, turningRadius: 5.5, seats: 8, drive,
  powertrain: 'MR20DE 1.997L ガソリン・エクストロニックCVT',
  fuelEconomy: { cycle: '10・15', kmPerL: drive === 'FF' ? 13.2 : 12.0 },
  source: `https://history.nissan.co.jp/SERENA/C25/0505/GRADE/${gradePages[`${trim}:${drive}`]}`,
  specificationSource, releaseSource,
  sourceCondition: '日産C25公式Webカタログの通常車体列。20RS/20RXは全長4690mm、20S/20Gは4650mm。車重は結合セルのグレード対応が判読しにくいため掲載しない。2WDの20RS/20RXで16インチタイヤ装着時は回転半径5.7mとなる。燃費は10・15モードでありJC08/WLTCと直接比較しない。',
})

export const phasePNissanSerenaC25LaunchSpecs = {
  'serena:2': [
    row('20RS', 'FF', 4690, 'DBA-C25'),
    row('20RX', 'FF', 4690, 'DBA-C25'),
    row('20S', 'FF', 4650, 'DBA-C25'),
    row('20G', 'FF', 4650, 'DBA-C25'),
    row('20RS', '4WD', 4690, 'DBA-NC25'),
    row('20RX', '4WD', 4690, 'DBA-NC25'),
    row('20S', '4WD', 4650, 'DBA-NC25'),
    row('20G', '4WD', 4650, 'DBA-NC25'),
  ],
}
