// Distinct official grade/drive columns. The Suzuki PDF's 2023 launch columns
// are fixed by machine symbol; optional navigation/equipment columns are not
// substituted. Daihatsu rows each link to an individual 2022/2025 U-CATCH
// grade entry rather than a model-wide representative value.
const suzukiSpacia = 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/palette/215.pdf'
const spaciaDoor = 'https://www.suzuki.co.jp/release/a/2023/1109/'
const moveDoor = 'https://u-catch.daihatsu.co.jp/catalog/MOVE/MODEL__202506/'
const tantoDoor = 'https://u-catch.daihatsu.co.jp/feature_tanto/'
const wltc = kmPerL => ({ cycle: 'WLTC', kmPerL })

export const phase11SuzukiDaihatsuSpecs = {
  'spacia:2': [
    {
      id: 'suzuki-202311-spacia-custom-xs-turbo-ff',
      grade: '2023年11月 スペーシア カスタム HYBRID XSターボ 2WD・CVT・4人乗り',
      code: '4AA-MK54S', length: 3395, width: 1475, height: 1785,
      wheelbase: 2460, turningRadius: 4.6, seats: 4, weight: 910,
      drive: 'FF', powertrain: 'R06A 0.658L ターボ＋WA05Aモーター・マイルドハイブリッド・CVT',
      slidingDoors: true, fuelEconomy: wltc(21.9),
      source: suzukiSpacia, sourceColumn: 'HYBRID XSターボ / 2WD / ZTXB', doorSource: spaciaDoor,
    },
    {
      id: 'suzuki-202311-spacia-custom-xs-turbo-4wd',
      grade: '2023年11月 スペーシア カスタム HYBRID XSターボ 4WD・CVT・4人乗り',
      code: '4AA-MK54S', length: 3395, width: 1475, height: 1785,
      wheelbase: 2460, turningRadius: 4.6, seats: 4, weight: 960,
      drive: '4WD', powertrain: 'R06A 0.658L ターボ＋WA05Aモーター・マイルドハイブリッド・CVT',
      slidingDoors: true, fuelEconomy: wltc(19.8),
      source: suzukiSpacia, sourceColumn: 'HYBRID XSターボ / 4WD / ZTXP', doorSource: spaciaDoor,
    },
    {
      id: 'suzuki-202311-spacia-custom-xs-na-ff',
      grade: '2023年11月 スペーシア カスタム HYBRID XS 2WD・CVT・4人乗り',
      code: '5AA-MK94S', length: 3395, width: 1475, height: 1785,
      wheelbase: 2460, turningRadius: 4.4, seats: 4, weight: 910,
      drive: 'FF', powertrain: 'R06D 0.657L 自然吸気＋WA04Cモーター・マイルドハイブリッド・CVT',
      slidingDoors: true, fuelEconomy: wltc(23.9),
      source: suzukiSpacia, sourceColumn: 'HYBRID XS / 2WD / ZSXB', doorSource: spaciaDoor,
    },
    {
      id: 'suzuki-202311-spacia-custom-xs-na-4wd',
      grade: '2023年11月 スペーシア カスタム HYBRID XS 4WD・CVT・4人乗り',
      code: '5AA-MK94S', length: 3395, width: 1475, height: 1785,
      wheelbase: 2460, turningRadius: 4.4, seats: 4, weight: 960,
      drive: '4WD', powertrain: 'R06D 0.657L 自然吸気＋WA04Cモーター・マイルドハイブリッド・CVT',
      slidingDoors: true, fuelEconomy: wltc(22.4),
      source: suzukiSpacia, sourceColumn: 'HYBRID XS / 4WD / ZSXP', doorSource: spaciaDoor,
    },
  ],
  'move:1': [
    {
      id: 'daihatsu-202506-move-rs-turbo-ff',
      grade: '2025年6月 RS 0.658Lターボ・D-CVT・2WD・4人乗り',
      code: '5BA-LA850S', length: 3395, width: 1475, height: 1655,
      wheelbase: 2460, turningRadius: 4.7, seats: 4, weight: 890,
      drive: 'FF', powertrain: 'KF 0.658L ガソリンターボ・D-CVT',
      slidingDoors: true, fuelEconomy: wltc(21.5),
      source: 'https://u-catch.daihatsu.co.jp/catalog/MOVE/GRADE__10158396/',
      doorSource: moveDoor,
    },
    {
      id: 'daihatsu-202506-move-rs-turbo-4wd',
      grade: '2025年6月 RS 0.658Lターボ・D-CVT・4WD・4人乗り',
      code: '5BA-LA860S', length: 3395, width: 1475, height: 1670,
      wheelbase: 2460, turningRadius: 4.7, seats: 4, weight: 940,
      drive: '4WD', powertrain: 'KF 0.658L ガソリンターボ・D-CVT',
      slidingDoors: true, fuelEconomy: wltc(19.9),
      source: 'https://u-catch.daihatsu.co.jp/catalog/MOVE/GRADE__10158400/',
      doorSource: moveDoor,
    },
  ],
  'tanto:3': [
    {
      id: 'daihatsu-202210-tanto-custom-rs-turbo-ff',
      grade: '2022年10月 カスタムRS 0.658Lターボ・FF・4人乗り',
      code: '5BA-LA650S', length: 3395, width: 1475, height: 1755,
      wheelbase: 2460, turningRadius: 4.7, seats: 4, weight: 930,
      drive: 'FF', powertrain: 'KF 0.658L ガソリンターボ・CVT',
      slidingDoors: true, fuelEconomy: wltc(21.2),
      source: 'https://u-catch.daihatsu.co.jp/catalog/TANTO/GRADE__10145560/',
      doorSource: tantoDoor,
    },
    {
      id: 'daihatsu-202210-tanto-custom-rs-turbo-4wd',
      grade: '2022年10月 カスタムRS 0.658Lターボ・4WD・4人乗り',
      code: '5BA-LA660S', length: 3395, width: 1475, height: 1775,
      wheelbase: 2460, turningRadius: 4.7, seats: 4, weight: 980,
      drive: '4WD', powertrain: 'KF 0.658L ガソリンターボ・CVT',
      slidingDoors: true, fuelEconomy: wltc(19.6),
      source: 'https://u-catch.daihatsu.co.jp/catalog/TANTO/GRADE__10145580/',
      doorSource: tantoDoor,
    },
    {
      id: 'daihatsu-202210-tanto-funcross-turbo-ff',
      grade: '2022年10月 ファンクロスターボ 0.658L・FF・4人乗り',
      code: '5BA-LA650S', length: 3395, width: 1475, height: 1785,
      wheelbase: 2460, turningRadius: 4.7, seats: 4, weight: 940,
      drive: 'FF', powertrain: 'KF 0.658L ガソリンターボ・CVT',
      slidingDoors: true, fuelEconomy: wltc(20.6),
      source: 'https://u-catch.daihatsu.co.jp/catalog/TANTO/GRADE__10145565/',
      doorSource: tantoDoor,
    },
    {
      id: 'daihatsu-202210-tanto-funcross-na-4wd',
      grade: '2022年10月 ファンクロス 0.658L自然吸気・4WD・4人乗り',
      code: '5BA-LA660S', length: 3395, width: 1475, height: 1805,
      wheelbase: 2460, turningRadius: 4.4, seats: 4, weight: 970,
      drive: '4WD', powertrain: 'KF 0.658L ガソリン自然吸気・CVT',
      slidingDoors: true, fuelEconomy: wltc(21.4),
      source: 'https://u-catch.daihatsu.co.jp/catalog/TANTO/GRADE__10145588/',
      doorSource: tantoDoor,
    },
  ],
}
