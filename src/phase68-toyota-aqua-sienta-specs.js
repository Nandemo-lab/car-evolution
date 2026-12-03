// Individual Toyota grade records; identical physical later grades excluded.
export const phase68ToyotaAquaSientaSpecs = {
  'aqua:0': [{
    id: 'toyota-201312-aqua-g-gs-ff',
    grade: '2013年12月 G G’s・1.5L ハイブリッド・FF・5人乗り',
    code: 'DAA-NHP10', length: 4055, width: 1695, height: 1420,
    wheelbase: 2550, turningRadius: 5.8, seats: 5, weight: 1110,
    drive: 'FF', powertrain: '1NZ-FXE 1.496L ハイブリッド・電気式CVT',
    // The individual record lists 10・15, JC08 and WLTC all as dashes.
    source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-AQUA/201312/10085858/',
    sourceCondition: 'トヨタ個別諸元2013年12月G G’s。燃費欄は各モードとも非公表。通常Gの燃費を転用しない。',
  }],
  'sienta:0': [{
    id: 'toyota-200309-sienta-g-ff-seven',
    grade: '2003年9月 G・1.5L ガソリン・FF・Super CVT・7人乗り',
    code: 'UA-NCP81G', length: 4100, width: 1695, height: 1670,
    wheelbase: 2700, turningRadius: 5.2, seats: 7, weight: 1220,
    drive: 'FF', powertrain: '1NZ-FE 1.496L ガソリン・Super CVT',
    fuelEconomy: { cycle: '10・15', kmPerL: 19.0 },
    source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-SIENTA/200309/10012625/',
  }],
}
