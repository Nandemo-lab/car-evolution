// The 2017 facelift changed the Si/ZS exterior width from the 2016 catalog's
// 1730 mm to 1735 mm. Keep exact official catalog rows by seat count and drive.
const releaseSource = 'https://global.toyota/jp/newsroom/toyota/21823080.html'

const row = ({ model, grade, catalogId, seats, drive }) => {
  const awd = drive === '4WD'
  return {
    id: `toyota-201707-${model}-${grade.toLowerCase()}-gas-${drive.toLowerCase()}-${seats}-r`,
    grade: `2017年7月 ${grade} ガソリン・${drive}・${seats}人乗り（マイナーチェンジ）`,
    code: awd ? 'DBA-ZRR85W' : 'DBA-ZRR80W',
    length: 4710, width: 1735, height: awd ? 1870 : 1825,
    wheelbase: 2850, turningRadius: 5.5, seats,
    weight: awd ? 1680 : 1600, drive,
    powertrain: '3ZR-FAE 1.986L レギュラーガソリン・Super CVT-i',
    fuelEconomy: { cycle: 'JC08', kmPerL: awd ? 14.8 : 16.0 },
    source: `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-${model.toUpperCase()}/201707/${catalogId}/`,
    releaseSource,
    sourceCondition: '2017年7月マイナーチェンジのSi/ZS。2016年型の全幅1730mmと混同しない。トヨタの発表ではガソリンSi/ZSの16インチアルミが標準、ハイブリッドとは設定が異なる。中古車では車台番号、装備、修復歴と整備記録を現車で照合。JC08は実燃費・WLTCではない。',
  }
}

export const phaseRToyota2017MinivanFaceliftSpecs = {
  'noah:2': [
    row({ model: 'noah', grade: 'Si', catalogId: '10110641', seats: 7, drive: 'FF' }),
    row({ model: 'noah', grade: 'Si', catalogId: '10110642', seats: 7, drive: '4WD' }),
    row({ model: 'noah', grade: 'Si', catalogId: '10110643', seats: 8, drive: 'FF' }),
    row({ model: 'noah', grade: 'Si', catalogId: '10110644', seats: 8, drive: '4WD' }),
  ],
  'voxy:2': [
    row({ model: 'voxy', grade: 'ZS', catalogId: '10110624', seats: 7, drive: 'FF' }),
    row({ model: 'voxy', grade: 'ZS', catalogId: '10110625', seats: 7, drive: '4WD' }),
    row({ model: 'voxy', grade: 'ZS', catalogId: '10110626', seats: 8, drive: 'FF' }),
    // Catalog 10110627 is already registered in phase 19; do not duplicate it.
  ],
  'esquire:0': [
    {
      id: 'toyota-201707-esquire-gi-premium-gas-4wd-7-r',
      grade: '2017年7月 Gi プレミアムパッケージ ガソリン・4WD・7人乗り',
      code: 'DBA-ZRR85G',
      length: 4695, width: 1695, height: 1865,
      wheelbase: 2850, turningRadius: 5.5, seats: 7,
      weight: 1660, drive: '4WD',
      powertrain: '3ZR-FAE 1.986L レギュラーガソリン・Super CVT-i',
      fuelEconomy: { cycle: 'JC08', kmPerL: 14.8 },
      source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-ESQUIRE/201707/10110661/',
      releaseSource,
      sourceCondition: '2017年7月GiプレミアムパッケージはLEDコーナーリングランプと自動防眩インナーミラーが標準。既存登録のFF仕様とは駆動・車高・燃費が異なる。2016年Black-Tailoredおよび後年のPremium Package Black-Tailoredとも別。実車の装備、整備履歴と修復歴を確認。JC08は実燃費・WLTCではない。',
    },
  ],
}
