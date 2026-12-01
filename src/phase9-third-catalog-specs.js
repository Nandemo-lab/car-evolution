// One dated manufacturer catalog configuration for each previously empty generation.
// Catalog imagery is not evidence that the corresponding illustration matches the grade.
export const phase9ThirdCatalogSpecs = {
  'crosstrek:0': [
    { id: 'subaru-201210-xv-20il-awd-cvt', grade: '2012年10月 SUBARU XV 2.0i-L 4WD・CVT・5人乗り', code: 'DBA-GP7', length: 4450, width: 1780, height: 1550, wheelbase: 2640, turningRadius: 5.3, seats: 5, weight: 1390, drive: '4WD', powertrain: 'FB20 1.995L ガソリン・CVT', fuelEconomy: { cycle: 'JC08', kmPerL: 15.8 }, source: 'https://ucar.subaru.jp/php/catalog/grade.php?cat_id=10078721' },
  ],
  'cx-5:1': [
    // Mazda's main table says KM5DSP while its environmental table and MLIT
    // type-approval list say KMYSDP; the two independent official references
    // confirm the latter. Keep the discrepancy visible for later review.
    { id: 'mazda-202605-cx5-g-ff-at', grade: '2026年5月 G e-SKYACTIV G 2.5 2WD・6AT・5人乗り', code: '5AA-KMYSDP', codeSource: 'https://www.mlit.go.jp/common/001191068.pdf', length: 4690, width: 1860, height: 1695, wheelbase: 2815, turningRadius: 5.6, seats: 5, weight: 1670, drive: 'FF', powertrain: 'e-SKYACTIV G 2.5・6EC-AT', fuelEconomy: { cycle: 'WLTC', kmPerL: 15.2 }, source: 'https://www.mazda.co.jp/content/dam/mazda/official/mazda-co-jp/cars/passenger/cx-5/catalog_spec/cx-5_catalog.pdf#page=63' },
  ],
  'delica-d5:1': [
    // Side step equipment changes the weight; keep the weight absent.
    { id: 'mitsubishi-202411-delica-d5-p-4wd-7', grade: '2024年11月 P 2.2L ディーゼル 4WD・8AT・7人乗り', code: '3DA-CV1W', length: 4800, width: 1795, height: 1875, wheelbase: 2850, turningRadius: 5.6, seats: 7, drive: '4WD', powertrain: '4N14 2.267L クリーンディーゼル・8AT', fuelEconomy: { cycle: 'WLTC', kmPerL: 12.6 }, source: 'https://www.mitsubishi-motors.co.jp/lineup/delica_d5/spec/pdf/delica_d5_spec.pdf#page=1' },
  ],
}
