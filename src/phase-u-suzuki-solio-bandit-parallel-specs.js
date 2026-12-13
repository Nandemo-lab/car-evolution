// Bandit SV has a parallel hybrid with 5AGS; unlike MV, it is not a mild
// hybrid with CVT. Keep the 2016 JC08 and 2022 WLTC launch values separate.
const launch2016 = 'https://www.suzuki.co.jp/release/a/2016/1129/'
const environment2017 = 'https://www.suzuki.co.jp/about/csr/report/2017/pdf/2017_envj_05.pdf#page=5'
const rescue2019 = 'https://www.suzuki.co.jp/car/afterservice/rescuemanual/pdf/solio.pdf#page=17'
const launch2022 = 'https://www.suzuki.co.jp/release/a/2022/1215/'
const price2022 = 'https://www.suzuki.co.jp/dealer/sj-admin/sharefiles/%E3%80%9012.15%E3%83%8F%E3%82%A4%E3%83%96%E3%83%AA%E3%83%83%E3%83%89%E8%BE%BC%E3%80%91%E3%82%BD%E3%83%AA%E3%82%AA%E3%83%90%E3%83%B3%E3%83%87%E3%82%A3%E3%83%83%E3%83%88_639a8ee09a1d0.pdf#page=3'
const catalog2024 = 'https://www.suzuki.co.jp/car/accessory/catalog/pdf/solio-bandit.pdf#page=18'

export const phaseUSuzukiSolioBanditParallelSpecs = {
  'solio:2': [{
    id: 'suzuki-201611-solio-bandit-hybrid-sv-ff-5ags',
    grade: '2016年11月 ソリオ バンディット HYBRID SV・2WD・5AGS',
    code: 'DAA-MA46S', length: 3710, width: 1625, height: 1745,
    wheelbase: 2480, weight: 990, drive: 'FF',
    powertrain: 'K12C 1.242Lガソリン＋PB05A駆動用モーター・パラレル式ハイブリッド・5AGS',
    fuelEconomy: { cycle: 'JC08', kmPerL: 32.0 },
    source: environment2017, releaseSource: launch2016, dimensionSource: rescue2019,
    sourceCondition: '2016年11月発売のバンディットHYBRID SV・2WD。メーカー発売時表でJC08 32.0km/Lと5AGSを照合し、2017年度環境報告書のSV列で型式DAA-MA46S・重量990kg・パラレル式を確認。寸法は同型式のメーカー救援資料。乗車定員は発売時の当該グレード資料で固定できないため登録しない。',
  }],
  'solio:3': [{
    id: 'suzuki-202212-solio-bandit-hybrid-sv-ff-5ags',
    grade: '2022年12月 ソリオ バンディット HYBRID SV・2WD・5AGS・5人乗り',
    code: '5AA-MA47S', seats: 5, drive: 'FF',
    powertrain: 'K12C 1.242Lガソリン＋駆動用モーター・パラレル式ハイブリッド・5AGS',
    fuelEconomy: { cycle: 'WLTC', kmPerL: 22.3 },
    source: launch2022, codeSource: price2022, seatSource: catalog2024,
    sourceCondition: '2022年12月発売のバンディットHYBRID SV・2WD・5AGS。スズキ発売時表のWLTC22.3km/L、JC08 27.1km/Lと同日付販売会社表の型式5AA-MA47S・標準機種FSVH-JRを照合。5人定員は同型式・同グレードのメーカー2024年諸元表で確認。発売時個別資料で固定できない車重・寸法は登録しない。',
  }],
}
