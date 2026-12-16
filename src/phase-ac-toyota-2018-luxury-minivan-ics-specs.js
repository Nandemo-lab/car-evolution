// Toyota's October 2018 Alphard/Vellfire update made Intelligent Clearance
// Sonar standard on all grades. Values below are checked against each U-Car
// grade sheet and the manufacturer's archived 2018-10 specification PDFs.
const releaseSource = 'https://global.toyota/jp/newsroom/toyota/25043768.html'
const pdfs = {
  alphard: 'https://toyota.jp/pages/contents/carlineup/archive/alphard/2018-10/pdf/alphard_main_s_201810.pdf#page=22',
  vellfire: 'https://toyota.jp/pages/contents/carlineup/archive/vellfire/2018-10/pdf/vellfire_main_s_201810.pdf#page=22',
}

const row = ({ model, catalogId, trim, seats = 7, drive = 'FF', length, weight, economy }) => {
  const awd = drive === '4WD'
  const x = trim === '2.5X'
  return {
    id: `toyota-201810-${model}-${catalogId}-ac`,
    grade: `2018年10月 ${trim}・${drive}・${seats}人乗り`,
    code: `DBA-AGH${awd ? '35' : '30'}W`,
    length, width: 1850, height: awd ? 1950 : 1935,
    wheelbase: 3000, turningRadius: x ? 5.6 : 5.8, seats, weight, drive,
    powertrain: '2AR-FE 2.493L ガソリン・Super CVT-i',
    fuelEconomy: { cycle: 'JC08', kmPerL: economy },
    source: `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-${model.toUpperCase()}/201810/${catalogId}/`,
    specificationPdf: pdfs[model], releaseSource,
    sourceCondition: `2018年10月改良でインテリジェントクリアランスソナーを全グレード標準装備。2018年1月以前の装備設定と混同しない。${x ? 'Xは8人乗り・最小回転半径等の仕様が上級グレードと異なる。' : '7/8人乗り、FF/4WDの重量・全高・JC08差を区別。'} JC08は実燃費・WLTCではない。BSM等のメーカーオプションと修復歴・整備記録は現車で確認。`,
  }
}

export const phaseACToyota2018LuxuryMinivanIcsSpecs = {
  'alphard:2': [
    row({ model: 'alphard', catalogId: '10118377', trim: '2.5G', length: 4945, weight: 1990, economy: 11.6 }),
    // 2.5X FF eight-seat catalog 10118380 is already registered.
    row({ model: 'alphard', catalogId: '10118388', trim: '2.5S Aパッケージ', length: 4950, weight: 1980, economy: 11.6 }),
    row({ model: 'alphard', catalogId: '10118386', trim: '2.5S Cパッケージ', length: 4950, weight: 2010, economy: 11.4 }),
    row({ model: 'alphard', catalogId: '10118389', trim: '2.5S', length: 4950, weight: 1960, economy: 11.6 }),
    row({ model: 'alphard', catalogId: '10118391', trim: '2.5S', seats: 8, length: 4950, weight: 1940, economy: 11.6 }),
    row({ model: 'alphard', catalogId: '10118400', trim: '2.5G', drive: '4WD', length: 4945, weight: 2050, economy: 12.0 }),
    row({ model: 'alphard', catalogId: '10118404', trim: '2.5X', seats: 8, drive: '4WD', length: 4945, weight: 1980, economy: 12.4 }),
    row({ model: 'alphard', catalogId: '10118407', trim: '2.5S Cパッケージ', drive: '4WD', length: 4950, weight: 2070, economy: 12.0 }),
    row({ model: 'alphard', catalogId: '10118409', trim: '2.5S', drive: '4WD', length: 4950, weight: 2020, economy: 12.0 }),
    row({ model: 'alphard', catalogId: '10118410', trim: '2.5S', seats: 8, drive: '4WD', length: 4950, weight: 2000, economy: 12.0 }),
  ],
  'vellfire:1': [
    row({ model: 'vellfire', catalogId: '10118417', trim: '2.5V', length: 4935, weight: 1990, economy: 11.6 }),
    row({ model: 'vellfire', catalogId: '10118419', trim: '2.5X', seats: 8, length: 4935, weight: 1920, economy: 11.6 }),
    row({ model: 'vellfire', catalogId: '10118422', trim: '2.5Z Gエディション', length: 4935, weight: 2010, economy: 11.4 }),
    row({ model: 'vellfire', catalogId: '10118424', trim: '2.5Z', length: 4935, weight: 1960, economy: 11.6 }),
    row({ model: 'vellfire', catalogId: '10118425', trim: '2.5Z', seats: 8, length: 4935, weight: 1940, economy: 11.6 }),
    row({ model: 'vellfire', catalogId: '10118431', trim: '2.5V', drive: '4WD', length: 4935, weight: 2050, economy: 12.0 }),
    row({ model: 'vellfire', catalogId: '10118433', trim: '2.5X', seats: 8, drive: '4WD', length: 4935, weight: 1980, economy: 12.4 }),
    row({ model: 'vellfire', catalogId: '10118436', trim: '2.5Z Gエディション', drive: '4WD', length: 4935, weight: 2070, economy: 12.0 }),
    row({ model: 'vellfire', catalogId: '10118438', trim: '2.5Z', drive: '4WD', length: 4935, weight: 2020, economy: 12.0 }),
    row({ model: 'vellfire', catalogId: '10118439', trim: '2.5Z', seats: 8, drive: '4WD', length: 4935, weight: 2000, economy: 12.0 }),
  ],
}
