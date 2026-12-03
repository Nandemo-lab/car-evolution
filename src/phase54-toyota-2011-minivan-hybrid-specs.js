// Toyota's November 2011 certified U-Car grade records. Existing Alphard X/G
// and Vellfire X configurations are intentionally omitted.
const row = (model, number, grade, length, width, weight, economy) => ({
  id: `toyota-phase54-${model.toLowerCase()}-201111-${number}`,
  grade: `2011年11月 ${grade}・E-Four（4WD）・7人乗り`,
  code: 'DAA-ATH20W', length, width, height: 1905, wheelbase: 2950,
  turningRadius: 5.7, seats: 7, weight, drive: '4WD',
  powertrain: '2AZ-FXE 2.362L ハイブリッド・E-Four・電気式CVT',
  fuelEconomy: { cycle: 'JC08', kmPerL: economy },
  source: `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-${model}_HYBRID/201111/${number}/`,
  sourceCondition: 'トヨタ認定中古車2011年11月発売型の当該グレード別車両情報。JC08モードと標準重量を採用し、10・15モードを混同しない。',
})

export const phase54Toyota2011MinivanHybridSpecs = {
  'alphard:1': [
    row('ALPHARD', '10072130', 'ハイブリッド SR Cパッケージ', 4885, 1840, 2190, 16.2),
    row('ALPHARD', '10072131', 'ハイブリッド SR', 4885, 1840, 2110, 16.2),
    row('ALPHARD', '10072132', 'ハイブリッド SR サイドリフトアップシート装着車', 4885, 1840, 2160, 16.2),
    row('ALPHARD', '10072133', 'ハイブリッド G Lパッケージ', 4870, 1830, 2180, 16.2),
    row('ALPHARD', '10072136', 'ハイブリッド X サイドリフトアップシート装着車', 4870, 1830, 2130, 16.2),
  ],
  'vellfire:0': [
    row('VELLFIRE', '10072090', 'ハイブリッド ZR Gエディション', 4885, 1840, 2190, 16.2),
    row('VELLFIRE', '10072091', 'ハイブリッド ZR', 4885, 1840, 2110, 16.2),
    row('VELLFIRE', '10072092', 'ハイブリッド ZR サイドリフトアップシート装着車', 4885, 1840, 2160, 16.2),
    row('VELLFIRE', '10072093', 'ハイブリッド V Lエディション', 4870, 1830, 2180, 16.2),
    row('VELLFIRE', '10072094', 'ハイブリッド V', 4870, 1830, 2100, 17.0),
    row('VELLFIRE', '10072096', 'ハイブリッド X サイドリフトアップシート装着車', 4870, 1830, 2130, 16.2),
  ],
}
