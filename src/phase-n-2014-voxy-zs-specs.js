// January 2014 VOXY ZS launch grades, each fixed to an individual Toyota U-Car record.
// The 7/8-seat choice is distinct from the FF/4WD height, mass and JC08 difference.
export const phaseN2014VoxyZsSpecs = {
  'voxy:2': [
    {
      id: 'toyota-201401-voxy-zs-ff-seven',
      grade: '2014年1月 ZS・2.0L ガソリン・FF・7人乗り',
      code: 'DBA-ZRR80W', length: 4710, width: 1730, height: 1825,
      wheelbase: 2850, turningRadius: 5.5, seats: 7, weight: 1600,
      drive: 'FF', powertrain: '3ZR-FAE 1.986L レギュラーガソリン・Super CVT-i',
      fuelEconomy: { cycle: 'JC08', kmPerL: 16.0 },
      source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VOXY/201401/10086684/',
      sourceCondition: '2014年1月発売型の個別諸元。FF 7人、全高1825mm、車両重量1600kg、JC08を固定。',
    },
    {
      id: 'toyota-201401-voxy-zs-ff-eight',
      grade: '2014年1月 ZS・2.0L ガソリン・FF・8人乗り',
      code: 'DBA-ZRR80W', length: 4710, width: 1730, height: 1825,
      wheelbase: 2850, turningRadius: 5.5, seats: 8, weight: 1600,
      drive: 'FF', powertrain: '3ZR-FAE 1.986L レギュラーガソリン・Super CVT-i',
      fuelEconomy: { cycle: 'JC08', kmPerL: 16.0 },
      source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VOXY/201401/10086689/',
      sourceCondition: '2014年1月発売型の個別諸元。FF 8人で、同型式の7人仕様と席数を区別。',
    },
    {
      id: 'toyota-201401-voxy-zs-four-seven',
      grade: '2014年1月 ZS・2.0L ガソリン・4WD・7人乗り',
      code: 'DBA-ZRR85W', length: 4710, width: 1730, height: 1870,
      wheelbase: 2850, turningRadius: 5.5, seats: 7, weight: 1680,
      drive: '4WD', powertrain: '3ZR-FAE 1.986L レギュラーガソリン・Super CVT-i',
      fuelEconomy: { cycle: 'JC08', kmPerL: 14.8 },
      source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VOXY/201401/10086686/',
      sourceCondition: '2014年1月発売型の個別諸元。4WD 7人、全高1870mm、車両重量1680kg、JC08を固定。',
    },
  ],
}
