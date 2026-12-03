// Toyota individual grade records, November 2000 V6. The 2.4L package
// variants are in phase69; their fuel type and economy must not carry over.
export const phase70ToyotaHarrierV62000Specs = {
  'harrier:0': [
    {
      id: 'toyota-200011-harrier-v6-base-ff',
      grade: '2000年11月 ハリアー3.0・V6・FF・5人乗り',
      code: 'TA-MCU10W', length: 4575, width: 1815, height: 1665,
      wheelbase: 2615, turningRadius: 5.7, seats: 5, weight: 1650,
      drive: 'FF', powertrain: '1MZ-FE 2.994L V6 ガソリン・4AT',
      fuelEconomy: { cycle: '10・15', kmPerL: 9.5 },
      source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-HARRIER/200011/1008750/',
      sourceCondition: '使用燃料は無鉛プレミアム。2000年11月3.0標準FFの個別諸元。',
    },
    {
      id: 'toyota-200011-harrier-v6-g-ff',
      grade: '2000年11月 ハリアー3.0 Gパッケージ・V6・FF・5人乗り',
      code: 'TA-MCU10W', length: 4575, width: 1815, height: 1665,
      wheelbase: 2615, turningRadius: 5.7, seats: 5, weight: 1630,
      drive: 'FF', powertrain: '1MZ-FE 2.994L V6 ガソリン・4AT',
      fuelEconomy: { cycle: '10・15', kmPerL: 9.5 },
      source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-HARRIER/200011/1008752/',
      sourceCondition: '使用燃料は無鉛プレミアム。2000年11月3.0 Gの個別諸元。',
    },
    {
      id: 'toyota-200011-harrier-v6-four-base',
      grade: '2000年11月 ハリアー3.0 FOUR・V6・4WD・5人乗り',
      code: 'TA-MCU15W', length: 4575, width: 1815, height: 1665,
      wheelbase: 2615, turningRadius: 5.7, seats: 5, weight: 1750,
      drive: '4WD', powertrain: '1MZ-FE 2.994L V6 ガソリン・4AT',
      fuelEconomy: { cycle: '10・15', kmPerL: 9.0 },
      source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-HARRIER/200011/1008753/',
      sourceCondition: '使用燃料は無鉛プレミアム。2000年11月3.0 FOURの個別諸元。',
    },
  ],
}
