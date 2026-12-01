// Manufacturer catalog columns checked for a fixed release month, model,
// grade, drive and seating. Omitted values have no verified matching column.
// Photos on U-Car catalog pages can depict a different grade; these records
// attest numeric specifications only, never exterior-image verification.
export const phase11SubaruMitsubishiSpecs = {
  'forester:2': [
    {
      id: 'subaru-201108-forester-20xt-4at-awd',
      grade: '2011年8月 2.0XT ターボ 4AT・4WD・5人乗り',
      code: 'DBA-SH5', length: 4560, width: 1780, height: 1675,
      wheelbase: 2615, turningRadius: 5.3, seats: 5, weight: 1520,
      drive: '4WD', powertrain: 'EJ20 1.994L ターボガソリン・4AT（無鉛プレミアム）',
      fuelEconomy: { cycle: '10・15', kmPerL: 12.2 },
      source: 'https://ucar.subaru.jp/php/catalog/grade.php?cat_id=10071613',
    },
  ],
  'forester:3': [
    {
      id: 'subaru-201211-forester-20xt-eyesight-awd',
      grade: '2012年11月 2.0XT EyeSight ターボ CVT・4WD・5人乗り',
      code: 'DBA-SJG', length: 4595, width: 1795, height: 1695,
      wheelbase: 2640, turningRadius: 5.3, seats: 5, weight: 1590,
      drive: '4WD', powertrain: 'FA20 1.998L 直噴ターボガソリン・CVT（無鉛プレミアム）',
      fuelEconomy: { cycle: 'JC08', kmPerL: 13.2 },
      source: 'https://ucar.subaru.jp/php/catalog/grade.php?cat_id=10079767',
    },
  ],
  'forester:4': [
    {
      id: 'subaru-201809-forester-advance-e-boxer-awd',
      grade: '2018年9月 Advance 2.0L e-BOXER・AWD・5人乗り',
      code: '5AA-SKE', length: 4625, width: 1815, height: 1715,
      wheelbase: 2670, seats: 5, weight: 1640,
      drive: 'AWD', powertrain: 'FB20 1.995L ガソリン＋モーター・e-BOXER（マイルドハイブリッド）・CVT',
      source: 'https://ucar.subaru.jp/php/catalog/grade.php?cat_id=10116370',
      releaseSource: 'https://www.subaru.co.jp/press/news/2018_06_20_5987/',
    },
  ],
  'forester:5': [
    {
      id: 'subaru-202504-forester-premium-shev-awd',
      grade: '2025年4月 Premium S:HEV 2.5L ストロングハイブリッド・AWD・5人乗り（非EX）',
      code: '5AA-SLG', length: 4655, width: 1830, height: 1730,
      wheelbase: 2670, turningRadius: 5.4, seats: 5, weight: 1750,
      drive: 'AWD', powertrain: 'FB25 2.498L ガソリン＋2モーター・シリーズ・パラレル式ストロングハイブリッド・CVT',
      fuelEconomy: { cycle: 'WLTC', kmPerL: 18.4 },
      source: 'https://ucar.subaru.jp/php/catalog/grade.php?cat_id=10157605',
      fuelEconomySource: 'https://www.subaru.co.jp/news/2025_04_17_164724/',
    },
  ],
  'levorg:0': [
    {
      id: 'subaru-201406-levorg-20gt-eyesight-awd',
      grade: '2014年6月 2.0GT EyeSight 2.0Lターボ・AWD・5人乗り',
      code: 'DBA-VMG', length: 4690, width: 1780, height: 1490,
      wheelbase: 2650, turningRadius: 5.5, seats: 5, weight: 1560,
      drive: 'AWD', powertrain: 'FA20 1.998L 直噴ターボガソリン・CVT（無鉛プレミアム）',
      fuelEconomy: { cycle: 'JC08', kmPerL: 13.2 },
      source: 'https://ucar.subaru.jp/php/catalog/grade.php?cat_id=10087765',
    },
  ],
  'levorg:1': [
    {
      id: 'subaru-202111-levorg-sti-sport-r-ex-awd',
      grade: '2021年11月 STI Sport R EX 2.4Lターボ・AWD・5人乗り',
      code: '5BA-VNH', length: 4755, width: 1795, height: 1500,
      wheelbase: 2670, seats: 5, weight: 1630,
      drive: 'AWD', powertrain: 'FA24 2.387L 直噴ターボガソリン・スバルパフォーマンストランスミッション',
      fuelEconomy: { cycle: 'JC08', kmPerL: 13.1 },
      source: 'https://ucar.subaru.jp/php/catalog/grade.php?baitai=iphone&cat_id=10141074',
      releaseSource: 'https://www.subaru.co.jp/news/2021_11_25_133106/',
    },
  ],
  'legacy:3': [
    {
      id: 'subaru-200605-legacy-bp-30r-specb-5at-awd',
      grade: '2006年5月 Touring Wagon 3.0R spec.B 3.0L 5AT・4WD・5人乗り',
      code: 'DBA-BPE', length: 4680, width: 1730, height: 1475,
      wheelbase: 2670, turningRadius: 5.4, seats: 5, weight: 1510,
      drive: '4WD', powertrain: 'EZ30 2.999L 水平対向6気筒ガソリン・5AT（無鉛プレミアム）',
      fuelEconomy: { cycle: '10・15', kmPerL: 11.6 },
      source: 'https://ucar.subaru.jp/php/catalog/grade.php?cat_id=10033924',
    },
  ],
  'legacy:4': [
    {
      id: 'subaru-200905-legacy-br-25gt-5at-awd',
      grade: '2009年5月 Touring Wagon 2.5GT 2.5Lターボ 5AT・4WD・5人乗り',
      code: 'DBA-BR9', length: 4775, width: 1780, height: 1535,
      wheelbase: 2750, seats: 5, weight: 1510,
      drive: '4WD', powertrain: 'EJ25 2.457L ターボガソリン・5AT（無鉛プレミアム）',
      source: 'https://ucar.subaru.jp/php/catalog/grade.php?cat_id=10055386',
    },
    {
      id: 'subaru-201205-legacy-br-20gt-dit-cvt-awd',
      grade: '2012年5月 Touring Wagon 2.0GT DIT 2.0Lターボ CVT・4WD・5人乗り',
      code: 'DBA-BRG', length: 4790, width: 1780, height: 1535,
      wheelbase: 2750, turningRadius: 5.5, seats: 5, weight: 1600,
      drive: '4WD', powertrain: 'FA20 1.998L 直噴ターボガソリン・CVT（無鉛プレミアム）',
      fuelEconomy: { cycle: 'JC08', kmPerL: 12.4 },
      source: 'https://ucar.subaru.jp/php/catalog/grade.php?cat_id=10075930',
    },
  ],
  'delica-mini:1': [
    {
      id: 'mitsubishi-202510-delica-mini-g-premium-2wd',
      grade: '2025年10月 G Premium 自然吸気・2WD・4人乗り（ルーフレールなし）',
      code: '5BA-BA1A', length: 3395, width: 1475, height: 1785,
      wheelbase: 2495, turningRadius: 4.5, seats: 4, weight: 980,
      drive: '2WD', powertrain: 'BR06 0.659L 自然吸気ガソリン・CVT',
      fuelEconomy: { cycle: 'WLTC', kmPerL: 21.0 },
      source: 'https://www.mitsubishi-motors.co.jp/lineup/delica_mini/spec/pdf/delica_mini_spec.pdf#page=1',
      releaseSource: 'https://www.mitsubishi-motors.com/jp/newsroom/newsrelease/2025/20250918_3.html',
    },
  ],
  'delica-d5:1': [
    {
      id: 'mitsubishi-202411-delica-d5-black-edition-4wd-7',
      grade: '2024年11月 BLACK Edition 2.2Lディーゼル・4WD・7人乗り（電動サイドステップ装着）',
      code: '3DA-CV1W', length: 4800, width: 1795, height: 1875,
      wheelbase: 2850, turningRadius: 5.6, seats: 7, weight: 1970,
      drive: '4WD', powertrain: '4N14 2.267L クリーンディーゼル・8AT（軽油）',
      fuelEconomy: { cycle: 'WLTC', kmPerL: 12.6 },
      source: 'https://www.mitsubishi-motors.co.jp/lineup/delica_d5/grade/black_edition.html',
      releaseSource: 'https://www.mitsubishi-motors.com/jp/newsroom/newsrelease/2024/20241107_1.html',
    },
  ],
}
