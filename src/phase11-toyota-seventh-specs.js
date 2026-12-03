// One official release-month grade per record. Manual/CVT, certification
// revision, and seven/eight-seat layouts change the used-car decision.
// Older unlabelled fuel-economy cycles stay unset.
export const phase11ToyotaSeventhSpecs = {
  'yaris:0': [{
    id: 'toyota-200010-vitz-rs-15-ff-three-door-5mt',
    grade: '2000年10月 ヴィッツ RS 1.5L ガソリン・FF・5MT・3ドア・5人乗り',
    code: 'TA-NCP13', length: 3630, width: 1660, height: 1485,
    wheelbase: 2370, turningRadius: 5.3, seats: 5, weight: 940,
    drive: 'FF', powertrain: '1NZ-FE 1.5L ガソリン・5MT',
    source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VITZ/200010/1008650/',
  }],
  'yaris:2': [{
    id: 'toyota-201012-vitz-rs-15-ff-5mt',
    grade: '2010年12月 ヴィッツ RS 1.5L ガソリン・FF・5MT・5人乗り',
    code: 'DBA-NCP131', length: 3930, width: 1695, height: 1500,
    wheelbase: 2510, turningRadius: 5.6, seats: 5, weight: 1020,
    drive: 'FF', powertrain: '1NZ-FE 1.5L ガソリン・5MT',
    fuelEconomy: { cycle: 'JC08', kmPerL: 17.2 },
    source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VITZ/201012/10067132/',
  }],
  'prius:1': [{
    id: 'toyota-200511-prius-s-nhw20-facelift',
    grade: '2005年11月 S ハイブリッド・FF・5人乗り',
    code: 'DAA-NHW20', length: 4445, width: 1725, height: 1490,
    wheelbase: 2700, turningRadius: 5.1, seats: 5, weight: 1260,
    drive: 'FF', powertrain: '1NZ-FXE 1.5L ガソリン＋モーター・THS II・CVT',
    source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-PRIUS/200511/10030444/',
  }],
  'alphard:0': [
    {
      id: 'toyota-200504-alphard-g-ms-v6-ff-eight',
      grade: '2005年4月 アルファードG MS 3.0L ガソリン・FF・8人乗り',
      code: 'TA-MNH10W', length: 4865, width: 1830, height: 1935,
      wheelbase: 2900, turningRadius: 5.8, seats: 8, weight: 1860,
      drive: 'FF', powertrain: '1MZ-FE 3.0L ガソリン・5AT',
      source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-ALPHARD_G/200504/10027288/',
    },
    {
      id: 'toyota-200606-alphard-hybrid-g-efour-seven',
      grade: '2006年6月 アルファードハイブリッド Gエディション・4WD・7人乗り',
      code: 'DAA-ATH10W', length: 4840, width: 1805, height: 1935,
      wheelbase: 2900, turningRadius: 5.6, seats: 7, weight: 2000,
      drive: '4WD', powertrain: '2AZ-FXE 2.4L ハイブリッド・電気式4WD・CVT',
      source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-ALPHARD_HYBRID/200606/10034708/',
    },
  ],
  'alphard:1': [
    {
      id: 'toyota-200805-alphard-240s-ff-eight',
      grade: '2008年5月 240S 2.4L ガソリン・FF・8人乗り',
      code: 'DBA-ANH20W', length: 4865, width: 1840, height: 1900,
      wheelbase: 2950, turningRadius: 5.9, seats: 8, weight: 1880,
      drive: 'FF', powertrain: '2AZ-FE 2.4L ガソリン・CVT',
      fuelEconomy: { cycle: '10・15', kmPerL: 11.6 },
      source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-ALPHARD/200805/10047785/',
    },
    {
      id: 'toyota-200805-alphard-350g-ff-seven',
      grade: '2008年5月 350G 3.5L ガソリン・FF・7人乗り',
      code: 'DBA-GGH20W', length: 4850, width: 1830, height: 1890,
      wheelbase: 2950, turningRadius: 5.7, seats: 7, weight: 1960,
      drive: 'FF', powertrain: '2GR-FE 3.456L プレミアムガソリン・6 Super ECT',
      fuelEconomy: { cycle: '10・15', kmPerL: 9.5 },
      source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-ALPHARD/200805/10047804/',
    },
  ],
  'vellfire:0': [{
    id: 'toyota-200805-vellfire-24z-ff-eight',
    grade: '2008年5月 2.4Z 2.4L ガソリン・FF・8人乗り',
    code: 'DBA-ANH20W', length: 4865, width: 1840, height: 1900,
    wheelbase: 2950, turningRadius: 5.9, seats: 8, weight: 1880,
    drive: 'FF', powertrain: '2AZ-FE 2.4L ガソリン・CVT',
    fuelEconomy: { cycle: '10・15', kmPerL: 11.6 },
    source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VELLFIRE/200805/10047788/',
  }],
}
