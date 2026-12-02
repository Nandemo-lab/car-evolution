// Each row is one separately documented physical configuration on Daihatsu's
// official grade catalog. Later facelifts must not inherit these launch figures.
const launch2006 = 'https://www.daihatsu.com/jp/news/2006/20061005-01.html'
const launch2010 = 'https://www.daihatsu.com/jp/news/2010/20101213-03.html'

export const phase21MoveLegacySpecs = {
  'move:2': [
    { id: 'daihatsu-200610-move-l-l175s-ff-5mt', grade: '2006年10月 L・FF・5MT・4人乗り',
      code: 'DBA-L175S', length: 3395, width: 1475, height: 1630, wheelbase: 2490,
      turningRadius: 4.3, seats: 4, weight: 810, drive: 'FF',
      powertrain: 'KF-VE 0.658L ガソリン・5MT', fuelEconomy: { cycle: '10・15', kmPerL: 23.5 },
      source: 'https://u-catch.daihatsu.co.jp/catalog/MOVE/GRADE__10036481/', releaseSource: launch2006,
      sourceColumn: '2006年10月 / L / DBA-L175S / FF' },
  ],
  'move:3': [
    { id: 'daihatsu-201012-move-l-la100s-ff-cvt', grade: '2010年12月 L・FF・CVT・4人乗り',
      code: 'DBA-LA100S', length: 3395, width: 1475, height: 1635, wheelbase: 2455,
      turningRadius: 4.4, seats: 4, weight: 810, drive: 'FF',
      powertrain: 'KF 0.658L ガソリン・CVT', fuelEconomy: { cycle: '10・15', kmPerL: 25.0 },
      source: 'https://u-catch.daihatsu.co.jp/catalog/MOVE/GRADE__10066862/', releaseSource: launch2010,
      sourceColumn: '2010年12月 / L / DBA-LA100S / FF' },
    { id: 'daihatsu-201012-move-x-la110s-4wd-cvt', grade: '2010年12月 X・4WD・CVT・4人乗り',
      code: 'DBA-LA110S', length: 3395, width: 1475, height: 1635, wheelbase: 2455,
      turningRadius: 4.4, seats: 4, weight: 860, drive: '4WD',
      powertrain: 'KF 0.658L ガソリン・CVT', fuelEconomy: { cycle: '10・15', kmPerL: 24.5 },
      source: 'https://u-catch.daihatsu.co.jp/catalog/MOVE/GRADE__10066865/', releaseSource: launch2010,
      sourceColumn: '2010年12月 / X / DBA-LA110S / 4WD' },
  ],
}
