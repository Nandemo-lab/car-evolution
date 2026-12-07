// Toyota's October 2018 partial change made Intelligent Clearance Sonar
// standard across the Alphard/Vellfire range. Each hybrid grade below has
// its own manufacturer U-Car sheet; January 2018 sheets are different cars.
const releaseSource = 'https://global.toyota/jp/newsroom/toyota/25043768.html'
const pdfs = {
  alphard: 'https://toyota.jp/pages/contents/carlineup/archive/alphard/2018-10/pdf/alphard_main_s_201810.pdf#page=21',
  vellfire: 'https://toyota.jp/pages/contents/carlineup/archive/vellfire/2018-10/pdf/vellfire_main_s_201810.pdf#page=21',
}

const row = ({ model, catalogId, trim, seats = 7, length, weight, economy = 18.4 }) => ({
  id: `toyota-201810-${model}-hybrid-${catalogId}-ad`,
  grade: `2018年10月 ${trim}・E-Four（4WD）・${seats}人乗り`,
  code: 'DAA-AYH30W', length, width: 1850, height: 1950, wheelbase: 3000,
  seats, weight, drive: '4WD',
  powertrain: '2AR-FXE 2.493L ハイブリッド・E-Four・電気式CVT',
  fuelEconomy: { cycle: 'JC08', kmPerL: economy },
  source: `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-${model.toUpperCase()}_HYBRID/201810/${catalogId}/`,
  specificationPdf: pdfs[model], releaseSource,
  sourceCondition: `2018年10月改良でインテリジェントクリアランスソナーを全グレード標準装備。2018年1月車と装備を混同しない。${seats === 8 ? 'Xの8人乗りは同じXの7人乗りより車両重量が20kg軽く、JC08燃費が19.4km/L。' : '7人乗りのグレード別重量とエアロ形状による全長差を確認。'}E-Fourは電気式4WD。JC08はWLTC・実燃費ではない。サイドリフト仕様、追加装備、保証・修復歴は現車で確認。`,
})

export const phaseADToyota2018HybridIcsSpecs = {
  'alphard:2': [
    row({ model: 'alphard', catalogId: '10118353', trim: 'ハイブリッド エグゼクティブラウンジ', length: 4945, weight: 2240 }),
    row({ model: 'alphard', catalogId: '10118354', trim: 'ハイブリッド エグゼクティブラウンジ S', length: 4950, weight: 2240 }),
    row({ model: 'alphard', catalogId: '10118355', trim: 'ハイブリッド G Fパッケージ', length: 4945, weight: 2190 }),
    row({ model: 'alphard', catalogId: '10118356', trim: 'ハイブリッド G', length: 4945, weight: 2150 }),
    row({ model: 'alphard', catalogId: '10118357', trim: 'ハイブリッド X', length: 4945, weight: 2110 }),
    row({ model: 'alphard', catalogId: '10118358', trim: 'ハイブリッド X', seats: 8, length: 4945, weight: 2090, economy: 19.4 }),
    row({ model: 'alphard', catalogId: '10118360', trim: 'ハイブリッド X サイドリフトアップチルトシート装着車', length: 4945, weight: 2170 }),
    row({ model: 'alphard', catalogId: '10118361', trim: 'ハイブリッド SR Cパッケージ', length: 4950, weight: 2190 }),
    row({ model: 'alphard', catalogId: '10118362', trim: 'ハイブリッド SR', length: 4950, weight: 2150 }),
    row({ model: 'alphard', catalogId: '10118363', trim: 'ハイブリッド SR サイドリフトアップチルトシート装着車', length: 4950, weight: 2200 }),
    row({ model: 'alphard', catalogId: '10118364', trim: 'ハイブリッド S', length: 4950, weight: 2140 }),
  ],
  'vellfire:2': [
    row({ model: 'vellfire', catalogId: '10118379', trim: 'ハイブリッド エグゼクティブラウンジ', length: 4935, weight: 2240 }),
    row({ model: 'vellfire', catalogId: '10118381', trim: 'ハイブリッド エグゼクティブラウンジ Z', length: 4935, weight: 2240 }),
    row({ model: 'vellfire', catalogId: '10118383', trim: 'ハイブリッド V Lエディション', length: 4935, weight: 2190 }),
    row({ model: 'vellfire', catalogId: '10118385', trim: 'ハイブリッド V', length: 4935, weight: 2150 }),
    row({ model: 'vellfire', catalogId: '10118387', trim: 'ハイブリッド X', length: 4935, weight: 2110 }),
    row({ model: 'vellfire', catalogId: '10118390', trim: 'ハイブリッド X', seats: 8, length: 4935, weight: 2090, economy: 19.4 }),
    row({ model: 'vellfire', catalogId: '10118393', trim: 'ハイブリッド X サイドリフトアップチルトシート装着車', length: 4935, weight: 2170 }),
    row({ model: 'vellfire', catalogId: '10118396', trim: 'ハイブリッド ZR Gエディション', length: 4935, weight: 2190 }),
    row({ model: 'vellfire', catalogId: '10118399', trim: 'ハイブリッド ZR', length: 4935, weight: 2150 }),
    row({ model: 'vellfire', catalogId: '10118401', trim: 'ハイブリッド ZR サイドリフトアップチルトシート装着車', length: 4935, weight: 2200 }),
    row({ model: 'vellfire', catalogId: '10118403', trim: 'ハイブリッド Z', length: 4935, weight: 2140 }),
  ],
}
