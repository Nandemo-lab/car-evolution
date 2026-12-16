// 2016 January is a purchase-relevant safety boundary. Toyota states Safety
// Sense C was standard on Noah Si and Voxy ZS, while some X gasoline variants
// required an option. These exact catalog rows must not be folded into the
// otherwise dimensionally identical January 2014 Si/ZS grades.
const releaseSource = 'https://global.toyota/jp/newsroom/toyota/21813373.html'

const row = ({ model, grade, catalogId, seats, drive }) => {
  const awd = drive === '4WD'
  return {
    id: `toyota-201601-${model}-${grade.toLowerCase()}-gas-${drive.toLowerCase()}-${seats}-q`,
    grade: `2016年1月 ${grade} ガソリン・${drive}・${seats}人乗り（Safety Sense C標準設定期）`,
    code: awd ? 'DBA-ZRR85W' : 'DBA-ZRR80W',
    length: 4710, width: 1730, height: awd ? 1870 : 1825,
    wheelbase: 2850, turningRadius: 5.5, seats,
    weight: awd ? 1680 : 1600, drive,
    powertrain: '3ZR-FAE 1.986L レギュラーガソリン・Super CVT-i',
    fuelEconomy: { cycle: 'JC08', kmPerL: awd ? 14.8 : 16.0 },
    source: `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-${model.toUpperCase()}/201601/${catalogId}/`,
    releaseSource,
    sourceCondition: '2016年1月のSi/ZSはToyota Safety Sense Cが標準設定。X系ガソリン車にはオプション設定の例外がある。中古車では車台番号と作動・修理記録を確認。2014年仕様や2017年以降の安全機能と混同しない。JC08は実燃費・WLTCではない。',
  }
}

export const phaseQToyota80SafetyAeroSpecs = {
  'noah:2': [
    row({ model: 'noah', grade: 'Si', catalogId: '10101676', seats: 7, drive: 'FF' }),
    row({ model: 'noah', grade: 'Si', catalogId: '10101677', seats: 7, drive: '4WD' }),
    row({ model: 'noah', grade: 'Si', catalogId: '10101678', seats: 8, drive: 'FF' }),
    row({ model: 'noah', grade: 'Si', catalogId: '10101679', seats: 8, drive: '4WD' }),
  ],
  'voxy:2': [
    row({ model: 'voxy', grade: 'ZS', catalogId: '10101716', seats: 7, drive: 'FF' }),
    row({ model: 'voxy', grade: 'ZS', catalogId: '10101717', seats: 7, drive: '4WD' }),
    row({ model: 'voxy', grade: 'ZS', catalogId: '10101718', seats: 8, drive: 'FF' }),
    row({ model: 'voxy', grade: 'ZS', catalogId: '10101719', seats: 8, drive: '4WD' }),
  ],
}
