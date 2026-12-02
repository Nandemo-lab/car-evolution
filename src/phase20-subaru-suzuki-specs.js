// December 2024 manufacturer specification sheet, standard equipment only.
// Brackets in the source are AWD variants; angle brackets are optional
// equipment maxima, which are deliberately excluded here.
const crosstrekSheet = 'https://scdam.subaru.jp/20241108/20241108171116crosstrek_specifications.pdf#page=1'

export const phase20SubaruSuzukiSpecs = {
  'levorg:1': [{
    id: 'subaru-202510-levorg-sti-sport-r-ex-awd',
    grade: '2025年10月 STI Sport R EX 2.4Lターボ・AWD・CVT・5人乗り（サンルーフ非装着）',
    code: '5BA-VNH', length: 4755, width: 1795, height: 1500,
    wheelbase: 2670, turningRadius: 5.5, seats: 5, weight: 1640,
    drive: 'AWD', powertrain: 'FA24 2.387L 直噴ターボ・スバルパフォーマンストランスミッション',
    fuelEconomy: { cycle: 'WLTC', kmPerL: 11.0 },
    source: 'https://www.subaru.jp/levorg/specification/docs/specifications.pdf#page=1',
    sourceColumn: 'STI Sport R EX / 2.4L / 5BA-VNH / AWD / 5 / standard',
    sourceCondition: '2025年10月メーカー諸元表。ルーフアンテナを含む全高。サンルーフ装着時の+10kgを除く標準値',
  }],
  'crosstrek:2': [
    {
      id: 'subaru-202412-crosstrek-touring-e-boxer-awd',
      grade: '2024年12月 Touring e-BOXER・AWD・CVT・5人乗り（メーカー資料の標準装備値）',
      code: '5AA-GUE', length: 4480, width: 1800, height: 1575,
      wheelbase: 2670, turningRadius: 5.4, seats: 5, weight: 1600,
      drive: 'AWD', powertrain: 'FB20 1.995L ガソリン＋MA1モーター・e-BOXER・CVT',
      fuelEconomy: { cycle: 'WLTC', kmPerL: 15.8 },
      source: crosstrekSheet,
      sourceColumn: 'Touring / AWD / 5AA-GUE / 5 / standard',
      sourceCondition: '2024年12月のメーカー諸元表。［］内のAWD車の標準装備値。ルーフレール・オーディオレス等のオプション値を除く',
    },
    {
      id: 'subaru-202412-crosstrek-limited-e-boxer-fwd',
      grade: '2024年12月 Limited e-BOXER・FWD・CVT・5人乗り（メーカー資料の標準装備値）',
      code: '5AA-GUD', length: 4480, width: 1800, height: 1575,
      wheelbase: 2670, turningRadius: 5.4, seats: 5, weight: 1560,
      drive: 'FF', powertrain: 'FB20 1.995L ガソリン＋MA1モーター・e-BOXER・CVT',
      fuelEconomy: { cycle: 'WLTC', kmPerL: 16.4 },
      source: crosstrekSheet,
      sourceColumn: 'Limited / FWD / 5AA-GUD / 5 / standard',
      sourceCondition: '2024年12月のメーカー諸元表。FWD車の標準装備値。〈〉内のメーカーオプション最大車重とルーフレール等を除く',
    },
  ],
}
