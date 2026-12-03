// Toyota U-Car's individual Japanese grade pages. Do not combine the body
// representative in the model history with another grade's tires or gearbox.
const gradeUrl = (model, month, id) => `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-${model}/${month}/${id}/`
const launch2000 = 'https://global.toyota/jp/detail/12743130'
const launch2005 = 'https://global.toyota/jp/newsroom/toyota/21779736.html'

export const phase29Rav4GradeContrastSpecs = {
  'rav4:3': [
    {
      id: 'toyota-200005-rav4l-wide-sport-aca20w-4at',
      grade: '2000年5月 RAV4 L ワイドスポーツ・3ドア・4人乗り・Super ECT 4AT・4WD',
      code: 'TA-ACA20W', length: 3750, width: 1785, height: 1685, wheelbase: 2280,
      turningRadius: 5.0, seats: 4, weight: 1300, drive: '4WD',
      powertrain: '1AZ-FSE 1.998L ガソリン・Super ECT 4AT',
      fuelEconomy: { cycle: '10・15', kmPerL: 14.0 },
      source: gradeUrl('RAV4L', '200005', '1000217'), launchSource: launch2000,
      sourceColumn: 'RAV4 L ワイドスポーツ・3ドア・TA-ACA20W・4WD・4AT・4人・1300kg・10・15モード14.0',
    },
    {
      id: 'toyota-200005-rav4l-wide-sport-aca20w-5mt',
      grade: '2000年5月 RAV4 L ワイドスポーツ・3ドア・4人乗り・5MT・4WD',
      code: 'TA-ACA20W', length: 3750, width: 1785, height: 1685, wheelbase: 2280,
      turningRadius: 5.0, seats: 4, weight: 1270, drive: '4WD',
      powertrain: '1AZ-FSE 1.998L ガソリン・5MT',
      fuelEconomy: { cycle: '10・15', kmPerL: 15.0 },
      source: gradeUrl('RAV4L', '200005', '1000216'), launchSource: launch2000,
      sourceColumn: 'RAV4 L ワイドスポーツ・3ドア・TA-ACA20W・4WD・5MT・4人・1270kg・10・15モード15.0',
    },
    {
      id: 'toyota-200005-rav4l-wide-sport-aca21w-4at',
      grade: '2000年5月 RAV4 L ワイドスポーツ・5ドア・5人乗り・Super ECT 4AT・4WD',
      code: 'TA-ACA21W', length: 4145, width: 1785, height: 1705, wheelbase: 2490,
      turningRadius: 5.3, seats: 5, weight: 1350, drive: '4WD',
      powertrain: '1AZ-FSE 1.998L ガソリン・Super ECT 4AT',
      fuelEconomy: { cycle: '10・15', kmPerL: 14.0 },
      source: gradeUrl('RAV4L', '200005', '1000005'), launchSource: launch2000,
      sourceColumn: 'RAV4 L ワイドスポーツ・5ドア・TA-ACA21W・4WD・4AT・5人・1350kg・10・15モード14.0',
    },
    {
      id: 'toyota-200005-rav4l-xg-aca21w-5mt',
      grade: '2000年5月 RAV4 L X Gパッケージ・5ドア・5人乗り・5MT・4WD',
      code: 'TA-ACA21W', length: 4145, width: 1735, height: 1690, wheelbase: 2490,
      turningRadius: 5.3, seats: 5, weight: 1300, drive: '4WD',
      powertrain: '1AZ-FSE 1.998L ガソリン・5MT',
      fuelEconomy: { cycle: '10・15', kmPerL: 15.0 },
      source: gradeUrl('RAV4L', '200005', '1000222'), launchSource: launch2000,
      sourceColumn: 'RAV4 L X Gパッケージ・5ドア・TA-ACA21W・4WD・5MT・5人・1300kg・10・15モード15.0',
    },
  ],
  'rav4:4': [
    {
      id: 'toyota-200511-rav4-sport-aca31w-4wd',
      grade: '2005年11月 RAV4 スポーツ・5ドア・5人乗り・Super CVT-i・4WD',
      code: 'DBA-ACA31W', length: 4335, width: 1855, height: 1685, wheelbase: 2560,
      turningRadius: 5.4, seats: 5, weight: 1530, drive: '4WD',
      powertrain: '2AZ-FE 2.362L ガソリン・Super CVT-i',
      fuelEconomy: { cycle: '10・15', kmPerL: 12.6 },
      source: gradeUrl('RAV4', '200511', '10030650'), launchSource: launch2005,
      sourceColumn: 'スポーツ・DBA-ACA31W・4WD・5人・1855mm・1530kg・10・15モード12.6',
    },
    {
      id: 'toyota-200511-rav4-x-aca31w-4wd',
      grade: '2005年11月 RAV4 X・5ドア・5人乗り・Super CVT-i・4WD',
      code: 'DBA-ACA31W', length: 4335, width: 1815, height: 1685, wheelbase: 2560,
      turningRadius: 5.1, seats: 5, weight: 1530, drive: '4WD',
      powertrain: '2AZ-FE 2.362L ガソリン・Super CVT-i',
      fuelEconomy: { cycle: '10・15', kmPerL: 12.6 },
      source: gradeUrl('RAV4', '200511', '10030651'), launchSource: launch2005,
      sourceColumn: 'X・DBA-ACA31W・4WD・5人・1815mm・1530kg・10・15モード12.6',
    },
    {
      id: 'toyota-200511-rav4-g-aca36w-ff',
      grade: '2005年11月 RAV4 G・5ドア・5人乗り・Super CVT-i・FF',
      code: 'DBA-ACA36W', length: 4335, width: 1815, height: 1685, wheelbase: 2560,
      turningRadius: 5.1, seats: 5, weight: 1460, drive: 'FF',
      powertrain: '2AZ-FE 2.362L ガソリン・Super CVT-i',
      fuelEconomy: { cycle: '10・15', kmPerL: 13.4 },
      source: gradeUrl('RAV4', '200511', '10030649'), launchSource: launch2005,
      sourceColumn: 'G・DBA-ACA36W・FF・5人・1460kg・10・15モード13.4',
    },
  ],
}
