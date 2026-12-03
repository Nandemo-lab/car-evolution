// Individually dated Daihatsu U-CATCH pages for the 2006 fourth-generation
// Move. Standard, Custom, NA, turbo, 4AT and CVT are distinct configurations.
const source = number => `https://u-catch.daihatsu.co.jp/catalog/MOVE/GRADE__${number}/`
const releaseSource = 'https://www.daihatsu.com/jp/news/2006/20061005-01.html'

const row = (number, trim, code, drive, transmission, height, weight, radius, economy, turbo = false) => ({
  id: `daihatsu-200610-move-${number}`,
  grade: `2006年10月 ${trim}・${drive}・${transmission}・4人乗り`,
  code, length: 3395, width: 1475, height, wheelbase: 2490,
  turningRadius: radius, seats: 4, weight, drive,
  powertrain: `KF-${turbo ? 'DET' : 'VE'} 0.658L ガソリン${turbo ? 'ICターボ' : ''}・${transmission}`,
  fuelEconomy: { cycle: '10・15', kmPerL: economy },
  source: source(number), releaseSource,
  sourceColumn: `2006年10月 / ${trim} / ${code} / ${drive}`,
})

export const phase25Move2006Specs = {
  'move:2': [
    row('10036495', 'X', 'DBA-L175S', 'FF', '4AT', 1630, 820, 4.3, 21.0),
    row('10036490', 'Xリミテッド', 'DBA-L175S', 'FF', 'CVT', 1630, 840, 4.5, 23.0),
    row('10036487', 'カスタムX', 'DBA-L185S', '4WD', '4AT', 1630, 880, 4.5, 19.8),
    row('10036485', 'カスタムXリミテッド', 'DBA-L175S', 'FF', 'CVT', 1630, 850, 4.5, 23.0),
    row('10036494', 'カスタムXリミテッド', 'DBA-L185S', '4WD', 'CVT', 1630, 890, 4.5, 22.0),
    row('10036486', 'カスタムR', 'CBA-L175S', 'FF', '4AT', 1630, 850, 4.5, 18.6, true),
    row('10036493', 'カスタムR', 'CBA-L185S', '4WD', '4AT', 1630, 900, 4.5, 18.0, true),
    row('10036492', 'カスタムRS', 'CBA-L185S', '4WD', 'CVT', 1615, 930, 4.7, 19.8, true),
  ],
}
