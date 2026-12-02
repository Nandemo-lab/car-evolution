// Archived Nissan PDF columns are 2013/2016 catalog snapshots. They do not
// certify the same fuel economy or equipment across every year of the generation.
const first = 'https://history.nissan.co.jp/ROOX/VA0/0912/PDF/roox_specification.pdf#page=1'
const second = 'https://history.nissan.co.jp/DAYZROOX/BA0/1402/PDF/dayzroox_specification.pdf#page=1'
const launch2009 = 'https://global.nissannews.com/ja-JP/releases/091201-01-j'
const launch2014 = 'https://global.nissannews.com/ja-JP/releases/140213-01-j'
const doorsFirst = 'https://history.nissan.co.jp/ROOX/VA0/0912/point_3.html'
const doorsSecond = 'https://history.nissan.co.jp/DAYZROOX/BA0/1402/point_large.html'

export const phase21RooxHeritageSpecs = {
  'roox:2': [
    { id: 'nissan-201301-roox-e-ml21s-ff', grade: '2013年1月 E・2WD・CVT・4人乗り（2013年1月版諸元）',
      code: 'DBA-ML21S', length: 3395, width: 1475, height: 1735, wheelbase: 2400,
      turningRadius: 4.2, seats: 4, weight: 920, drive: 'FF',
      powertrain: 'K6A 0.658L ガソリン・CVT', fuelEconomy: { cycle: 'JC08', kmPerL: 20.8 },
      slidingDoors: true, doorSource: doorsFirst, source: first,
      sourceTableColumn: 'E / 2WD / DBA-ML21S / 4 / 2013年1月版',
      gradeSource: 'https://history.nissan.co.jp/ROOX/VA0/0912/va00912g01.html?gradeID=G01&model=ROOX',
      releaseSource: launch2009 },
    { id: 'nissan-201301-roox-e-ml21s-4wd', grade: '2013年1月 E・4WD・CVT・4人乗り（2013年1月版諸元）',
      code: 'DBA-ML21S', length: 3395, width: 1475, height: 1745, wheelbase: 2400,
      turningRadius: 4.2, seats: 4, weight: 970, drive: '4WD',
      powertrain: 'K6A 0.658L ガソリン・CVT', fuelEconomy: { cycle: 'JC08', kmPerL: 19.2 },
      slidingDoors: true, doorSource: doorsFirst, source: first,
      sourceTableColumn: 'E / 4WD / DBA-ML21S / 4 / 2013年1月版',
      gradeSource: 'https://history.nissan.co.jp/ROOX/VA0/0912/va00912g05.html?gradeID=G05&model=ROOX',
      releaseSource: launch2009 },
    { id: 'nissan-201301-roox-highwaystar-turbo-ml21s-ff', grade: '2013年1月 ハイウェイスター ターボ・2WD・CVT・4人乗り（2013年1月版諸元）',
      code: 'CBA-ML21S', length: 3395, width: 1475, height: 1735, wheelbase: 2400,
      turningRadius: 4.5, seats: 4, weight: 960, drive: 'FF',
      powertrain: 'K6A 0.658L ガソリンICターボ・CVT', fuelEconomy: { cycle: 'JC08', kmPerL: 18.8 },
      slidingDoors: true, doorSource: doorsFirst, source: first,
      sourceTableColumn: 'ハイウェイスター ターボ / 2WD / CBA-ML21S / 4 / 2013年1月版',
      gradeSource: 'https://history.nissan.co.jp/ROOX/VA0/0912/va00912g04.html?gradeID=G04&model=ROOX',
      releaseSource: launch2009 },
  ],
  'roox:3': [
    { id: 'nissan-201610-dayz-roox-s-b21a-ff', grade: '2016年10月 デイズ ルークス S・2WD・CVT・4人乗り（2016年10月版諸元）',
      code: 'DBA-B21A', length: 3395, width: 1475, height: 1775, wheelbase: 2430,
      turningRadius: 4.4, seats: 4, weight: 920, drive: 'FF',
      powertrain: '3B20 0.659L ガソリン・CVT', fuelEconomy: { cycle: 'JC08', kmPerL: 22.0 },
      slidingDoors: true, doorSource: doorsSecond, source: second,
      sourceTableColumn: 'デイズ ルークス S / 2WD / DBA-B21A / 4 / 2016年10月版',
      gradeSource: 'https://history.nissan.co.jp/DAYZROOX/BA0/1402/ba01402g01.html?gradeID=G01&model=DAYZROOX',
      releaseSource: launch2014 },
    { id: 'nissan-201610-dayz-roox-s-b21a-4wd', grade: '2016年10月 デイズ ルークス S・4WD・CVT・4人乗り（2016年10月版諸元）',
      code: 'DBA-B21A', length: 3395, width: 1475, height: 1775, wheelbase: 2430,
      turningRadius: 4.4, seats: 4, weight: 970, drive: '4WD',
      powertrain: '3B20 0.659L ガソリン・CVT', fuelEconomy: { cycle: 'JC08', kmPerL: 21.8 },
      slidingDoors: true, doorSource: doorsSecond, source: second,
      sourceTableColumn: 'デイズ ルークス S / 4WD / DBA-B21A / 4 / 2016年10月版',
      gradeSource: 'https://history.nissan.co.jp/DAYZROOX/BA0/1402/ba01402g07.html?gradeID=G07&model=DAYZROOX',
      releaseSource: launch2014 },
  ],
}
