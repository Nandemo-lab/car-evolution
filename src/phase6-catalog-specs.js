// Manufacturer grade pages checked on 2026-11-30. Each entry fixes one
// release month, grade and drivetrain; missing fields are intentionally omitted.
export const phase6CatalogSpecs = {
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
