// Phase 11: independently read manufacturer grade columns. These rows add
// different body, powertrain, drivetrain, or cabin choices to existing models.
// A grade's publication month is explicit, so later catalog changes are not
// silently inherited. Unknown measurements are omitted.
const gearSource = 'https://www.suzuki.co.jp/car/spacia_gear/detail/pdf/detail.pdf#page=1'
const gearRelease = 'https://www.suzuki.co.jp/release/a/2024/0920/'
const noneSource = 'https://www.honda.co.jp/N-ONE/common/pdf/n-one_spec_list.pdf#page=1'
const noneRelease = 'https://global.honda/jp/news/2025/4251120-n-one.html'
const mazdaSource = 'https://www.mazda.co.jp/content/dam/mazda/official/mazda-co-jp/cars/passenger/cx-5/catalog_spec/cx-5_catalog.pdf#page=63'
// Mazda's main specifications page prints KM5DSP while its environmental
// appendix identifies KMYSDP. Preserve the independent type-code evidence.
const mazdaCodeSource = 'https://www.mazda.co.jp/content/dam/mazda/official/mazda-co-jp/cars/passenger/cx-5/catalog_spec/cx-5_catalog.pdf#page=74'
const serenaSource = 'https://history.nissan.co.jp/ARCHIVES/PDF/SERENA/C28/20221128/serena_specsheet.pdf#page=3'
const kicksSource = 'https://history.nissan.co.jp/ARCHIVES/PDF/KICKS/P16/20260617/kicks_specsheet.pdf#page=2'

export const phase11AltSpecs = {
  'spacia:2': [
    { id: 'suzuki-202409-gear-xz-ff', grade: '2024年9月 スペーシア ギア HYBRID XZ 自然吸気・2WD・CVT・4人乗り',
      code: '5AA-MK94S', length: 3395, width: 1475, height: 1800, wheelbase: 2460,
      turningRadius: 4.4, seats: 4, weight: 900, drive: '2WD',
      powertrain: 'R06D 0.657L ガソリン＋WA04Cモーター・マイルドハイブリッド・CVT',
      fuelEconomy: { cycle: 'WLTC', kmPerL: 23.9 }, source: gearSource,
      sourceColumn: 'HYBRID XZ / 2WD / 5AA-MK94S / 4', releaseSource: gearRelease },
    { id: 'suzuki-202409-gear-xz-4wd', grade: '2024年9月 スペーシア ギア HYBRID XZ 自然吸気・4WD・CVT・4人乗り',
      code: '5AA-MK94S', length: 3395, width: 1475, height: 1800, wheelbase: 2460,
      turningRadius: 4.4, seats: 4, weight: 950, drive: '4WD',
      powertrain: 'R06D 0.657L ガソリン＋WA04Cモーター・マイルドハイブリッド・CVT',
      fuelEconomy: { cycle: 'WLTC', kmPerL: 22.4 }, source: gearSource,
      sourceColumn: 'HYBRID XZ / 4WD / 5AA-MK94S / 4', releaseSource: gearRelease },
    { id: 'suzuki-202409-gear-xz-turbo-ff', grade: '2024年9月 スペーシア ギア HYBRID XZターボ・2WD・CVT・4人乗り',
      code: '4AA-MK54S', length: 3395, width: 1475, height: 1800, wheelbase: 2460,
      turningRadius: 4.4, seats: 4, weight: 910, drive: '2WD',
      powertrain: 'R06A 0.658L ガソリンターボ＋WA05Aモーター・マイルドハイブリッド・CVT',
      fuelEconomy: { cycle: 'WLTC', kmPerL: 21.9 }, source: gearSource,
      sourceColumn: 'HYBRID XZターボ / 2WD / 4AA-MK54S / 4', releaseSource: gearRelease },
    { id: 'suzuki-202409-gear-xz-turbo-4wd', grade: '2024年9月 スペーシア ギア HYBRID XZターボ・4WD・CVT・4人乗り',
      code: '4AA-MK54S', length: 3395, width: 1475, height: 1800, wheelbase: 2460,
      turningRadius: 4.4, seats: 4, weight: 960, drive: '4WD',
      powertrain: 'R06A 0.658L ガソリンターボ＋WA05Aモーター・マイルドハイブリッド・CVT',
      fuelEconomy: { cycle: 'WLTC', kmPerL: 19.8 }, source: gearSource,
      sourceColumn: 'HYBRID XZターボ / 4WD / 4AA-MK54S / 4', releaseSource: gearRelease },
  ],
  'n-one:1': [
    { id: 'honda-202511-none-rs-6mt-ff', grade: '2025年11月 RS ターボ・FF・6MT・4人乗り',
      code: '5BA-JG3', length: 3395, width: 1475, height: 1545, wheelbase: 2520,
      turningRadius: 4.8, seats: 4, weight: 840, drive: 'FF',
      powertrain: 'S07B 0.658L ガソリンターボ・6MT',
      fuelEconomy: { cycle: 'WLTC', kmPerL: 21.6 }, source: noneSource,
      sourceColumn: 'RS / FF / 6MT / 5BA-JG3 / 4', releaseSource: noneRelease },
    { id: 'honda-202511-none-premium-tourer-cvt-ff', grade: '2025年11月 Premium Tourer ターボ・FF・CVT・4人乗り',
      code: '5BA-JG3', length: 3395, width: 1475, height: 1545, wheelbase: 2520,
      turningRadius: 4.8, seats: 4, weight: 860, drive: 'FF',
      powertrain: 'S07B 0.658L ガソリンターボ・CVT',
      fuelEconomy: { cycle: 'WLTC', kmPerL: 21.9 }, source: noneSource,
      sourceColumn: 'Premium Tourer / FF / CVT / 5BA-JG3 / 4', releaseSource: noneRelease },
    { id: 'honda-202511-none-premium-tourer-cvt-4wd', grade: '2025年11月 Premium Tourer ターボ・4WD・CVT・4人乗り',
      code: '5BA-JG4', length: 3395, width: 1475, height: 1570, wheelbase: 2520,
      turningRadius: 4.8, seats: 4, weight: 920, drive: '4WD',
      powertrain: 'S07B 0.658L ガソリンターボ・CVT',
      fuelEconomy: { cycle: 'WLTC', kmPerL: 19.8 }, source: noneSource,
      sourceColumn: 'Premium Tourer / 4WD / CVT / 5BA-JG4 / 4', releaseSource: noneRelease },
  ],
  'cx-5:1': [
    { id: 'mazda-202605-cx5-s-ff-at', grade: '2026年5月 S e-SKYACTIV G 2.5・2WD・6AT・5人乗り',
      code: '5AA-KMYSDP', length: 4690, width: 1860, height: 1695, wheelbase: 2815,
      turningRadius: 5.6, seats: 5, weight: 1640, drive: 'FF',
      powertrain: 'e-SKYACTIV G 2.5 マイルドハイブリッド・6EC-AT',
      fuelEconomy: { cycle: 'WLTC', kmPerL: 15.2 }, source: mazdaSource,
      sourceColumn: 'S / 2WD / 5AA-KMYSDP / 5', codeSource: mazdaCodeSource },
    { id: 'mazda-202605-cx5-l-ff-at-no-roof', grade: '2026年5月 L e-SKYACTIV G 2.5・2WD・6AT・5人乗り（サンルーフなし）',
      code: '5AA-KMYSDP', length: 4690, width: 1860, height: 1695, wheelbase: 2815,
      turningRadius: 5.6, seats: 5, weight: 1670, drive: 'FF',
      powertrain: 'e-SKYACTIV G 2.5 マイルドハイブリッド・6EC-AT',
      fuelEconomy: { cycle: 'WLTC', kmPerL: 15.2 }, source: mazdaSource,
      sourceColumn: 'L / 2WD / no panoramic roof / 5AA-KMYSDP / 5', codeSource: mazdaCodeSource },
  ],
  'serena:5': [
    { id: 'nissan-202304-serena-epower-highwaystar-v-ff-eight',
      grade: '2023年4月 e-POWER ハイウェイスターV 1.4L 発電・FF・8人乗り',
      code: '6AA-GFC28', length: 4765, width: 1715, height: 1870, wheelbase: 2870,
      turningRadius: 5.7, seats: 8, weight: 1810, drive: 'FF',
      powertrain: 'HR14DDe 1.433L 発電用ガソリン＋EM57駆動モーター・シリーズ式e-POWER',
      fuelEconomy: { cycle: 'WLTC', kmPerL: 19.3 }, source: serenaSource,
      sourceColumn: 'e-POWER ハイウェイスターV / 2WD / 6AA-GFC28 / 8',
      releaseSource: 'https://global.nissannews.com/ja-JP/releases/230413-01-j' },
  ],
  'kicks:1': [
    { id: 'nissan-202606-kicks-g-ff', grade: '2026年6月 G e-POWER・FF・5人乗り（メーカーオプションなし）',
      code: '6AA-P16', length: 4365, width: 1800, height: 1615, wheelbase: 2655,
      turningRadius: 5.3, seats: 5, weight: 1480, drive: 'FF',
      powertrain: 'HR14DDe 1.433L 発電用ガソリン＋YM52駆動モーター・シリーズ式e-POWER',
      fuelEconomy: { cycle: 'WLTC', kmPerL: 23.4 }, source: kicksSource,
      sourceColumn: 'G / 2WD / 6AA-P16 / 5 / without options' },
  ],
}
