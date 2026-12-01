// Original manufacturer columns, not inferred cross-grade values. Each row
// identifies model year, drivetrain, engine/gearbox and source table column.
const solio2005 = 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/wagonrsolio/170.pdf#page=1'
const solio2016 = 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/wagonrsolio/175.pdf#page=1'
const solio2025 = 'https://www.suzuki.co.jp/car/accessory/webbook/solio/data/all_page.pdf#page=26'
const nomade2025 = 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/jimnysmall/214.pdf#page=2'
const nomade2026 = 'https://www.suzuki.co.jp/car/accessory/webbook/jimny_nomade/data/all_page.pdf#page=18'
const sierra2025 = 'https://www.suzuki.co.jp/car/jimny_sierra/asset/pdf/detail/detail.pdf#page=2'
const hustler2026 = 'https://www.suzuki.co.jp/car/accessory/webbook/hustler/data/all_page.pdf#page=23'
const tantoDoor = 'https://u-catch.daihatsu.co.jp/feature_tanto/'

export const phase19Round3SpecsC = {
  // May 2026 safety and exterior revision: the G grade has exactly the same
  // measured configuration as X by drive, so each drivetrain is counted once.
  // The Tough Wild turbo is heavier than X turbo. The NA Tough Wild shares
  // X's mass by drive but uses a different engine from X turbo.
  'hustler:1': [
    ['HYBRID Xターボ', '4AA-MR52S', 'R06A 0.658L ターボ＋WA05A マイルドハイブリッド・CVT', 840, 890, 22.0, 20.4],
    ['HYBRID X', '5AA-MR92S', 'R06D 0.657L 自然吸気＋WA04C マイルドハイブリッド・CVT', 830, 880, 24.3, 22.4],
    ['タフワイルドターボ', '4AA-MR52S', 'R06A 0.658L ターボ＋WA05A マイルドハイブリッド・CVT', 850, 900, 22.0, 20.4],
    ['タフワイルド', '5AA-MR92S', 'R06D 0.657L 自然吸気＋WA04C マイルドハイブリッド・CVT', 840, 890, 24.3, 22.4],
  ].flatMap(([trim, code, powertrain, ffWeight, awdWeight, ffEconomy, awdEconomy]) =>
    [['FF', ffWeight, ffEconomy], ['4WD', awdWeight, awdEconomy]].map(([drive, weight, economy]) => ({
      id: `suzuki-202605-hustler-${trim === 'HYBRID Xターボ' ? 'x-turbo' : trim === 'HYBRID X' ? 'x' : trim === 'タフワイルドターボ' ? 'tough-wild-turbo' : 'tough-wild'}-${drive.toLowerCase()}`,
      grade: `2026年5月 ${trim}・${drive}・CVT・4人乗り（安全装備改良後）`,
      code, length: 3395, width: 1475, height: 1680,
      wheelbase: 2460, turningRadius: 4.6, seats: 4, weight, drive, powertrain,
      fuelEconomy: { cycle: 'WLTC', kmPerL: economy },
      source: hustler2026,
      sourceTableColumn: `${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / CVT / 2026年5月`,
      releaseSource: 'https://www.suzuki.co.jp/release/a/2026/0527/',
    }))),
  // The 2005 manufacturer matrix fixes the MA34S code by drivetrain, the
  // WELL height by grade, and mass/economy by drivetrain. Roof antenna is
  // removed for the measured overall height (source footnote).
  'solio:0': [
    ['1.3WELL', 'FF', 'DBA-MA34S', 'FXXD-5', 1705, 970, 18.0],
    ['1.3WELL', '4WD', 'ABA-MA34S', 'FXXY-Y5', 1705, 1010, 16.4],
  ].map(([trim, drive, code, machine, height, weight, economy]) => ({
    id: `suzuki-200508-solio-${trim.toLowerCase().replaceAll('.', '')}-${drive.toLowerCase()}`,
    grade: `2005年8月 ${trim} M13A 1.328L・${drive}・コラム4AT・5人乗り（ルーフアンテナ取り外し時全高）`,
    code, length: 3545, width: 1620, height, wheelbase: 2360,
    turningRadius: 5.0, seats: 5, weight, drive,
    powertrain: 'M13A 1.328L ガソリン・コラム4速AT',
    fuelEconomy: { cycle: '10・15', kmPerL: economy },
    source: solio2005, sourceTableColumn: `${trim} / ${drive === 'FF' ? '2WD' : drive} / ${code} / 5 / ${machine}`,
    releaseSource: 'https://www.suzuki.co.jp/release/a/a050817.htm',
  })),
  // The parallel hybrid's 5AGS and traction motor differ from the 2015
  // mild-hybrid CVT. The launch archive fixes SX 950 kg versus SZ 990 kg;
  // the Bandit SV has the latter mechanical configuration and is omitted.
  'solio:2': [{
    id: 'suzuki-201611-solio-hybrid-sx-ff-5ags',
    grade: '2016年11月 HYBRID SX パラレル方式・FF・5AGS・5人乗り（ルーフアンテナ折り畳み時全高）',
    code: 'DAA-MA46S', length: 3710, width: 1625, height: 1745,
    wheelbase: 2480, turningRadius: 4.8, seats: 5, weight: 950, drive: 'FF',
    powertrain: 'K12C 1.242L ガソリン＋PB05A パラレルハイブリッド・5AGS',
    fuelEconomy: { cycle: 'JC08', kmPerL: 32.0 },
    slidingDoors: true, doorSource: 'https://www.suzuki.co.jp/release/a/2016/1129/',
    source: solio2016,
    sourceTableColumn: 'HYBRID SX / 2WD / DAA-MA46S / 5 / FBXH',
    releaseSource: 'https://www.suzuki.co.jp/release/a/2016/1129/',
  }],
  // January 2025 facelift replaced K12C with Z12E. The launch release fixes
  // the WLTC test cycle; the current manufacturer matrix and environmental
  // PDF retain MAD7S, matching the manufacturer's dated 2025 grade list.
  // MZ is already represented in the independently verified grade table;
  // Bandit MV shares MZ's physical row. Neither is counted again here.
  'solio:3': [
    ['HYBRID MG', 'FF', 'FBGB-R3', 1000, 22.0],
    ['HYBRID MG', '4WD', 'FBGP-R3', 1040, 20.7],
    ['HYBRID MX', 'FF', 'FBXB-3', 1020, 22.0],
    ['HYBRID MX', '4WD', 'FBXP-3', 1060, 20.7],
  ].map(([trim, drive, machine, weight, economy]) => ({
    id: `suzuki-202501-solio-z12e-${trim.toLowerCase().replace('hybrid ', '')}-${drive.toLowerCase()}`,
    grade: `2025年1月 ${trim}・Z12Eマイルドハイブリッド・${drive}・CVT・5人乗り（機種記号${machine}）`,
    code: '5AA-MAD7S', length: 3810, width: 1645, height: 1745,
    wheelbase: 2480, turningRadius: 4.8, seats: 5, weight, drive,
    powertrain: 'Z12E 1.197L ガソリン＋WA06D マイルドハイブリッド・CVT',
    fuelEconomy: { cycle: 'WLTC', kmPerL: economy },
    slidingDoors: true, doorSource: solio2025,
    source: solio2025,
    sourceTableColumn: `${trim} / ${drive === 'FF' ? '2WD' : drive} / 5AA-MAD7S / 5 / ${machine}`,
    releaseSource: 'https://www.suzuki.co.jp/release/a/2025/0116/',
  })),
  // April 2025 launch, not the 2026 revised catalog with different masses.
  'jimny:1': [{
    id: 'suzuki-202504-jimny-nomade-fc-gfcr-4at',
    grade: '2025年4月 ジムニーノマド FC・パートタイム4WD・4AT・4人乗り（ルーフアンテナ折り畳み時全高）',
    code: '3BA-JC74W', length: 3890, width: 1645, height: 1725,
    wheelbase: 2590, turningRadius: 5.7, seats: 4, weight: 1190,
    drive: '4WD', powertrain: 'K15B 1.460L ガソリン・4AT／副変速機付パートタイム4WD',
    fuelEconomy: { cycle: 'WLTC', kmPerL: 13.6 },
    source: nomade2025, sourceTableColumn: 'FC / 4WD / 3BA-JC74W / 4 / 4AT GFCR April 2025',
    releaseSource: 'https://www.suzuki.co.jp/release/a/2025/0130/',
  }, ...[
    ['5MT', 'GFCU-2', 1200, 14.9],
    ['4AT', 'GFCR-2', 1210, 13.6],
  ].map(([gearbox, machine, weight, economy]) => ({
    id: `suzuki-202607-jimny-nomade-fc-${gearbox.toLowerCase()}`,
    grade: `2026年7月 ジムニーノマド FC・パートタイム4WD・${gearbox}・4人乗り（ルーフアンテナ折り畳み時全高）`,
    code: '3BA-JC74W', length: 3890, width: 1645, height: 1725,
    wheelbase: 2590, turningRadius: 5.7, seats: 4, weight,
    drive: '4WD', powertrain: `K15B 1.460L ガソリン・${gearbox}／副変速機付パートタイム4WD`,
    fuelEconomy: { cycle: 'WLTC', kmPerL: economy },
    source: nomade2026,
    sourceTableColumn: `FC / 4WD / 3BA-JC74W / 4 / ${gearbox} ${machine} July 2026`,
    releaseSource: 'https://www.suzuki.co.jp/release/a/2026/0130/',
  }))],
  // November 2025 safety-equipment revision. Compared with the 2018
  // launch, each JC transmission now weighs 20 kg more. JL has the same
  // mechanical dimensions and mass by transmission and is omitted.
  'jimny:0': [
    ['5MT', 'GJCU-5', 1100, 15.4],
    ['4AT', 'GJCR-5', 1110, 14.2],
  ].map(([gearbox, machine, weight, economy]) => ({
    id: `suzuki-202511-sierra-jc-${gearbox.toLowerCase()}`,
    grade: `2025年11月 JC・K15B 1.460L・パートタイム4WD・${gearbox}・4人乗り（ルーフアンテナ折り畳み時全高）`,
    code: '3BA-JB74W', length: 3550, width: 1645, height: 1730,
    wheelbase: 2250, turningRadius: 4.9, seats: 4, weight,
    drive: '4WD', powertrain: `K15B 1.460L ガソリン・${gearbox}／副変速機付パートタイム4WD`,
    fuelEconomy: { cycle: 'WLTC', kmPerL: economy },
    source: sierra2025,
    sourceTableColumn: `JC / 4WD / 3BA-JB74W / 4 / ${gearbox} ${machine} November 2025`,
    releaseSource: 'https://www.suzuki.co.jp/release/a/2025/1015/',
  })),
  'move:0': [{
    id: 'daihatsu-202109-move-custom-rs-hyper-limited-ff',
    grade: '2021年9月 カスタムRS ハイパーリミテッドSAIII・KFターボ・FF・CVT・4人乗り',
    code: '3BA-LA150S', length: 3395, width: 1475, height: 1630,
    wheelbase: 2455, turningRadius: 4.7, seats: 4, weight: 850,
    drive: 'FF', powertrain: 'KF 0.658L ガソリンICターボ・CVT',
    fuelEconomy: { cycle: 'WLTC', kmPerL: 19.5 },
    source: 'https://u-catch.daihatsu.co.jp/catalog/MOVE/GRADE__10139898/',
    sourceColumn: '2021年9月 / カスタムRS ハイパーリミテッドSAIII / 3BA-LA150S / FF',
  }, {
    id: 'daihatsu-202109-move-l-saiii-na-ff',
    grade: '2021年9月 L SAIII・KF自然吸気・FF・CVT・4人乗り',
    code: '5BA-LA150S', length: 3395, width: 1475, height: 1630,
    wheelbase: 2455, turningRadius: 4.4, seats: 4, weight: 820,
    drive: 'FF', powertrain: 'KF 0.658L ガソリン自然吸気・CVT',
    fuelEconomy: { cycle: 'WLTC', kmPerL: 20.7 },
    source: 'https://u-catch.daihatsu.co.jp/catalog/MOVE/GRADE__10139883/',
    sourceColumn: '2021年9月 / L SAIII / 5BA-LA150S / FF',
  }, {
    id: 'daihatsu-202109-move-x-turbo-saiii-ff',
    grade: '2021年9月 Xターボ SAIII・KFターボ・FF・CVT・4人乗り',
    code: '3BA-LA150S', length: 3395, width: 1475, height: 1630,
    wheelbase: 2455, turningRadius: 4.4, seats: 4, weight: 830,
    drive: 'FF', powertrain: 'KF 0.658L ガソリンICターボ・CVT',
    fuelEconomy: { cycle: 'WLTC', kmPerL: 19.5 },
    source: 'https://u-catch.daihatsu.co.jp/catalog/MOVE/GRADE__10139880/',
    sourceColumn: '2021年9月 / Xターボ SAIII / 3BA-LA150S / FF',
  }],
  // The base 2025 sliding-door Move has a 900kg 4WD specification. Its
  // existing X 4WD record is 910kg, so this is a distinct grade configuration.
  'move:1': [{
    id: 'daihatsu-202506-move-l-4wd',
    grade: '2025年6月 L・KF自然吸気・4WD・CVT・4人乗り',
    code: '5BA-LA860S', length: 3395, width: 1475, height: 1670,
    wheelbase: 2460, turningRadius: 4.4, seats: 4, weight: 900,
    drive: '4WD', powertrain: 'KF 0.658L ガソリン自然吸気・CVT',
    fuelEconomy: { cycle: 'WLTC', kmPerL: 20.6 }, slidingDoors: true,
    source: 'https://u-catch.daihatsu.co.jp/catalog/MOVE/GRADE__10158403/',
    sourceColumn: '2025年6月 / L / 5BA-LA860S / 4WD',
    doorSource: 'https://www.daihatsu.co.jp/lineup/move/',
  }],
  'tanto:3': [
    // September 2021 X turbo gained electronic parking brake and auto-hold
    // as standard equipment, before the 2022 face change.
    {
      id: 'daihatsu-202109-tanto-x-turbo-ff',
      grade: '2021年9月 Xターボ・KFターボ・FF・CVT・4人乗り（電動パーキング標準）',
      code: '5BA-LA650S', length: 3395, width: 1475, height: 1755,
      wheelbase: 2460, turningRadius: 4.4, seats: 4, weight: 920,
      drive: 'FF', powertrain: 'KF 0.658L ガソリンICターボ・CVT',
      fuelEconomy: { cycle: 'WLTC', kmPerL: 20.0 }, slidingDoors: true,
      doorSource: tantoDoor,
      source: 'https://u-catch.daihatsu.co.jp/catalog/TANTO/GRADE__10140066/',
      sourceColumn: '2021年9月 / Xターボ / 5BA-LA650S / FF',
      releaseSource: 'https://u-catch.daihatsu.co.jp/history/tanto/tanto/',
    },
    {
      id: 'daihatsu-202109-tanto-x-turbo-4wd',
      grade: '2021年9月 Xターボ・KFターボ・4WD・CVT・4人乗り（電動パーキング標準）',
      code: '5BA-LA660S', length: 3395, width: 1475, height: 1775,
      wheelbase: 2460, turningRadius: 4.4, seats: 4, weight: 970,
      drive: '4WD', powertrain: 'KF 0.658L ガソリンICターボ・CVT',
      fuelEconomy: { cycle: 'WLTC', kmPerL: 18.8 }, slidingDoors: true,
      doorSource: tantoDoor,
      source: 'https://u-catch.daihatsu.co.jp/catalog/TANTO/GRADE__10140078/',
      sourceColumn: '2021年9月 / Xターボ / 5BA-LA660S / 4WD',
      releaseSource: 'https://u-catch.daihatsu.co.jp/history/tanto/tanto/',
    },
    {
      id: 'daihatsu-202210-tanto-funcross-na-ff',
      grade: '2022年10月 ファンクロス・KF自然吸気・FF・CVT・4人乗り',
      code: '5BA-LA650S', length: 3395, width: 1475, height: 1785,
      wheelbase: 2460, turningRadius: 4.4, seats: 4, weight: 920,
      drive: 'FF', powertrain: 'KF 0.658L ガソリン自然吸気・CVT',
      fuelEconomy: { cycle: 'WLTC', kmPerL: 21.9 }, slidingDoors: true,
      doorSource: tantoDoor,
      source: 'https://u-catch.daihatsu.co.jp/catalog/TANTO/GRADE__10145566/',
      sourceColumn: '2022年10月 / ファンクロス / 5BA-LA650S / FF',
    },
    {
      id: 'daihatsu-202210-tanto-funcross-turbo-4wd',
      grade: '2022年10月 ファンクロスターボ・KFターボ・4WD・CVT・4人乗り',
      code: '5BA-LA660S', length: 3395, width: 1475, height: 1805,
      wheelbase: 2460, turningRadius: 4.7, seats: 4, weight: 990,
      drive: '4WD', powertrain: 'KF 0.658L ガソリンICターボ・CVT',
      fuelEconomy: { cycle: 'WLTC', kmPerL: 19.6 }, slidingDoors: true,
      doorSource: tantoDoor,
      source: 'https://u-catch.daihatsu.co.jp/catalog/TANTO/GRADE__10145587/',
      sourceColumn: '2022年10月 / ファンクロスターボ / 5BA-LA660S / 4WD',
    },
  ],
}
