// Daihatsu U-CATCH's individual December 2010 catalog entries. Keep launch
// 10・15 values separate from later JC08 revisions of the same model codes.
const releaseSource = 'https://www.daihatsu.com/jp/news/2010/20101213-03.html'

export const phase23MoveLaunchGrades = {
  'move:3': [
    { id: 'daihatsu-201012-move-x-limited-la100s-ff-cvt', grade: '2010年12月 Xリミテッド・FF・CVT・4人乗り',
      code: 'DBA-LA100S', length: 3395, width: 1475, height: 1635, wheelbase: 2455,
      turningRadius: 4.4, seats: 4, weight: 810, drive: 'FF',
      powertrain: 'KF 0.658L ガソリン・CVT', fuelEconomy: { cycle: '10・15', kmPerL: 27.0 },
      source: 'https://u-catch.daihatsu.co.jp/catalog/MOVE/GRADE__10066860/', releaseSource,
      sourceColumn: '2010年12月 / Xリミテッド / DBA-LA100S / FF' },
    { id: 'daihatsu-201012-move-custom-x-limited-la110s-4wd-cvt', grade: '2010年12月 カスタムXリミテッド・4WD・CVT・4人乗り',
      code: 'DBA-LA110S', length: 3395, width: 1475, height: 1635, wheelbase: 2455,
      turningRadius: 4.4, seats: 4, weight: 870, drive: '4WD',
      powertrain: 'KF 0.658L ガソリン・CVT', fuelEconomy: { cycle: '10・15', kmPerL: 22.5 },
      source: 'https://u-catch.daihatsu.co.jp/catalog/MOVE/GRADE__10066874/', releaseSource,
      sourceColumn: '2010年12月 / カスタムXリミテッド / DBA-LA110S / 4WD' },
    { id: 'daihatsu-201012-move-custom-rs-la110s-4wd-cvt', grade: '2010年12月 カスタムRS・4WD・CVT・4人乗り',
      code: 'CBA-LA110S', length: 3395, width: 1475, height: 1620, wheelbase: 2455,
      turningRadius: 4.7, seats: 4, weight: 890, drive: '4WD',
      powertrain: 'KF 0.658L ガソリンICターボ・CVT', fuelEconomy: { cycle: '10・15', kmPerL: 21.0 },
      source: 'https://u-catch.daihatsu.co.jp/catalog/MOVE/GRADE__10066872/', releaseSource,
      sourceColumn: '2010年12月 / カスタムRS / CBA-LA110S / 4WD' },
  ],
}
