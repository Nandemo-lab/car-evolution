// Official grade-specific 7/8-seat and standard/aero configurations. These
// alter the interior layout or parking dimensions of the older minivans.
export const phase11ToyotaTenthSpecs = {
  'alphard:0': [
    {
      id: 'toyota-200504-alphard-g-as-24-ff-seven',
      grade: '2005年4月 アルファードG AS 2.4L ガソリン・FF・7人乗り',
      code: 'DBA-ANH10W', length: 4865, width: 1830, height: 1935,
      wheelbase: 2900, turningRadius: 5.8, seats: 7, weight: 1790,
      drive: 'FF', powertrain: '2AZ-FE 2.4L ガソリン・4AT',
      fuelEconomy: { cycle: '10・15', kmPerL: 9.7 },
      source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-ALPHARD_G/200504/10027292/',
    },
    {
      id: 'toyota-200307-alphard-g-ms-v6-4wd-eight',
      grade: '2003年7月 アルファードG MS 3.0L ガソリン・4WD・8人乗り',
      code: 'TA-MNH15W', length: 4845, width: 1830, height: 1935,
      wheelbase: 2900, turningRadius: 5.8, seats: 8, weight: 1950,
      drive: '4WD', powertrain: '1MZ-FE 3.0L ガソリン・4AT',
      source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-ALPHARD_G/200307/10011188/',
    },
  ],
  'alphard:1': [
    {
      id: 'toyota-200808-alphard-240s-24-4wd-seven',
      grade: '2008年8月 240S 2.4L ガソリン・4WD・7人乗り',
      code: 'DBA-ANH25W', length: 4865, width: 1840, height: 1915,
      wheelbase: 2950, turningRadius: 5.9, seats: 7, weight: 1960,
      drive: '4WD', powertrain: '2AZ-FE 2.4L ガソリン・CVT',
      fuelEconomy: { cycle: '10・15', kmPerL: 11.4 },
      source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-ALPHARD/200808/10047794/',
    },
    {
      id: 'toyota-200805-alphard-350g-35-4wd-eight',
      grade: '2008年5月 350G 3.5L ガソリン・4WD・8人乗り',
      code: 'DBA-GGH25W', length: 4850, width: 1830, height: 1905,
      wheelbase: 2950, turningRadius: 5.7, seats: 8, weight: 2010,
      drive: '4WD', powertrain: '2GR-FE 3.456L プレミアムガソリン・6 Super ECT',
      fuelEconomy: { cycle: '10・15', kmPerL: 9.4 },
      source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-ALPHARD/200805/10047824/',
    },
  ],
  'vellfire:0': [
    {
      id: 'toyota-200805-vellfire-35v-ff-seven',
      grade: '2008年5月 3.5V 3.5L ガソリン・FF・7人乗り',
      code: 'DBA-GGH20W', length: 4850, width: 1830, height: 1890,
      wheelbase: 2950, turningRadius: 5.7, seats: 7, weight: 1960,
      drive: 'FF', powertrain: '2GR-FE 3.5L ガソリン・6AT',
      fuelEconomy: { cycle: '10・15', kmPerL: 9.5 },
      source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VELLFIRE/200805/10047809/',
    },
    {
      id: 'toyota-200805-vellfire-24v-ff-seven',
      grade: '2008年5月 2.4V 2.4L ガソリン・FF・7人乗り',
      code: 'DBA-ANH20W', length: 4850, width: 1830, height: 1890,
      wheelbase: 2950, turningRadius: 5.7, seats: 7, weight: 1900,
      drive: 'FF', powertrain: '2AZ-FE 2.4L ガソリン・CVT',
      fuelEconomy: { cycle: '10・15', kmPerL: 11.6 },
      source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VELLFIRE/200805/10047781/',
    },
    {
      id: 'toyota-200805-vellfire-35v-ff-eight',
      grade: '2008年5月 3.5V 3.5L ガソリン・FF・8人乗り',
      code: 'DBA-GGH20W', length: 4850, width: 1830, height: 1890,
      wheelbase: 2950, turningRadius: 5.7, seats: 8, weight: 1950,
      drive: 'FF', powertrain: '2GR-FE 3.456L プレミアムガソリン・6 Super ECT',
      fuelEconomy: { cycle: '10・15', kmPerL: 9.5 },
      source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VELLFIRE/200805/10047811/',
    },
  ],
}
