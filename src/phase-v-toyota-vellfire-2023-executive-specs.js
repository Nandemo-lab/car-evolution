// The 2023 launch Executive Lounge HEV is distinct from Z Premier and from
// the January 2025 Executive Lounge (including the six-seat PHEV).
const catalog = id => `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VELLFIRE_HYBRID/202306/${id}/`

const row = (drive, catalogId, code, weight, wltc) => ({
  id: `toyota-202306-vellfire-executive-hev-${drive.toLowerCase()}`,
  grade: `2023年6月 ハイブリッド Executive Lounge・${drive === 'FF' ? 'FF' : 'E-Four'}・7人乗り`,
  code, length: 4995, width: 1850, height: 1945,
  wheelbase: 3000, turningRadius: 5.9, seats: 7, weight, drive,
  powertrain: `A25A-FXS 2.487Lガソリン＋ハイブリッド・${drive === 'FF' ? '2WD' : 'E-Four'}・電気式CVT`,
  fuelEconomy: { cycle: 'WLTC', kmPerL: wltc },
  source: catalog(catalogId),
  sourceCondition: `トヨタ認定中古車の2023年6月ハイブリッド エグゼクティブラウンジ ${drive === 'FF' ? 'FF' : 'E-Four'} 個別車両情報。標準の全高1,945mm・7人乗り、重量${weight}kg、WLTC ${wltc}km/Lを同一グレード・駆動で照合。2025年1月改良車やPHEV6人乗りとは区別。`,
})

export const phaseVToyotaVellfire2023ExecutiveSpecs = {
  'vellfire:2': [
    row('FF', '10149472', '6AA-AAHH40W', 2250, 17.5),
    row('4WD', '10149473', '6AA-AAHH45W', 2310, 16.5),
  ],
}
