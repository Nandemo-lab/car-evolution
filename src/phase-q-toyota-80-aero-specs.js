// Toyota U-Car grade-specific rows for the 80-series aero launch and the
// 2016 hybrid-aero addition. January 2014 gas Si/ZS, January 2016 hybrid
// Si/ZS and November 2014 ZS Kirameki are distinct purchase configurations.
const release2014 = 'https://global.toyota/jp/newsroom/toyota/21775271.html'
const release2016 = 'https://global.toyota/jp/newsroom/toyota/21813373.html'

const gasAero = ({ model, grade, catalogId, seats, drive }) => {
  const awd = drive === '4WD'
  return {
    id: `toyota-201401-${model}-${grade.toLowerCase()}-${drive.toLowerCase()}-${seats}-q`,
    grade: `2014年1月 ${grade} ガソリン・${drive}・${seats}人乗り（80系発売時）`,
    code: awd ? 'DBA-ZRR85W' : 'DBA-ZRR80W',
    length: 4710, width: 1730, height: awd ? 1870 : 1825,
    wheelbase: 2850, turningRadius: 5.5, seats,
    weight: awd ? 1680 : 1600, drive,
    powertrain: '3ZR-FAE 1.986L レギュラーガソリン・Super CVT-i',
    fuelEconomy: { cycle: 'JC08', kmPerL: awd ? 14.8 : 16.0 },
    source: `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-${model.toUpperCase()}/201401/${catalogId}/`,
    releaseSource: release2014,
    sourceCondition: '2014年1月発売のエアログレード。Siはノア、ZSはヴォクシー。2014年11月のZS 煌や2016年のハイブリッドエアロと分け、JC08と実燃費・WLTCを混同しない。',
  }
}

const hybridAero = ({ model, grade, catalogId }) => ({
  id: `toyota-201601-${model}-hybrid-${grade.toLowerCase()}-ff-seven-q`,
  grade: `2016年1月 ハイブリッド${grade}・FF・7人乗り（エアロ新設定）`,
  code: 'DAA-ZWR80W', length: 4710, width: 1730, height: 1825,
  wheelbase: 2850, turningRadius: 5.5, seats: 7, weight: 1620, drive: 'FF',
  powertrain: '2ZR-FXE 1.797L ハイブリッド・電気式無段変速機',
  fuelEconomy: { cycle: 'JC08', kmPerL: 23.8 },
  source: `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-${model.toUpperCase()}/201601/${catalogId}/`,
  releaseSource: release2016,
  sourceCondition: '2016年1月にエアロ仕様のハイブリッドを追加。Toyota Safety Sense Cは同年の設定であり、個別中古車の搭載・作動と車両価格を現車で確認。JC08値は実燃費・WLTCと混同しない。',
})

export const phaseQToyota80AeroSpecs = {
  'noah:2': [
    gasAero({ model: 'noah', grade: 'Si', catalogId: '10086685', seats: 7, drive: 'FF' }),
    gasAero({ model: 'noah', grade: 'Si', catalogId: '10086687', seats: 7, drive: '4WD' }),
    gasAero({ model: 'noah', grade: 'Si', catalogId: '10086688', seats: 8, drive: 'FF' }),
    gasAero({ model: 'noah', grade: 'Si', catalogId: '10086690', seats: 8, drive: '4WD' }),
    hybridAero({ model: 'noah', grade: 'Si', catalogId: '10101673' }),
  ],
  'voxy:2': [hybridAero({ model: 'voxy', grade: 'ZS', catalogId: '10101713' })],
}
