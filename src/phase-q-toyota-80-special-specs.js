// These are separate catalog-grade configurations, not generic 80-series
// dimensions. The individual Toyota U-Car pages fix the month, seats, drive,
// mass and JC08 result. Toyota's launch releases identify special equipment.
const noahRelease = 'https://global.toyota/jp/newsroom/toyota/21804135.html'
const voxyRelease = 'https://global.toyota/jp/newsroom/toyota/21797627.html'

const noahDelight = ({ catalogId, seats, drive, hybrid = false }) => {
  const fourWheelDrive = drive === '4WD'
  return {
    id: `toyota-201504-noah-${hybrid ? 'hybrid-' : ''}x-delight-${drive.toLowerCase()}-${seats}`,
    grade: `2015年4月 ${hybrid ? 'ハイブリッドX' : 'X'} Delight Plus・${drive}・${seats}人乗り`,
    code: hybrid ? 'DAA-ZWR80G' : fourWheelDrive ? 'DBA-ZRR85G' : 'DBA-ZRR80G',
    length: 4695, width: 1695, height: fourWheelDrive ? 1865 : 1825,
    wheelbase: 2850, turningRadius: 5.5, seats,
    weight: hybrid ? 1610 : fourWheelDrive ? 1650 : 1570,
    drive,
    powertrain: hybrid
      ? '2ZR-FXE 1.797L ハイブリッド・電気式無段変速機'
      : '3ZR-FAE 1.986L レギュラーガソリン・Super CVT-i',
    fuelEconomy: { cycle: 'JC08', kmPerL: hybrid ? 23.8 : fourWheelDrive ? 15.0 : 16.0 },
    source: `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-NOAH/201504/${catalogId}/`,
    releaseSource: noahRelease,
    sourceCondition: '2015年4月の個別仕様。Delight Plusは両側パワースライドドア・リヤオートエアコン等を特別装備。JC08値はWLTCや実燃費と比較しない。装備の現車作動とオプション差は確認する。',
  }
}

const voxyKirameki = ({ catalogId, seats, drive }) => {
  const fourWheelDrive = drive === '4WD'
  return {
    id: `toyota-201411-voxy-zs-kirameki-${drive.toLowerCase()}-${seats}`,
    grade: `2014年11月 ZS 煌・ガソリン・${drive}・${seats}人乗り`,
    code: fourWheelDrive ? 'DBA-ZRR85W' : 'DBA-ZRR80W',
    length: 4710, width: 1730, height: fourWheelDrive ? 1870 : 1825,
    wheelbase: 2850, turningRadius: 5.5, seats,
    weight: fourWheelDrive ? 1680 : 1600, drive,
    powertrain: '3ZR-FAE 1.986L レギュラーガソリン・Super CVT-i',
    fuelEconomy: { cycle: 'JC08', kmPerL: fourWheelDrive ? 14.8 : 16.0 },
    source: `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VOXY/201411/${catalogId}/`,
    releaseSource: voxyRelease,
    sourceCondition: '2014年11月のZS 煌（煌II・煌IIIとは別）。ワンタッチスイッチ付デュアルパワースライドドアなどを特別装備。JC08値はWLTCや実燃費と比較しない。装備の現車作動を確認する。',
  }
}

export const phaseQToyota80SpecialSpecs = {
  'noah:2': [
    noahDelight({ catalogId: '10096480', seats: 7, drive: 'FF' }),
    noahDelight({ catalogId: '10096481', seats: 7, drive: '4WD' }),
    noahDelight({ catalogId: '10096482', seats: 8, drive: 'FF' }),
    noahDelight({ catalogId: '10096484', seats: 8, drive: '4WD' }),
    noahDelight({ catalogId: '10096485', seats: 7, drive: 'FF', hybrid: true }),
  ],
  'voxy:2': [
    voxyKirameki({ catalogId: '10094289', seats: 7, drive: 'FF' }),
    voxyKirameki({ catalogId: '10094290', seats: 7, drive: '4WD' }),
    voxyKirameki({ catalogId: '10094291', seats: 8, drive: 'FF' }),
    voxyKirameki({ catalogId: '10094292', seats: 8, drive: '4WD' }),
  ],
}
