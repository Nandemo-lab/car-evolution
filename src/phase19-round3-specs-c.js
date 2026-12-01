// Original manufacturer columns, not inferred cross-grade values. Each row
// identifies model year, drivetrain, engine/gearbox and source table column.
const solio2005 = 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/wagonrsolio/170.pdf#page=1'
const nomade2025 = 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/jimnysmall/214.pdf#page=2'
const nomade2026 = 'https://www.suzuki.co.jp/car/accessory/webbook/jimny_nomade/data/all_page.pdf#page=18'
const sierra2025 = 'https://www.suzuki.co.jp/car/jimny_sierra/asset/pdf/detail/detail.pdf#page=2'
const tantoDoor = 'https://u-catch.daihatsu.co.jp/feature_tanto/'

export const phase19Round3SpecsC = {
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
