// Daihatsu U-CATCH individual grade pages. Release month, drivetrain and
// measurement cycle are part of each record; never carry a later economy
// number back to a 2007 4AT or 2010 CVT variant.
const catalog = 'https://u-catch.daihatsu.co.jp/catalog/TANTO/'

const row = (number, month, trim, code, drive, weight, radius, economy, cycle, powertrain) => ({
  id: `daihatsu-${month.replace(/\D/g, '')}-tanto-${number}`,
  grade: `${month} ${trim}・${drive}・${powertrain.includes('CVT') ? 'CVT' : '4AT'}・4人乗り`,
  code, length: 3395, width: 1475, height: 1750,
  wheelbase: code.includes('L375S') || code.includes('L385S') ? 2490 : 2455,
  turningRadius: radius, seats: 4, weight, drive, powertrain,
  fuelEconomy: { cycle, kmPerL: economy }, source: `${catalog}GRADE__${number}/`,
  sourceColumn: `${month} / ${trim} / ${code} / ${drive}`,
})

export const phase24TantoHeritageSpecs = {
  'tanto:1': [
    row('10044866', '2007年12月', 'Xリミテッド', 'DBA-L375S', 'FF', 930, 4.2, 20.5, '10・15', 'KF-VE 0.658L ガソリン・CVT'),
    row('10044869', '2007年12月', 'Xリミテッドスペシャル', 'DBA-L375S', 'FF', 940, 4.5, 20.5, '10・15', 'KF-VE 0.658L ガソリン・CVT'),
    row('10065228', '2010年9月', 'Xスペシャル', 'DBA-L385S', '4WD', 970, 4.5, 21.0, '10・15', 'KF-VE 0.658L ガソリン・CVT'),
    row('10065234', '2010年9月', 'カスタムX', 'DBA-L385S', '4WD', 980, 4.5, 21.0, '10・15', 'KF-VE 0.658L ガソリン・CVT'),
    row('10065233', '2010年9月', 'カスタムRS', 'CBA-L385S', '4WD', 1010, 4.7, 18.2, '10・15', 'KF-DET 0.658L ガソリンICターボ・CVT'),
    row('10073421', '2011年11月', 'G', 'DBA-L375S', 'FF', 930, 4.5, 24.8, 'JC08', 'KF 0.658L ガソリン・CVT'),
  ],
  'tanto:2': [
    row('10085043', '2013年10月', 'L SA', 'DBA-LA600S', 'FF', 920, 4.4, 28.0, 'JC08', 'KF 0.658L ガソリン・CVT'),
    row('10085046', '2013年10月', 'G', 'DBA-LA610S', '4WD', 990, 4.4, 25.8, 'JC08', 'KF 0.658L ガソリン・CVT'),
    row('10085056', '2013年10月', 'カスタムRS', 'DBA-LA610S', '4WD', 1010, 4.7, 24.6, 'JC08', 'KF 0.658L ガソリンICターボ・CVT'),
    row('10093263', '2014年10月', 'L SA', 'DBA-LA610S', '4WD', 970, 4.4, 27.0, 'JC08', 'KF 0.658L ガソリン・CVT'),
    row('10093267', '2014年10月', 'カスタムX SA', 'DBA-LA600S', 'FF', 940, 4.4, 28.0, 'JC08', 'KF 0.658L ガソリン・CVT'),
  ],
}
