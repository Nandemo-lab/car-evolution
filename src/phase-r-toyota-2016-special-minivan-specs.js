// Toyota's July 2016 release introduced Noah Si W×B and Voxy ZS Kirameki II.
// The same grade names recur in later model years; use exact release-month
// official catalog records to distinguish them from the 2014 Kirameki.
const releaseSource = 'https://global.toyota/jp/newsroom/toyota/21818231.html'

const row = ({ model, grade, catalogId, seats, drive, hybrid = false }) => {
  const awd = drive === '4WD'
  return {
    id: `toyota-201607-${model}-${hybrid ? 'hybrid' : 'gas'}-${drive.toLowerCase()}-${seats}-r`,
    grade: `2016年7月 ${hybrid ? 'ハイブリッド' : ''}${grade}・${drive}・${seats}人乗り`,
    code: hybrid ? 'DAA-ZWR80W' : awd ? 'DBA-ZRR85W' : 'DBA-ZRR80W',
    length: 4710, width: 1730, height: awd ? 1870 : 1825,
    wheelbase: 2850, turningRadius: 5.5, seats,
    weight: hybrid ? 1620 : awd ? 1680 : 1600, drive,
    powertrain: hybrid ? '2ZR-FXE 1.797L ハイブリッド・電気式無段変速機' : '3ZR-FAE 1.986L レギュラーガソリン・Super CVT-i',
    fuelEconomy: { cycle: 'JC08', kmPerL: hybrid ? 23.8 : awd ? 14.8 : 16.0 },
    source: `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-${model.toUpperCase()}/201607/${catalogId}/`,
    releaseSource,
    sourceCondition: model === 'voxy'
      ? '2016年7月ZS煌IIはワンタッチスイッチ付デュアルパワースライドドア、スーパーUVカットグリーンガラス、LEDフロントフォグランプなどを特別装備。2014年ZS煌や2017年以降の煌IIとは別。中古車では車台番号、左右ドアと装備、整備記録を照合。JC08は実燃費・WLTCではない。'
      : '2016年7月Si W×Bはブラック×ブラック内装と白ステッチの専用シート、ワンタッチスイッチ付デュアルパワースライドドア、クルーズコントロールを特別装備。後年のW×B II/IIIとは別。中古車では年式、車台番号、装備、整備記録を現車で照合。JC08は実燃費・WLTCではない。',
  }
}

export const phaseRToyota2016SpecialMinivanSpecs = {
  'voxy:2': [
    row({ model: 'voxy', grade: 'ZS 煌II', catalogId: '10104913', seats: 7, drive: 'FF', hybrid: true }),
    row({ model: 'voxy', grade: 'ZS 煌II', catalogId: '10104917', seats: 7, drive: 'FF' }),
    row({ model: 'voxy', grade: 'ZS 煌II', catalogId: '10104920', seats: 7, drive: '4WD' }),
    row({ model: 'voxy', grade: 'ZS 煌II', catalogId: '10104923', seats: 8, drive: 'FF' }),
    row({ model: 'voxy', grade: 'ZS 煌II', catalogId: '10104925', seats: 8, drive: '4WD' }),
  ],
  'noah:2': [
    row({ model: 'noah', grade: 'Si W×B', catalogId: '10104931', seats: 7, drive: 'FF', hybrid: true }),
    row({ model: 'noah', grade: 'Si W×B', catalogId: '10104932', seats: 7, drive: 'FF' }),
    row({ model: 'noah', grade: 'Si W×B', catalogId: '10104933', seats: 7, drive: '4WD' }),
    row({ model: 'noah', grade: 'Si W×B', catalogId: '10104934', seats: 8, drive: 'FF' }),
    row({ model: 'noah', grade: 'Si W×B', catalogId: '10104935', seats: 8, drive: '4WD' }),
  ],
}
