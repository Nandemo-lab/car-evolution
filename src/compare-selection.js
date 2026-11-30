// Exact catalog grades only. Other generations must not inherit these dimensions.
const exactSpecs = {
  'voxy:3': { grade: '2022年1月 S-G ガソリン 2WD・7人乗り', code: '6BA-MZRA90W', length: 4695, width: 1730, height: 1895, wheelbase: 2850, turningRadius: 5.5, seats: 7, powertrain: '2.0L ガソリン', slidingDoors: true, doorSource: 'https://global.toyota/jp/newsroom/toyota/36614622.html', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VOXY/202201/10141626/' },
  'sienta:2': { grade: '2022年8月 Z ガソリン 2WD・7人乗り', code: '5BA-MXPC10G', length: 4260, width: 1695, height: 1695, wheelbase: 2750, turningRadius: 5.0, seats: 7, powertrain: '1.5L ガソリン', slidingDoors: true, doorSource: 'https://global.toyota/jp/newsroom/toyota/37542166.html', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-SIENTA/202208/10144761/' },
  'rav4:0': { grade: '2019年4月 HYBRID G E-Four・5人乗り', code: '6AA-AXAH54', length: 4600, width: 1855, height: 1685, wheelbase: 2690, turningRadius: 5.5, seats: 5, powertrain: '2.5L ハイブリッド', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4/201904/10120929/' },
  'harrier:3': { grade: '2020年6月 G ガソリン 2WD・5人乗り', code: '6BA-MXUA80', length: 4740, width: 1855, height: 1660, wheelbase: 2690, turningRadius: 5.5, seats: 5, powertrain: '2.0L ガソリン', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-HARRIER/202006/10130078/' },
  'alphard:1': { grade: '2008年5月 240S ガソリン 2WD・7人乗り', code: 'DBA-ANH20W', length: 4865, width: 1840, height: 1900, wheelbase: 2950, turningRadius: 5.9, seats: 7, powertrain: '2.4L ガソリン', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-ALPHARD/200805/10047783/' },
  'alphard:2': { grade: '2018年1月 2.5S Aパッケージ ガソリン 2WD・7人乗り', code: 'DBA-AGH30W', length: 4950, width: 1850, height: 1935, wheelbase: 3000, turningRadius: 5.8, seats: 7, powertrain: '2.5L ガソリン', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-ALPHARD/201801/10113530/' },
  'corolla-cross:0': { grade: '2025年5月 ハイブリッド Z 2WD・5人乗り', code: '6AA-ZVG13', length: 4455, width: 1825, height: 1620, wheelbase: 2640, turningRadius: 5.2, seats: 5, powertrain: '1.8L ハイブリッド', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-COROLLA_CROSS/202505/10158206/' },
  'noah:1': { grade: '2007年6月 G ガソリン 2WD・8人乗り', code: 'DBA-ZRR70G', length: 4595, width: 1695, height: 1850, wheelbase: 2825, turningRadius: 5.5, seats: 8, powertrain: '2.0L ガソリン', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-NOAH/200706/10041848/' },
  'vellfire:0': { grade: '2011年11月 2.4Z ガソリン 2WD・7人乗り', code: 'DBA-ANH20W', length: 4885, width: 1840, height: 1900, wheelbase: 2950, turningRadius: 5.9, seats: 7, powertrain: '2.4L ガソリン', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VELLFIRE/201111/10072064/' },
  'vellfire:1': { grade: '2015年1月 2.5Z Aエディション ガソリン 2WD・7人乗り', code: 'DBA-AGH30W', length: 4935, width: 1850, height: 1880, wheelbase: 3000, turningRadius: 5.8, seats: 7, powertrain: '2.5L ガソリン', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VELLFIRE/201501/10095384/' },
  'noah:2': { grade: '2014年1月 X ガソリン 2WD・8人乗り', code: 'DBA-ZRR80G', length: 4695, width: 1695, height: 1825, wheelbase: 2850, turningRadius: 5.5, seats: 8, powertrain: '2.0L ガソリン', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-NOAH/201401/10086710/' },
  'noah:3': { grade: '2022年1月 S-G ガソリン 2WD・7人乗り', code: '6BA-MZRA90W', length: 4695, width: 1730, height: 1895, wheelbase: 2850, turningRadius: 5.5, seats: 7, powertrain: '2.0L ガソリン', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-NOAH/202201/10141645/' },
  'voxy:1': { grade: '2007年6月 V ガソリン 2WD・8人乗り', code: 'DBA-ZRR70G', length: 4595, width: 1695, height: 1850, wheelbase: 2825, turningRadius: 5.5, seats: 8, powertrain: '2.0L ガソリン', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VOXY/200706/10041843/' },
  'voxy:2': { grade: '2014年1月 V ガソリン 2WD・7人乗り', code: 'DBA-ZRR80G', length: 4695, width: 1695, height: 1825, wheelbase: 2850, turningRadius: 5.5, seats: 7, powertrain: '2.0L ガソリン', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VOXY/201401/10086693/' },
  'sienta:0': { grade: '2003年9月 X ガソリン 2WD・7人乗り', code: 'UA-NCP81G', length: 4100, width: 1695, height: 1670, wheelbase: 2700, turningRadius: 5.2, seats: 7, powertrain: '1.5L ガソリン', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-SIENTA/200309/10012627/' },
  'sienta:1': { grade: '2015年7月 G ガソリン 2WD・7人乗り', code: 'DBA-NSP170G', length: 4235, width: 1695, height: 1675, wheelbase: 2750, turningRadius: 5.2, seats: 7, powertrain: '1.5L ガソリン', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-SIENTA/201507/10098472/' },
  'alphard:3': { grade: '2023年6月 Z ガソリン 2WD・7人乗り', code: '3BA-AGH40W', length: 4995, width: 1850, height: 1935, wheelbase: 3000, turningRadius: 5.9, seats: 7, powertrain: '2.5L ガソリン', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-ALPHARD/202306/10149467/' },
  'vellfire:2': { grade: '2023年6月 Z Premier ガソリン 2WD・7人乗り', code: '5BA-TAHA40W', length: 4995, width: 1850, height: 1945, wheelbase: 3000, turningRadius: 5.9, seats: 7, powertrain: '2.4L ターボガソリン', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VELLFIRE/202306/10149476/' },
  'aqua:0': { grade: '2011年12月 G ハイブリッド 2WD・5人乗り', code: 'DAA-NHP10', length: 3995, width: 1695, height: 1445, wheelbase: 2550, turningRadius: 4.8, seats: 5, powertrain: '1.5L ハイブリッド', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-AQUA/201112/10073780/' },
  'aqua:1': { grade: '2021年7月 Z ハイブリッド 2WD・5人乗り', code: '6AA-MXPK11', length: 4050, width: 1695, height: 1485, wheelbase: 2600, turningRadius: 5.2, seats: 5, powertrain: '1.5L ハイブリッド', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-AQUA/202107/10139540/' },
  'yaris:2': { grade: '2010年12月 ヴィッツ F ガソリン 2WD・5人乗り', code: 'DBA-NSP130', length: 3885, width: 1695, height: 1500, wheelbase: 2510, turningRadius: 4.5, seats: 5, powertrain: '1.3L ガソリン', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VITZ/201012/10067121/' },
  'yaris:3': { grade: '2020年2月 ハイブリッド G 2WD・5人乗り', code: '6AA-MXPH10', length: 3940, width: 1695, height: 1500, wheelbase: 2550, turningRadius: 4.8, seats: 5, powertrain: '1.5L ハイブリッド', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-YARIS/202002/10127862/' },
  'prius:2': { grade: '2009年5月 S ハイブリッド 2WD・5人乗り', code: 'DAA-ZVW30', length: 4460, width: 1745, height: 1490, wheelbase: 2700, turningRadius: 5.2, seats: 5, powertrain: '1.8L ハイブリッド', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-PRIUS/200905/10055342/' },
  'prius:3': { grade: '2015年12月 S ハイブリッド 2WD・5人乗り', code: 'DAA-ZVW50', length: 4540, width: 1760, height: 1470, wheelbase: 2700, turningRadius: 5.1, seats: 5, powertrain: '1.8L ハイブリッド', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-PRIUS/201512/10101054/' },
  'prius:4': { grade: '2023年1月 Z ハイブリッド 2WD・5人乗り', code: '6AA-MXWH60', length: 4600, width: 1780, height: 1430, wheelbase: 2750, turningRadius: 5.4, seats: 5, powertrain: '2.0L ハイブリッド', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-PRIUS/202301/10147104/' },
  'harrier:2': { grade: '2013年12月 エレガンス ガソリン 2WD・5人乗り', code: 'DBA-ZSU60W', length: 4720, width: 1835, height: 1690, wheelbase: 2660, turningRadius: 5.3, seats: 5, powertrain: '2.0L ガソリン', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-HARRIER/201312/10085683/' },
  'roomy:0': { grade: '2016年11月 G ガソリン 2WD・5人乗り', code: 'DBA-M900A', length: 3700, width: 1670, height: 1735, wheelbase: 2490, turningRadius: 4.6, seats: 5, powertrain: '1.0L ガソリン', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-ROOMY/201611/10107119/' },
  'esquire:0': { grade: '2014年10月 Gi ガソリン 2WD・7人乗り', code: 'DBA-ZRR80G', length: 4695, width: 1695, height: 1825, wheelbase: 2850, turningRadius: 5.5, seats: 7, powertrain: '2.0L ガソリン', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-ESQUIRE/201410/10093831/' },
  'raize:0': { grade: '2019年11月 Z ガソリン 4WD・5人乗り', code: '5BA-A210A', length: 3995, width: 1695, height: 1620, wheelbase: 2525, turningRadius: 5.0, seats: 5, powertrain: '1.0L ターボガソリン', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAIZE/201911/10127084/' },
  'noah:0': { grade: '2001年11月 S ガソリン 2WD・8人乗り', code: 'TA-AZR60G', length: 4615, width: 1695, height: 1850, wheelbase: 2825, turningRadius: 5.5, seats: 8, powertrain: '2.0L ガソリン', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-NOAH/200111/1010487/' },
  'voxy:0': { grade: '2003年8月 X ガソリン 2WD・8人乗り', code: 'TA-AZR60G', length: 4560, width: 1695, height: 1850, wheelbase: 2825, turningRadius: 5.5, seats: 8, powertrain: '2.0L ガソリン', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VOXY/200308/10011832/' },
  'alphard:0': { grade: '2005年4月 アルファードG AX Lエディション ガソリン 2WD・8人乗り', code: 'DBA-ANH10W', length: 4840, width: 1805, height: 1935, wheelbase: 2900, turningRadius: 5.6, seats: 8, powertrain: '2.4L ガソリン', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-ALPHARD_G/200504/10027294/' },
  'harrier:0': { grade: '2000年11月 ハリアー3.0 エアロツアラー ガソリン 2WD・5人乗り', code: 'TA-MCU10W', length: 4575, width: 1815, height: 1650, wheelbase: 2615, turningRadius: 5.7, seats: 5, powertrain: '3.0L ガソリン', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-HARRIER/200011/1008766/' },
  'harrier:1': { grade: '2003年2月 300G ガソリン 4WD・5人乗り', code: 'UA-MCU35W', length: 4730, width: 1845, height: 1680, wheelbase: 2715, turningRadius: 5.7, seats: 5, powertrain: '3.0L ガソリン', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-HARRIER/200302/10003011/' },
  'prius:0': { grade: '1997年12月 プリウス ハイブリッド 2WD・5人乗り', code: 'HK-NHW10', length: 4275, width: 1695, height: 1490, wheelbase: 2550, turningRadius: 4.7, seats: 5, powertrain: '1.5L ハイブリッド', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-PRIUS/199712/1003891/' },
  'prius:1': { grade: '2003年9月 G ハイブリッド 2WD・5人乗り', code: 'ZA-NHW20', length: 4445, width: 1725, height: 1490, wheelbase: 2700, turningRadius: 5.1, seats: 5, powertrain: '1.5L ハイブリッド', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-PRIUS/200309/10012143/' },
  'yaris:0': { grade: '1999年1月 ヴィッツ U ガソリン 2WD・5人乗り', code: 'GF-SCP10', length: 3610, width: 1660, height: 1500, wheelbase: 2370, turningRadius: 4.3, seats: 5, powertrain: '1.0L ガソリン', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VITZ/199901/1003963/' },
  'yaris:1': { grade: '2005年2月 ヴィッツ U ガソリン 2WD・5人乗り', code: 'DBA-SCP90', length: 3750, width: 1695, height: 1520, wheelbase: 2460, turningRadius: 4.7, seats: 5, powertrain: '1.3L ガソリン', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VITZ/200502/10026145/' },
}

export function parseComparisonQuery(query, cars) {
  const values = new URLSearchParams(query)
  const resolve = side => {
    const raw = values.get(side) || ''
    const match = /^([a-z0-9-]+):(\d{1,2})$/.exec(raw)
    const car = match && cars.find(item => item.slug === match[1])
    const index = match && Number(match[2])
    return car && index < car.generations.length ? { car, generation: car.generations[index], index } : null
  }
  const left = resolve('left'), right = resolve('right')
  return left && right && compareSelection(left, right) ? [left, right] : null
}

export function comparisonQuery(left, right) {
  const values = new URLSearchParams()
  values.set('left', `${left.car.slug}:${left.index}`)
  values.set('right', `${right.car.slug}:${right.index}`)
  return `?${values.toString()}`
}

/** Only exact catalog grade records may appear in the seating filter. */
export function verifiedSeatCandidates(cars, seats) {
  const count = Number(seats)
  if (![5, 7, 8].includes(count)) return []
  return cars.flatMap(car => car.generations.flatMap((generation, index) => {
    const spec = exactSpecs[`${car.slug}:${index}`]
    return spec?.seats === count ? [{ car, generation, index, spec }] : []
  }))
}

export function compareSelection(left, right) {
  if (!left?.car || !right?.car || !left.generation || !right.generation) return null
  if (left.car.slug === right.car.slug && left.generation === right.generation) return null
  return [left, right].map(({ car, generation, index }) => ({
    name: car.vehicleName, slug: car.slug, era: generation.era, title: generation.title,
    code: generation.code, period: generation.period, image: generation.image,
    features: (generation.annotations || []).map(item => item.label.replace(/<[^>]+>/g, '')).slice(0, 2),
    spec: exactSpecs[`${car.slug}:${index ?? car.generations.indexOf(generation)}`] || null,
    href: `/cars/${car.slug}.html`,
  }))
}
