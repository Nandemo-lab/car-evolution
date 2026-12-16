// 2016 launch grades use an exact Toyota U-Car catalog row per drivetrain and
// seating combination. The similarly named 2019/2020 Premium Package is a
// different equipment era and must not be merged into these rows.
const releaseSource = 'https://global.toyota/jp/newsroom/toyota/21813373.html'

const row = ({ catalogId, drive, seats, hybrid = false }) => {
  const awd = drive === '4WD'
  return {
    id: `toyota-201601-esquire-black-tailored-${hybrid ? 'hybrid' : 'gas'}-${drive.toLowerCase()}-${seats}-q`,
    grade: `2016年1月 ${hybrid ? 'ハイブリッド' : ''}Gi ブラックテーラード ${drive}・${seats}人乗り`,
    code: hybrid ? 'DAA-ZWR80G' : awd ? 'DBA-ZRR85G' : 'DBA-ZRR80G',
    length: 4695, width: 1695, height: awd ? 1865 : 1825,
    wheelbase: 2850, turningRadius: 5.5, seats,
    weight: hybrid ? 1620 : awd ? 1660 : 1570, drive,
    powertrain: hybrid ? '2ZR-FXE 1.797L ハイブリッド・電気式無段変速機' : '3ZR-FAE 1.986L レギュラーガソリン・Super CVT-i',
    fuelEconomy: { cycle: 'JC08', kmPerL: hybrid ? 23.8 : awd ? 14.8 : 16.0 },
    source: `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-ESQUIRE/201601/${catalogId}/`,
    releaseSource,
    sourceCondition: '2016年1月のGi Black-TailoredはToyota Safety Sense Cと専用内外装を備える特別仕様。2020年のGiプレミアムパッケージ・ブラックテーラードとは別。中古車では装備、車台番号、整備履歴を現車で照合。JC08値は実燃費・WLTCではない。',
  }
}

export const phaseQEsquireBlackTailoredSpecs = {
  'esquire:0': [
    row({ catalogId: '10101769', drive: 'FF', seats: 7, hybrid: true }),
    row({ catalogId: '10101770', drive: 'FF', seats: 7 }),
    row({ catalogId: '10101771', drive: '4WD', seats: 7 }),
    row({ catalogId: '10101772', drive: 'FF', seats: 8 }),
    row({ catalogId: '10101773', drive: '4WD', seats: 8 }),
  ],
}
