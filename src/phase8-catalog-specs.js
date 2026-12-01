// Exact launch-month configurations from Honda's primary specification tables.
// INSIGHT spans four distinct body/powertrain generations, including the EV.
export const phase8CatalogSpecs = {
  'insight:0': [
    { id: 'honda-199909-insight-5mt-ff', grade: '1999年9月 1.0L IMA 5MT FF・2人乗り', code: 'HN-ZE1', length: 3940, width: 1695, height: 1355, wheelbase: 2400, turningRadius: 4.8, seats: 2, weight: 820, drive: 'FF', powertrain: 'ECA 0.995L ガソリン＋MF2モーター・5MT', fuelEconomy: { cycle: '10・15', kmPerL: 35.0 }, source: 'https://www.honda.co.jp/factbook/auto/INSIGHT/199909/020.html', sourceColumn: 'IMA 5MT / FF / HN-ZE1 / 2' },
  ],
  'insight:1': [
    { id: 'honda-200902-insight-g-ff', grade: '2009年2月 G 1.3L IMA FF・5人乗り', code: 'DAA-ZE2', length: 4390, width: 1695, height: 1425, wheelbase: 2550, turningRadius: 5.0, seats: 5, weight: 1190, drive: 'FF', powertrain: 'LDA 1.339L ガソリン＋MF6モーター・CVT', fuelEconomy: { cycle: 'JC08', kmPerL: 26.0 }, source: 'https://www.honda.co.jp/factbook/auto/INSIGHT/200902/19.html', sourceColumn: 'G / FF / DAA-ZE2 / 5' },
  ],
  'insight:2': [
    { id: 'honda-201812-insight-lx-ff', grade: '2018年12月 LX 1.5L ハイブリッド FF・5人乗り', code: '6AA-ZE4', length: 4675, width: 1820, height: 1410, wheelbase: 2700, seats: 5, weight: 1370, drive: 'FF', powertrain: 'LEB 1.496L ガソリン＋H4モーター・電気式無段変速機', fuelEconomy: { cycle: 'WLTC', kmPerL: 28.4 }, source: 'https://www.honda.co.jp/factbook/auto/INSIGHT/201812/P28.pdf', sourceColumn: 'LX / FF / 6AA-ZE4 / 5' },
  ],
  'insight:3': [
    { id: 'honda-202604-insight-ev-ff', grade: '2026年4月 INSIGHT EV FF・5人乗り', code: 'ZAA-RM7', length: 4785, width: 1840, height: 1570, wheelbase: 2735, turningRadius: 5.9, seats: 5, weight: 1770, drive: 'FF', powertrain: 'MCF62駆動モーター・電気自動車', source: 'https://www.honda.co.jp/INSIGHT/common/pdf/insight_spec_list.pdf' },
  ],
  'n-one:0': [
    { id: 'honda-201211-none-g-l-ff', grade: '2012年11月 G・Lパッケージ FF・4人乗り', code: 'DBA-JG1', length: 3395, width: 1475, height: 1610, wheelbase: 2520, turningRadius: 4.5, seats: 4, weight: 840, drive: 'FF', powertrain: 'S07A 0.658L ガソリン・CVT', fuelEconomy: { cycle: 'JC08', kmPerL: 27.0 }, source: 'https://www.honda.co.jp/factbook/auto/n-one/201211/20121101_N-ONE.pdf' },
  ],
  'n-one:1': [
    { id: 'honda-202011-none-original-ff', grade: '2020年11月 Original FF・4人乗り', code: '6BA-JG3', length: 3395, width: 1475, height: 1545, wheelbase: 2520, turningRadius: 4.5, seats: 4, weight: 840, drive: 'FF', powertrain: 'S07B 0.658L ガソリン・CVT', fuelEconomy: { cycle: 'WLTC', kmPerL: 23.0 }, source: 'https://www.honda.co.jp/factbook/auto/n-one/202011/202011_N-ONE.pdf' },
  ],
}
