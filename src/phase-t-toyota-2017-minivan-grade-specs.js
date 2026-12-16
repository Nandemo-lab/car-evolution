// Toyota U-Car's individual 2017 July and November grade sheets. Each row
// represents a separate catalog identity (trim, seat count, drive, or release).
// The 2017 November W×B / Kirameki cars have different standard equipment and
// weights from the July Si / ZS, even when their dimensions and JC08 match.
const faceliftRelease = 'https://global.toyota/jp/newsroom/toyota/21823080.html'
const specialRelease = 'https://global.toyota/jp/newsroom/toyota/19841782.html'

const standard = ({ model, trim, catalogId, seats = 7, drive = 'FF', hybrid = false, weight }) => {
  const awd = drive === '4WD'
  const code = hybrid ? 'DAA-ZWR80G' : `DBA-ZRR8${awd ? '5' : '0'}G`
  const economy = hybrid ? 23.8 : awd ? (trim === 'X' || trim === 'Xi' ? 15.0 : 14.8) : 16.0
  const gradeName = trim === 'Xi' ? 'Xi' : trim
  const condition = hybrid
    ? 'ハイブリッドは7人乗りFFのみ。ガソリン4WDとの駆動・燃費を混同しない。'
    : awd
      ? `${trim}の4WD。上級G/V/GiはJC08 14.8km/L、X/Xiは15.0km/L。`
      : `${trim}のFF。7人乗りと8人乗りは中古車のシート配置を実車で確認。`
  return {
    id: `toyota-201707-${model}-${gradeName.toLowerCase()}-${hybrid ? 'hybrid' : 'gas'}-${drive.toLowerCase()}-${seats}-t`,
    grade: `2017年7月 ${hybrid ? 'ハイブリッド' : ''}${gradeName}・${drive}・${seats}人乗り`,
    code, length: 4695, width: 1695, height: awd ? 1865 : 1825,
    wheelbase: 2850, seats, weight, drive,
    powertrain: hybrid ? '2ZR-FXE 1.797L＋THS II・電気式無段変速機' : '3ZR-FAE 1.986L ガソリン・Super CVT-i',
    fuelEconomy: { cycle: 'JC08', kmPerL: economy },
    source: `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-${model.toUpperCase()}/201707/${catalogId}/`,
    releaseSource: faceliftRelease,
    sourceCondition: `${condition} Si/ZSのエアロ車体（全幅1735mm）と異なる5ナンバー車体。JC08は実燃費・WLTCではない。装備・修復歴・整備記録は現車照合。`,
  }
}

const special = ({ model, trim, catalogId, seats = 7, drive = 'FF', hybrid = false, weight }) => {
  const awd = drive === '4WD'
  return {
    id: `toyota-201711-${model}-${hybrid ? 'hybrid' : 'gas'}-${drive.toLowerCase()}-${seats}-t`,
    grade: `2017年11月 ${hybrid ? 'ハイブリッド' : ''}${trim}・${drive}・${seats}人乗り`,
    code: hybrid ? 'DAA-ZWR80W' : `DBA-ZRR8${awd ? '5' : '0'}W`,
    length: 4710, width: 1735, height: awd ? 1870 : 1825,
    wheelbase: 2850, seats, weight, drive,
    powertrain: hybrid ? '2ZR-FXE 1.797L＋THS II・電気式無段変速機' : '3ZR-FAE 1.986L ガソリン・Super CVT-i',
    fuelEconomy: { cycle: 'JC08', kmPerL: hybrid ? 23.8 : awd ? 14.8 : 16.0 },
    source: `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-${model.toUpperCase()}/201711/${catalogId}/`,
    releaseSource: specialRelease,
    sourceCondition: model === 'noah'
      ? '2017年11月のSi W×B。専用シート表皮・エンブレム、両側パワースライドドア等を特別装備。2016年W×Bや2017年7月Siとは別の公式票。JC08は実燃費ではない。現車の年式・装備・修復歴を確認。'
      : '2017年11月のZS 煌。シルバー加飾、両側パワースライドドア等を特別装備。2016年煌IIや2017年7月ZSとは別の公式票。JC08は実燃費ではない。現車の年式・装備・修復歴を確認。',
  }
}

export const phaseTToyota2017MinivanGradeSpecs = {
  'noah:2': [
    standard({ model: 'noah', trim: 'G', catalogId: '10110645', seats: 7, weight: 1570 }),
    standard({ model: 'noah', trim: 'G', catalogId: '10110646', seats: 7, drive: '4WD', weight: 1660 }),
    standard({ model: 'noah', trim: 'G', catalogId: '10110647', seats: 8, weight: 1570 }),
    // G 4WD eight-seat catalog 10110648 is already registered in phase 19.
    standard({ model: 'noah', trim: 'X', catalogId: '10110649', seats: 7, weight: 1570 }),
    standard({ model: 'noah', trim: 'X', catalogId: '10110650', seats: 7, drive: '4WD', weight: 1650 }),
    standard({ model: 'noah', trim: 'X', catalogId: '10110651', seats: 8, weight: 1570 }),
    standard({ model: 'noah', trim: 'X', catalogId: '10110652', seats: 8, drive: '4WD', weight: 1650 }),
    standard({ model: 'noah', trim: 'G', catalogId: '10110637', hybrid: true, weight: 1620 }),
    standard({ model: 'noah', trim: 'X', catalogId: '10110638', hybrid: true, weight: 1610 }),
    special({ model: 'noah', trim: 'Si W×B', catalogId: '10112937', hybrid: true, weight: 1630 }),
    special({ model: 'noah', trim: 'Si W×B', catalogId: '10112940', weight: 1610 }),
    special({ model: 'noah', trim: 'Si W×B', catalogId: '10112941', drive: '4WD', weight: 1690 }),
    special({ model: 'noah', trim: 'Si W×B', catalogId: '10112943', seats: 8, weight: 1610 }),
    special({ model: 'noah', trim: 'Si W×B', catalogId: '10112944', seats: 8, drive: '4WD', weight: 1690 }),
  ],
  'voxy:2': [
    standard({ model: 'voxy', trim: 'V', catalogId: '10110622', hybrid: true, weight: 1620 }),
    standard({ model: 'voxy', trim: 'X', catalogId: '10110623', hybrid: true, weight: 1610 }),
    standard({ model: 'voxy', trim: 'V', catalogId: '10110628', seats: 7, weight: 1570 }),
    // V 4WD seven-seat catalog 10110629 is already registered in phase 19.
    standard({ model: 'voxy', trim: 'V', catalogId: '10110630', seats: 8, weight: 1570 }),
    standard({ model: 'voxy', trim: 'V', catalogId: '10110631', seats: 8, drive: '4WD', weight: 1660 }),
    standard({ model: 'voxy', trim: 'X', catalogId: '10110632', seats: 7, weight: 1570 }),
    standard({ model: 'voxy', trim: 'X', catalogId: '10110633', seats: 7, drive: '4WD', weight: 1650 }),
    standard({ model: 'voxy', trim: 'X', catalogId: '10110635', seats: 8, weight: 1570 }),
    standard({ model: 'voxy', trim: 'X', catalogId: '10110636', seats: 8, drive: '4WD', weight: 1650 }),
    special({ model: 'voxy', trim: 'ZS 煌', catalogId: '10112933', hybrid: true, weight: 1630 }),
    special({ model: 'voxy', trim: 'ZS 煌', catalogId: '10112934', weight: 1610 }),
    special({ model: 'voxy', trim: 'ZS 煌', catalogId: '10112935', drive: '4WD', weight: 1690 }),
    special({ model: 'voxy', trim: 'ZS 煌', catalogId: '10112936', seats: 8, weight: 1610 }),
    special({ model: 'voxy', trim: 'ZS 煌', catalogId: '10112939', seats: 8, drive: '4WD', weight: 1690 }),
  ],
  'esquire:0': [
    standard({ model: 'esquire', trim: 'Xi', catalogId: '10110657', hybrid: true, weight: 1610 }),
    standard({ model: 'esquire', trim: 'Gi', catalogId: '10110659', weight: 1570 }),
    standard({ model: 'esquire', trim: 'Gi', catalogId: '10110660', seats: 8, weight: 1570 }),
    standard({ model: 'esquire', trim: 'Gi', catalogId: '10110662', drive: '4WD', weight: 1660 }),
    standard({ model: 'esquire', trim: 'Xi', catalogId: '10110664', weight: 1570 }),
    standard({ model: 'esquire', trim: 'Xi', catalogId: '10110665', seats: 8, weight: 1570 }),
    standard({ model: 'esquire', trim: 'Xi', catalogId: '10110667', seats: 8, drive: '4WD', weight: 1650 }),
  ],
}
