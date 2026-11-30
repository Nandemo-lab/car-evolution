// Manufacturer grade pages checked on 2026-11-30. Each entry fixes one
// release month, grade and drivetrain; missing fields are intentionally omitted.
export const phase6CatalogSpecs = {
  // The SUBARU U-Car grade pages fix the registration code and measurements.
  // Their stock photos may show a different grade, so they certify no exterior.
  'forester:4': [
    { id: 'subaru-201807-premium-awd', grade: '2018年7月 Premium 2.5Lガソリン AWD・5人乗り', code: '5BA-SK9', length: 4625, width: 1815, height: 1715, wheelbase: 2670, turningRadius: 5.4, seats: 5, weight: 1530, drive: 'AWD', powertrain: '2.5L ガソリン', fuelEconomy: { cycle: 'JC08', kmPerL: 14.6 }, source: 'https://ucar.subaru.jp/php/catalog/grade.php?baitai=iphone&cat_id=10116368' },
  ],
  'forester:5': [
    { id: 'subaru-202504-sport-awd', grade: '2025年4月 SPORT 1.8Lターボ AWD・5人乗り', code: '3BA-SL5', length: 4655, width: 1830, height: 1730, wheelbase: 2670, turningRadius: 5.4, seats: 5, weight: 1640, drive: 'AWD', powertrain: '1.8L 直噴ターボ', source: 'https://ucar.subaru.jp/php/catalog/grade.php?cat_id=10157609' },
  ],
  // The earlier generation was sold domestically as SUBARU XV. Keep its GT
  // type separate from the later GU Crosstrek name and hybrid powertrains.
  'crosstrek:1': [
    { id: 'subaru-xv-201705-20il-awd', grade: '2017年5月 SUBARU XV 2.0i-L EyeSight AWD・5人乗り', code: 'DBA-GT7', length: 4465, width: 1800, height: 1550, wheelbase: 2670, turningRadius: 5.4, seats: 5, weight: 1420, drive: 'AWD', powertrain: '2.0L ガソリン', source: 'https://ucar.subaru.jp/php/catalog/grade.php?baitai=iphone&cat_id=10109295' },
  ],
  'crosstrek:2': [
    { id: 'subaru-202409-touring-fwd', grade: '2024年9月 Touring 2.0L e-BOXER FWD・5人乗り', code: '5AA-GUD', length: 4480, width: 1800, height: 1575, wheelbase: 2670, turningRadius: 5.4, seats: 5, weight: 1550, drive: 'FF', powertrain: '2.0L e-BOXER', source: 'https://ucar.subaru.jp/php/catalog/grade.php?baitai=iphone&cat_id=10154625' },
    { id: 'subaru-202412-premium-shev-ex-awd', grade: '2024年12月 Premium S:HEV EX 2.5L AWD・5人乗り', code: '5AA-GUF', length: 4480, width: 1800, height: 1575, wheelbase: 2670, turningRadius: 5.4, seats: 5, weight: 1660, drive: 'AWD', powertrain: '2.5L ストロングハイブリッド', fuelEconomy: { cycle: 'WLTC', kmPerL: 18.9 }, fuelEconomySource: 'https://www.subaru.co.jp/news/2024_12_05_160746/', source: 'https://ucar.subaru.jp/php/catalog/grade.php?baitai=iphone&cat_id=10155519' },
  ],
  'levorg:0': [
    { id: 'subaru-201406-16gt-eyesight-awd', grade: '2014年6月 1.6GT EyeSight AWD・5人乗り', code: 'DBA-VM4', length: 4690, width: 1780, height: 1485, wheelbase: 2650, turningRadius: 5.4, seats: 5, weight: 1530, drive: 'AWD', powertrain: '1.6L 直噴ターボ', fuelEconomy: { cycle: 'JC08', kmPerL: 17.4 }, source: 'https://ucar.subaru.jp/php/catalog/grade.php?baitai=iphone&cat_id=10087763' },
  ],
  'levorg:1': [
    { id: 'subaru-202010-gth-ex-awd', grade: '2020年10月 GT-H EX 1.8Lターボ AWD・5人乗り', code: '4BA-VN5', length: 4755, width: 1795, height: 1500, wheelbase: 2670, turningRadius: 5.5, seats: 5, weight: 1570, drive: 'AWD', powertrain: '1.8L 直噴ターボ', source: 'https://ucar.subaru.jp/php/catalog/grade.php?cat_id=10131443' },
  ],
  'freed:2': [
    { id: 'honda-202406-air-gas-ff', grade: '2024年6月 AIR ガソリン FF・6人乗り', code: '5BA-GT1', length: 4310, width: 1695, height: 1755, wheelbase: 2740, seats: 6, drive: 'FF', powertrain: '1.5L ガソリン', source: 'https://www.honda.co.jp/factbook/auto/FREED/202406/4240627-freed.pdf', sourceColumn: 'AIR ガソリン / FF / 5BA-GT1' },
    { id: 'honda-202406-air-ehev-ff', grade: '2024年6月 e:HEV AIR FF・6人乗り', code: '6AA-GT5', length: 4310, width: 1695, height: 1755, wheelbase: 2740, seats: 6, drive: 'FF', powertrain: '1.5L ハイブリッド', source: 'https://www.honda.co.jp/factbook/auto/FREED/202406/4240627-freed.pdf', sourceColumn: 'e:HEV AIR / FF / 6AA-GT5' },
  ],
  // Nissan's 2021 C27 and 2022 C28 specification sheets distinguish the
  // drivetrain and seating layout. Variant-dependent values stay absent.
  'serena:4': [
    { id: 'nissan-c27-202111-epower-xv', grade: '2021年11月 e-POWER XV FF・7人乗り', code: '6AA-HC27', length: 4685, width: 1695, height: 1865, wheelbase: 2860, seats: 7, weight: 1760, drive: 'FF', powertrain: 'e-POWER', source: 'https://history.nissan.co.jp/ARCHIVES/PDF/SERENA/C27/20211124/serena_specsheet.pdf' },
  ],
  'serena:5': [
    { id: 'nissan-c28-202211-x-ff', grade: '2022年11月 X ガソリン FF・8人乗り', code: '5BA-C28', length: 4690, width: 1695, height: 1870, wheelbase: 2870, seats: 8, drive: 'FF', powertrain: '2.0L ガソリン', source: 'https://history.nissan.co.jp/ARCHIVES/PDF/SERENA/C28/20221128/serena_specsheet.pdf' },
  ],
  'rav4:1': [
    { id: 'catalog-202512-10161352', grade: '2025年12月 Z ハイブリッド 4WD・5人乗り', code: '6AA-AXAN64', length: 4600, width: 1855, height: 1680, wheelbase: 2690, turningRadius: 5.7, seats: 5, weight: 1720, drive: '4WD', powertrain: '2.5L ハイブリッド', fuelEconomy: { cycle: 'WLTC', kmPerL: 22.5 }, source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4/202512/10161352/' },
    { id: 'catalog-202512-10161353', grade: '2025年12月 Adventure ハイブリッド 4WD・5人乗り', code: '6AA-AXAN64', length: 4620, width: 1880, height: 1680, wheelbase: 2690, turningRadius: 5.7, seats: 5, weight: 1710, drive: '4WD', powertrain: '2.5L ハイブリッド', fuelEconomy: { cycle: 'WLTC', kmPerL: 22.9 }, source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4/202512/10161353/' },
    // PHV fuel economy is mode-specific. Do not apply the catalog's 22.2 km/L
    // charge-sustaining value to a simple fuel-cost estimate without that context.
    { id: 'catalog-202603-10162153', grade: '2026年3月 Z PHEV 4WD・5人乗り', code: '6LA-AXAP64', length: 4600, width: 1855, height: 1685, wheelbase: 2690, turningRadius: 5.7, seats: 5, weight: 1980, drive: '4WD', powertrain: '2.5L プラグインハイブリッド', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4/202603/10162153/' },
  ],
}
