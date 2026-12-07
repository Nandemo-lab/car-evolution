// October 2018 V6 petrol 30-series Alphard/Vellfire individual U-Car sheets.
// The partial change made Intelligent Clearance Sonar standard on every grade.
const releaseSource = 'https://global.toyota/jp/newsroom/toyota/25043768.html'
const pdfs = {
  alphard: 'https://toyota.jp/pages/contents/carlineup/archive/alphard/2018-10/pdf/alphard_main_s_201810.pdf#page=22',
  vellfire: 'https://toyota.jp/pages/contents/carlineup/archive/vellfire/2018-10/pdf/vellfire_main_s_201810.pdf#page=22',
}

const row = ({ model, catalogId, trim, drive = 'FF', length, weight, economy }) => ({
  id: `toyota-201810-${model}-v6-${catalogId}-ae`,
  grade: `2018年10月 3.5${trim}・${drive}・8AT・7人乗り`,
  code: `DBA-GGH${drive === '4WD' ? '35' : '30'}W`,
  length, width: 1850, height: drive === '4WD' ? 1950 : 1935,
  wheelbase: 3000, seats: 7, weight, drive,
  powertrain: '2GR-FKS 3.456L 無鉛プレミアムガソリン・Direct Shift-8AT',
  fuelEconomy: { cycle: 'JC08', kmPerL: economy },
  source: `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-${model.toUpperCase()}/201810/${catalogId}/`,
  specificationPdf: pdfs[model], releaseSource,
  sourceCondition: `2018年10月改良でインテリジェントクリアランスソナーを全グレード標準装備。2018年1月車と混同しない。3.5Lはプレミアムガソリン・8ATで、2.5Lとハイブリッドの燃料・維持費とは別計算。${drive === '4WD' ? '4WDはFFと全高15mm、車両重量、JC08燃費が異なる。' : 'FFの重量・JC08燃費はグレードごとに異なる。'}${trim.includes('サイドリフト') ? 'サイドリフト装着車の可動部とシートは実車で確認。' : 'メーカーオプションと実際の整備状態は実車で確認。'}JC08はWLTC・実燃費ではない。`,
})

export const phaseAEToyota2018V6IcsSpecs = {
  'alphard:2': [
    row({ model: 'alphard', catalogId: '10118373', trim: 'エグゼクティブラウンジ', length: 4945, weight: 2150, economy: 10.6 }),
    row({ model: 'alphard', catalogId: '10118374', trim: 'エグゼクティブラウンジ S', length: 4950, weight: 2150, economy: 10.6 }),
    row({ model: 'alphard', catalogId: '10118375', trim: 'GF', length: 4945, weight: 2100, economy: 10.8 }),
    row({ model: 'alphard', catalogId: '10118376', trim: 'GF サイドリフトアップチルトシート装着車', length: 4945, weight: 2110, economy: 10.6 }),
    row({ model: 'alphard', catalogId: '10118384', trim: 'SC', length: 4950, weight: 2090, economy: 10.8 }),
    row({ model: 'alphard', catalogId: '10118394', trim: 'エグゼクティブラウンジ', drive: '4WD', length: 4945, weight: 2210, economy: 10.4 }),
    row({ model: 'alphard', catalogId: '10118395', trim: 'エグゼクティブラウンジ S', drive: '4WD', length: 4950, weight: 2210, economy: 10.4 }),
    row({ model: 'alphard', catalogId: '10118397', trim: 'GF', drive: '4WD', length: 4945, weight: 2160, economy: 10.4 }),
    row({ model: 'alphard', catalogId: '10118398', trim: 'GF サイドリフトアップチルトシート装着車', drive: '4WD', length: 4945, weight: 2170, economy: 10.4 }),
    row({ model: 'alphard', catalogId: '10118406', trim: 'SC', drive: '4WD', length: 4950, weight: 2150, economy: 10.4 }),
  ],
  'vellfire:1': [
    row({ model: 'vellfire', catalogId: '10118413', trim: 'エグゼクティブラウンジ', length: 4935, weight: 2150, economy: 10.6 }),
    row({ model: 'vellfire', catalogId: '10118414', trim: 'エグゼクティブラウンジ Z', length: 4935, weight: 2150, economy: 10.6 }),
    row({ model: 'vellfire', catalogId: '10118415', trim: 'V L', length: 4935, weight: 2100, economy: 10.8 }),
    row({ model: 'vellfire', catalogId: '10118416', trim: 'V L サイドリフトアップチルトシート装着車', length: 4935, weight: 2110, economy: 10.6 }),
    row({ model: 'vellfire', catalogId: '10118421', trim: 'Z G', length: 4935, weight: 2090, economy: 10.8 }),
    row({ model: 'vellfire', catalogId: '10118427', trim: 'エグゼクティブラウンジ', drive: '4WD', length: 4935, weight: 2210, economy: 10.4 }),
    row({ model: 'vellfire', catalogId: '10118428', trim: 'エグゼクティブラウンジ Z', drive: '4WD', length: 4935, weight: 2210, economy: 10.4 }),
    row({ model: 'vellfire', catalogId: '10118429', trim: 'V L', drive: '4WD', length: 4935, weight: 2160, economy: 10.4 }),
    row({ model: 'vellfire', catalogId: '10118430', trim: 'V L サイドリフトアップチルトシート装着車', drive: '4WD', length: 4935, weight: 2170, economy: 10.4 }),
    row({ model: 'vellfire', catalogId: '10118435', trim: 'Z G', drive: '4WD', length: 4935, weight: 2150, economy: 10.4 }),
  ],
}
