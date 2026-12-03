// Toyota certified U-Car: September 2012 premium second-row seat grades.
// The 2011 G L / V L and SR C / ZR G grades differ in standard vehicle mass.
const premium = (model, number, grade, length, width, weight) => ({
  id: `toyota-201209-${model.toLowerCase()}-hybrid-premium-${number}`,
  grade: `2012年9月 ${grade}・E-Four（4WD）・7人乗り`,
  code: 'DAA-ATH20W', length, width, height: 1905, wheelbase: 2950,
  turningRadius: 5.7, seats: 7, weight, drive: '4WD',
  powertrain: '2AZ-FXE 2.362L ハイブリッド・E-Four・電気式CVT',
  fuelEconomy: { cycle: 'JC08', kmPerL: 16.2 },
  source: `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-${model}_HYBRID/201209/${number}/`,
  sourceCondition: 'トヨタ認定中古車2012年9月発売型のプレミアムシート仕様。7人乗り、E-Four、標準車両重量、JC08モードを個別諸元で照合。',
})

export const phase118Toyota2012HybridPremiumSpecs = {
  'alphard:1': [
    premium('ALPHARD', '10078533', 'ハイブリッド G プレミアムシートパッケージ', 4870, 1830, 2190),
    premium('ALPHARD', '10078521', 'ハイブリッド SR プレミアムシートパッケージ', 4885, 1840, 2200),
  ],
  'vellfire:0': [
    premium('VELLFIRE', '10078526', 'ハイブリッド V プレミアムシートエディション', 4870, 1830, 2190),
    premium('VELLFIRE', '10078520', 'ハイブリッド ZR プレミアムシートエディション', 4885, 1840, 2200),
  ],
}
