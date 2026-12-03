// Toyota certified U-Car individual grade records. All fuel values below are
// 10・15-mode; the pages do not provide JC08 or WLTC for these release months.
const harrier = (number, grade, code, height, weight, economy) => {
  const four = code.endsWith('35W') || code.endsWith('36W')
  const v6 = code.includes('MCU')
  return {
    id: `toyota-phase57-harrier-200302-${number}`,
    grade: `2003年2月 ${grade}・${four ? '4WD' : 'FF'}・5人乗り`,
    code, length: 4730, width: 1845, height, wheelbase: 2715,
    seats: 5, weight, drive: four ? '4WD' : 'FF',
    powertrain: v6 ? '1MZ-FE 2.994L ガソリン・5AT' : '2AZ-FE 2.362L ガソリン・4AT',
    fuelEconomy: { cycle: '10・15', kmPerL: economy },
    source: `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-HARRIER/200302/${number}/`,
    sourceCondition: 'トヨタ認定中古車2003年2月発売型の当該グレード別情報。10・15モード、標準車両重量を採用。',
  }
}
const harrierHybrid = (number, grade, weight) => ({
  id: `toyota-phase57-harrier-hybrid-200503-${number}`,
  grade: `2005年3月 ハイブリッド ${grade}・4WD・5人乗り`,
  code: 'DAA-MHU38W', length: 4755, width: 1845, height: 1690,
  wheelbase: 2715, seats: 5, weight, drive: '4WD',
  powertrain: '3MZ-FE 3.310L ハイブリッド・電子制御式CVT',
  fuelEconomy: { cycle: '10・15', kmPerL: 17.8 },
  source: `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-HARRIER_HYBRID/200503/${number}/`,
  sourceCondition: 'トヨタ認定中古車2005年3月発売型の当該グレード別情報。10・15モード、標準車両重量を採用。',
})
const harrier2004 = (number, grade, code, height, weight, economy) => {
  const four = code.endsWith('35W') || code.endsWith('36W')
  return {
    id: `toyota-phase57-harrier-200404-${number}`,
    grade: `2004年4月 ${grade}・${four ? '4WD' : 'FF'}・5人乗り`,
    code, length: 4735, width: 1845, height, wheelbase: 2715,
    seats: 5, weight, drive: four ? '4WD' : 'FF',
    powertrain: code.includes('MCU') ? '1MZ-FE 2.994L ガソリン・5AT' : '2AZ-FE 2.362L ガソリン・4AT',
    fuelEconomy: { cycle: '10・15', kmPerL: economy },
    source: `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-HARRIER/200404/${number}/`,
    sourceCondition: 'トヨタ認定中古車2004年4月発売型の当該グレード別情報。10・15モード、標準車両重量を採用。',
  }
}
const rav4 = (number, grade, code, length, width, weight, economy) => ({
  id: `toyota-phase57-rav4-200809-${number}`,
  grade: `2008年9月 ${grade}・${code.endsWith('31W') ? '4WD' : 'FF'}・5人乗り`,
  code, length, width, height: 1685, wheelbase: 2560,
  seats: 5, weight, drive: code.endsWith('31W') ? '4WD' : 'FF',
  powertrain: '2AZ-FE 2.362L ガソリン・Super CVT-i',
  fuelEconomy: { cycle: '10・15', kmPerL: economy },
  source: `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4/200809/${number}/`,
  sourceCondition: 'トヨタ認定中古車2008年9月改良型の当該グレード別情報。10・15モード、標準車両重量を採用。',
})

export const phase57ToyotaHeritageSuvSpecs = {
  'harrier:1': [
    harrier('10003003', '240G プレミアムLパッケージ', 'UA-ACU30W', 1680, 1610, 11.0),
    harrier('10003006', '240G プレミアムLパッケージ', 'UA-ACU35W', 1680, 1710, 10.6),
    harrier('10003009', '300G プレミアムLパッケージ', 'UA-MCU30W', 1680, 1680, 9.7),
    harrier('10003013', '300G プレミアムLパッケージ', 'UA-MCU35W', 1680, 1770, 9.1),
    harrierHybrid('10026780', 'ベースグレード', 1930),
    harrierHybrid('10026782', 'プレミアムSパッケージ', 1960),
    harrier2004('10018222', '300G アルカンターラバージョン', 'CBA-MCU30W', 1680, 1690, 9.7),
    harrier2004('10018223', '300G アルカンターラバージョン', 'CBA-MCU35W', 1680, 1780, 9.1),
    harrier2004('10018224', '240G アルカンターラバージョン', 'CBA-ACU30W', 1680, 1620, 11.0),
    harrier2004('10018225', '240G アルカンターラバージョン', 'CBA-ACU35W', 1680, 1720, 10.6),
    harrier2004('10018646', 'AIRS', 'CBA-MCU31W', 1670, 1730, 9.7),
    harrier2004('10018648', 'AIRS', 'CBA-MCU36W', 1670, 1830, 9.1),
    harrier2004('10018649', '300G', 'CBA-MCU30W', 1680, 1670, 9.7),
    harrier2004('10018652', '300G', 'CBA-MCU35W', 1680, 1760, 9.4),
  ],
  'rav4:4': [
    rav4('10050288', 'スポーツ', 'DBA-ACA31W', 4365, 1855, 1530, 12.6),
    rav4('10050289', 'X', 'DBA-ACA31W', 4365, 1815, 1530, 12.6),
    rav4('10050292', 'X', 'DBA-ACA36W', 4365, 1815, 1470, 13.4),
  ],
}
