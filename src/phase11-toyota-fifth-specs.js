// Toyota grade pages with materially different drive, engine or seating.
// Unlabelled old-cycle values and PHEV gasoline/charged operation remain unset.
export const phase11ToyotaFifthSpecs = {
  'yaris:0': [{
    id: 'toyota-199908-vitz-u-13-4wd-5mt',
    grade: '1999年8月 ヴィッツ U 1.3L ガソリン・4WD・5MT・5人乗り',
    code: 'GH-NCP15', length: 3610, width: 1660, height: 1510,
    wheelbase: 2370, turningRadius: 4.3, seats: 5, weight: 970,
    drive: '4WD', powertrain: '2NZ-FE 1.3L ガソリン・5MT',
    source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VITZ/199908/1003930/',
  }],
  'yaris:1': [{
    id: 'toyota-200502-vitz-f-13-4wd-4at',
    grade: '2005年2月 ヴィッツ F 1.3L ガソリン・4WD・4AT・5人乗り',
    code: 'CBA-NCP95', length: 3750, width: 1695, height: 1540,
    wheelbase: 2460, turningRadius: 4.4, seats: 5, weight: 1100,
    drive: '4WD', powertrain: '2NZ-FE 1.3L ガソリン・4AT',
    source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VITZ/200502/10026144/',
  }],
  'vellfire:0': [
    {
      id: 'toyota-200805-vellfire-35v-4wd-seven',
      grade: '2008年5月 3.5V ガソリン・4WD・7人乗り',
      code: 'DBA-GGH25W', length: 4850, width: 1830, height: 1905,
      wheelbase: 2950, turningRadius: 5.7, seats: 7, weight: 2030,
      drive: '4WD', powertrain: '2GR-FE 3.5L ガソリン・6AT',
      fuelEconomy: { cycle: '10・15', kmPerL: 9.1 },
      source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VELLFIRE/200805/10047826/',
    },
    {
      id: 'toyota-200808-vellfire-24z-4wd-seven',
      grade: '2008年8月 2.4Z ガソリン・4WD・7人乗り',
      code: 'DBA-ANH25W', length: 4865, width: 1840, height: 1915,
      wheelbase: 2950, turningRadius: 5.9, seats: 7, weight: 1960,
      drive: '4WD', powertrain: '2AZ-FE 2.4L ガソリン・CVT',
      fuelEconomy: { cycle: '10・15', kmPerL: 11.4 },
      source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VELLFIRE/200808/10047799/',
    },
  ],
  'vellfire:2': [
    {
      id: 'toyota-202306-vellfire-z-premier-hev-efour',
      grade: '2023年6月 ハイブリッド Z Premier E-Four・7人乗り',
      code: '6AA-AAHH45W', length: 4995, width: 1850, height: 1945,
      wheelbase: 3000, turningRadius: 5.9, seats: 7, weight: 2250,
      drive: '4WD', powertrain: 'A25A-FXS 2.5L ハイブリッド・E-Four・CVT',
      fuelEconomy: { cycle: 'WLTC', kmPerL: 16.7 },
      source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VELLFIRE_HYBRID/202306/10149475/',
    },
    {
      id: 'toyota-202501-vellfire-executive-phev-efour-six',
      grade: '2025年1月 プラグインハイブリッド Executive Lounge E-Four・6人乗り',
      code: '6LA-AAHP45W', length: 4995, width: 1850, height: 1945,
      wheelbase: 3000, turningRadius: 5.9, seats: 6, weight: 2470,
      drive: '4WD', powertrain: 'A25A-FXS 2.5L プラグインハイブリッド（PHEV）・E-Four・CVT',
      // Toyota's individual 2025-01 PHEV page lists 16.7 km/L under WLTC;
      // the separate field never feeds HEV fuel differences or shared-price costs.
      phevWltcFuelEconomy: { cycle: 'WLTC', kmPerL: 16.7 },
      source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VELLFIRE_PHEV/202501/10155726/',
    },
  ],
  'alphard:3': [
    {
      id: 'toyota-202501-alphard-executive-phev-efour-six',
      grade: '2025年1月 プラグインハイブリッド Executive Lounge E-Four・6人乗り',
      code: '6LA-AAHP45W', length: 4995, width: 1850, height: 1945,
      wheelbase: 3000, turningRadius: 5.9, seats: 6, weight: 2470,
      drive: '4WD', powertrain: 'A25A-FXS 2.5L プラグインハイブリッド（PHEV）・E-Four・CVT',
      // The individual 2025-01 Alphard PHEV page lists WLTC 16.7 km/L;
      // this PHEV-specific figure is not a shared-price fuel-cost input.
      phevWltcFuelEconomy: { cycle: 'WLTC', kmPerL: 16.7 },
      source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-ALPHARD_PHEV/202501/10155736/',
    },
    {
      id: 'toyota-202501-alphard-spacious-lounge-hev-four',
      grade: '2025年1月 ハイブリッド Spacious Lounge E-Four・4人乗り',
      code: '6AA-AAHH45W', length: 4995, width: 1850, height: 1945,
      wheelbase: 3000, turningRadius: 5.9, seats: 4, weight: 2310,
      drive: '4WD', powertrain: 'A25A-FXS 2.5L ハイブリッド・E-Four・CVT',
      source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-ALPHARD_HYBRID/202501/10155745/',
    },
  ],
}
