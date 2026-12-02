// Exact Japanese-market catalog entries. The five door and drive differences
// are material configurations, not duplicate trims of one physical vehicle.
const launch1994 = 'https://global.toyota/pages/news/older/images/1994/05/10/19940510_01_jp.pdf'
const launch2000 = 'https://global.toyota/jp/detail/12743130'
const launch2005 = 'https://global.toyota/jp/newsroom/toyota/21779736.html'

export const phase21Rav4LegacySpecs = {
  'rav4:2': [
    { id: 'toyota-199405-rav4j-sxa10g-3door-5mt', grade: '1994年5月 RAV4 J・3ドア・4人乗り・5MT・フルタイム4WD',
      code: 'E-SXA10G', length: 3695, width: 1695, height: 1655, wheelbase: 2200,
      turningRadius: 5.0, seats: 4, weight: 1150, drive: '4WD',
      powertrain: '3S-FE 1.998L ガソリン・5MT', fuelEconomy: { cycle: '10・15', kmPerL: 12.6 },
      source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4J/199405/1006280/', launchSource: launch1994,
      sourceColumn: 'RAV4 J・3ドア・E-SXA10G・4WD・5MT・4人・1150kg・10・15モード12.6' },
    { id: 'toyota-199504-rav4j-sxa11g-5door-at', grade: '1995年4月 RAV4 J V E仕様・5ドア・5人乗り・ECT-S・フルタイム4WD',
      code: 'E-SXA11G', length: 4105, width: 1695, height: 1660, wheelbase: 2410,
      turningRadius: 5.4, seats: 5, weight: 1230, drive: '4WD',
      powertrain: '3S-FE 1.998L ガソリン・ECT-S 4AT', fuelEconomy: { cycle: '10・15', kmPerL: 11.0 },
      source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4J/199504/1006279/', launchSource: 'https://global.toyota/en/detail/7886444',
      sourceColumn: 'RAV4 J V E仕様・5ドア・E-SXA11G・4WD・ECT-S・5人・1230kg・10・15モード11.0' },
  ],
  'rav4:3': [
    { id: 'toyota-200005-rav4j-zca25w-xg-3door-ff', grade: '2000年5月 RAV4 J X Gパッケージ・3ドア・4人乗り・Super ECT・FF',
      code: 'TA-ZCA25W', length: 3750, width: 1735, height: 1670, wheelbase: 2280,
      turningRadius: 5.0, seats: 4, weight: 1140, drive: 'FF',
      powertrain: '1ZZ-FE 1.794L ガソリン・Super ECT 4AT', fuelEconomy: { cycle: '10・15', kmPerL: 14.4 },
      source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4J/200005/1000131/', launchSource: launch2000,
      sourceColumn: 'X Gパッケージ・3ドア・TA-ZCA25W・FF・4人・1140kg・10・15モード14.4' },
    { id: 'toyota-200005-rav4l-aca21w-x-5door-4wd', grade: '2000年5月 RAV4 L X・5ドア・5人乗り・Super ECT・フルタイム4WD',
      code: 'TA-ACA21W', length: 4145, width: 1735, height: 1690, wheelbase: 2490,
      turningRadius: 5.3, seats: 5, weight: 1330, drive: '4WD',
      powertrain: '1AZ-FSE 1.998L ガソリン・Super ECT 4AT', fuelEconomy: { cycle: '10・15', kmPerL: 14.0 },
      source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4L/200005/1000105/', launchSource: launch2000,
      sourceColumn: 'X・5ドア・TA-ACA21W・4WD・5人・1330kg・10・15モード14.0' },
  ],
  'rav4:4': [
    { id: 'toyota-200511-rav4-x-aca36w-ff', grade: '2005年11月 RAV4 X・5ドア・5人乗り・Super CVT-i・FF',
      code: 'DBA-ACA36W', length: 4335, width: 1815, height: 1685, wheelbase: 2560,
      turningRadius: 5.1, seats: 5, weight: 1470, drive: 'FF',
      powertrain: '2AZ-FE 2.362L ガソリン・Super CVT-i', fuelEconomy: { cycle: '10・15', kmPerL: 13.4 },
      source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4/200511/10030653/', launchSource: launch2005,
      sourceColumn: 'X・DBA-ACA36W・FF・5人・1470kg・10・15モード13.4' },
    { id: 'toyota-200511-rav4-g-aca31w-4wd', grade: '2005年11月 RAV4 G・5ドア・5人乗り・Super CVT-i・フルタイム4WD',
      code: 'DBA-ACA31W', length: 4335, width: 1815, height: 1685, wheelbase: 2560,
      turningRadius: 5.1, seats: 5, weight: 1520, drive: '4WD',
      powertrain: '2AZ-FE 2.362L ガソリン・Super CVT-i', fuelEconomy: { cycle: '10・15', kmPerL: 12.6 },
      source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4/200511/10030648/', launchSource: launch2005,
      sourceColumn: 'G・DBA-ACA31W・4WD・5人・1520kg・10・15モード12.6' },
  ],
}
