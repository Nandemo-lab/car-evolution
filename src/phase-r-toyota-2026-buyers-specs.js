// Toyota's individual 2026 grade sheets. Rows preserve the exact release
// month, powertrain, seating and drivetrain in each manufacturer's catalog.
const catalog = (model, month, id) => `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-${model}/${month}/${id}/`

const corollaCross = (id, trim, code, length, height, weight, drive, economy, gr = false) => ({
  id: `toyota-phase-r-202607-corolla-cross-${id}`,
  grade: `2026年7月 ${trim}・${gr ? '2.0L' : '1.8L'} ハイブリッド・${drive}・5人乗り`,
  code, length, width: 1825, height, wheelbase: 2640, turningRadius: 5.2,
  seats: 5, weight, drive,
  powertrain: gr ? 'M20A-FXS 1.986L ハイブリッド' : '2ZR-FXE 1.797L ハイブリッド',
  fuelEconomy: { cycle: 'WLTC', kmPerL: economy },
  source: catalog('COROLLA_CROSS', '202607', id),
  releaseSource: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-COROLLA_CROSS/',
  sourceCondition: `トヨタ認定中古車2026年7月 ${trim} ${code} ${drive} 個別票。${trim.includes('アドベンチャー') ? '60周年の新設定特別仕様。' : 'GR SPORT／Zは改良でブラインドスポットモニター等を標準化。'}GR SPORTの全長4460mm・全高1600mmと通常グレードの4455mm・1620mmを混同しない。`,
})

const noah = (id, trim, weight, economy) => ({
  id: `toyota-phase-r-202605-noah-${id}`,
  grade: `2026年5月 ハイブリッド${trim}・2ZR-FXE 1.8L・E-Four（4WD）・7人乗り`,
  code: '6AA-ZWR95W', length: 4695, width: 1730, height: 1925,
  wheelbase: 2850, turningRadius: 5.5, seats: 7, weight, drive: '4WD',
  powertrain: '2ZR-FXE 1.797L ハイブリッド・電気式無段変速機',
  fuelEconomy: { cycle: 'WLTC', kmPerL: economy },
  source: catalog('NOAH', '202605', id),
  sourceCondition: `トヨタ認定中古車2026年5月 ハイブリッド${trim} E-Four 7人乗り個別票。FFの全高1895mm・燃費と混同しない。`,
})

const yaris = (id, code, height, weight, drive, economy, transmission) => ({
  id: `toyota-phase-r-202603-yaris-urbano-${id}`,
  grade: `2026年3月 Z ウルバーノ・1.5L ガソリン・${transmission}・${drive}・5人乗り`,
  code, length: 3950, width: 1695, height, wheelbase: 2550,
  turningRadius: 5.1, seats: 5, weight, drive,
  powertrain: `M15A-FKS 1.490L ガソリン・${transmission}`,
  fuelEconomy: { cycle: 'WLTC', kmPerL: economy },
  source: catalog('YARIS', '202603', id),
  sourceCondition: `トヨタ認定中古車2026年3月 Z ウルバーノ ${code} ${transmission} ${drive} 個別票。2026年に新設定の6MTとCVTの車両重量・WLTC値を分離。`,
})

export const phaseRToyota2026BuyersSpecs = {
  'corolla-cross:0': [
    corollaCross(10163993, 'GR SPORT', '6AA-MXGH15', 4460, 1600, 1500, 'E-Four', 23.3, true),
    corollaCross(10163995, 'ハイブリッドZ', '6AA-ZVG13', 4455, 1620, 1400, 'FF', 26.4),
    corollaCross(10163997, 'ハイブリッドZ', '6AA-ZVG16', 4455, 1620, 1490, 'E-Four', 24.6),
    corollaCross(10164003, 'ハイブリッドZ アドベンチャー', '6AA-ZVG13', 4455, 1620, 1390, 'FF', 26.4),
    corollaCross(10164005, 'ハイブリッドZ アドベンチャー', '6AA-ZVG16', 4455, 1620, 1480, 'E-Four', 24.6),
  ],
  'noah:3': [
    noah(10162894, 'S-Z', 1720, 21.8),
    noah(10162898, 'S-G', 1690, 21.9),
  ],
  'yaris:3': [
    yaris(10162237, '5BA-MXPA10', 1495, 1030, 'FF', 19.7, 'CVT'),
    yaris(10162239, '5BA-MXPA15', 1510, 1140, '4WD', 18.0, 'CVT'),
    yaris(10162240, '5BA-MXPA10', 1495, 1010, 'FF', 19.0, '6MT'),
  ],
}
