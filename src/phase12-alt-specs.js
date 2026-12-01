// Manufacturer grade columns, not model averages. The 2016 STEP WGN update
// added Honda SENSING grades; the B grade remained distinct. Standard seven
// seats are used throughout; optional second-row bench/eight seats are not
// silently substituted. Bracketed alternate weights/fuel values are omitted.
const stepSource = 'https://www.honda.co.jp/auto-archive/stepwgn/normal/2017/common/pdf/stepwgn_spec_list.pdf#page=1'
const stepRelease = 'https://global.honda/jp/news/2016/4160512-stepwgn.html'
const crvSource = 'https://www.honda.co.jp/auto-archive/cr-v/2022/common/pdf/crv_spec_list.pdf#page=1'
const crvRelease = 'https://global.honda/jp/news/2020/4200618-cr-v.html'
const step2022Source = 'https://www.honda.co.jp/factbook/auto/STEPWGN/220526/4220526-stepwgn.pdf#page=35'
const step2022Release = 'https://global.honda/jp/news/2022/4220526-stepwgn.html'
const spaciaCustom2013 = 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/palette/84.pdf'
const spacia2017 = 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/palette/86.pdf'
const spaciaCustom2017 = 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/palette/87.pdf'
const hustler2014Source = 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/hustler/90.pdf'
const hustler2014Release = 'https://www.suzuki.co.jp/release/a/2013/1224/index.html'
const solio2011Source = 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/wagonrsolio/171.pdf'
const solio2012BanditSource = 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/wagonrsolio/172.pdf'
const solio2015Source = 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/wagonrsolio/173.pdf'
const solio2015BanditSource = 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/wagonrsolio/174.pdf'
const nbox2017Archive = 'https://www.honda.co.jp/auto-archive/nbox/2017/common/pdf/nbox_spec_list.pdf#page=1'
const freed2016Factbook = 'https://www.honda.co.jp/factbook/auto/FREED/201609/P32.pdf#page=1'
const sierra2018Source = 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/jimnysmall/195.pdf'
const smile2021Source = 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/wagonr/77.pdf'
const nbox2017Factbook = 'https://www.honda.co.jp/factbook/auto/nbox/201708/P26.pdf#page=1'
const spacia2023Source = 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/palette/215.pdf'
const vezel2018Source = 'https://www.honda.co.jp/auto-archive/vezel/2018/common/pdf/vezel_spec_list.pdf#page=1'
const crv2006Source = 'https://www.honda.co.jp/factbook/auto/CR-V/200610/18.html'

const stepGrades = [
  // catalog column, grade, drive, type, length, height, weight, JC08, radius
  ['SPADA・Cool Spirit Honda SENSING', 'FF', 'DBA-RP3', 4735, 1840, 1700, 15.4, 5.7],
  ['SPADA・Cool Spirit Honda SENSING', '4WD', 'DBA-RP4', 4735, 1855, 1770, 15.0, 5.7],
  ['SPADA Honda SENSING', 'FF', 'DBA-RP3', 4735, 1840, 1690, 16.0, 5.4],
  ['SPADA Honda SENSING', '4WD', 'DBA-RP4', 4735, 1855, 1770, 15.0, 5.4],
  ['G・EX Honda SENSING', 'FF', 'DBA-RP1', 4690, 1840, 1680, 16.2, 5.4],
  ['G・EX Honda SENSING', '4WD', 'DBA-RP2', 4690, 1855, 1760, 14.5, 5.4],
  ['G Honda SENSING', 'FF', 'DBA-RP1', 4690, 1840, 1670, 16.2, 5.4],
  ['G Honda SENSING', '4WD', 'DBA-RP2', 4690, 1855, 1760, 14.5, 5.4],
  ['B（SENSING非標準）', 'FF', 'DBA-RP1', 4690, 1840, 1630, 17.0, 5.4],
  ['B（SENSING非標準）', '4WD', 'DBA-RP2', 4690, 1855, 1720, 15.4, 5.4],
]

const step2022Grades = [
  // The May 2022 launch has separate body/drive/powertrain choices; optional
  // eight-seat bench and welfare conversions are not included in these rows.
  // Height/turning radius are omitted here: OCR collapses adjacent columns.
  ['e:HEV SPADA', 'FF', '6AA-RP8', 4830, 19.6, 'e:HEV'],
  ['e:HEV SPADA PREMIUM LINE', 'FF', '6AA-RP8', 4830, 19.5, 'e:HEV'],
  ['AIR', 'FF', '5BA-RP6', 4800, 13.9, 'gas'],
  ['AIR', '4WD', '5BA-RP7', 4800, 13.3, 'gas'],
  ['SPADA', 'FF', '5BA-RP6', 4830, 13.7, 'gas'],
  ['SPADA', '4WD', '5BA-RP7', 4830, 13.1, 'gas'],
  ['SPADA PREMIUM LINE', 'FF', '5BA-RP6', 4830, 13.2, 'gas'],
  ['SPADA PREMIUM LINE', '4WD', '5BA-RP7', 4830, 13.1, 'gas'],
]

const spacia2013CustomGrades = [
  // GS, XS and turbo TS have distinct equipment/turning circles. XS with
  // radar brake support is a separate safety choice and 10 kg heavier.
  ['カスタム GS', 'FF', 'ZSGE', 1735, 860, 27.8, 4.4, false],
  ['カスタム GS', '4WD', 'ZSGQ', 1740, 910, 26.8, 4.4, false],
  ['カスタム XS', 'FF', 'ZSXE', 1735, 870, 27.8, 4.4, false],
  ['カスタム XS レーダーブレーキサポート装着車', 'FF', 'ZSXE-R', 1735, 880, 27.8, 4.4, false],
  ['カスタム XS', '4WD', 'ZSXQ', 1740, 920, 26.8, 4.4, false],
  ['カスタム XS レーダーブレーキサポート装着車', '4WD', 'ZSXQ-R', 1740, 930, 26.8, 4.4, false],
  ['カスタム TSターボ', 'FF', 'ZSTE', 1735, 900, 26.0, 4.6, true],
  ['カスタム TSターボ', '4WD', 'ZSTQ', 1740, 950, 25.0, 4.6, true],
]

const spacia2017Grades = [
  ['HYBRID X', '2WD', 'ZBXB-J', 870, 28.2],
  ['HYBRID X', '4WD', 'ZBXP-J', 920, 26.4],
  ['HYBRID G', '4WD', 'ZBGP-J', 900, 26.4],
]

const spacia2017CustomGrades = [
  ['カスタム HYBRID XSターボ', '2WD', 'ZTXB-J', 900, 25.6, 4.6, true],
  ['カスタム HYBRID XSターボ', '4WD', 'ZTXP-J', 950, 24.0, 4.6, true],
  ['カスタム HYBRID XS', '2WD', 'ZSXB-J', 890, 28.2, 4.6, false],
  ['カスタム HYBRID XS', '4WD', 'ZSXP-J', 940, 26.4, 4.6, false],
  ['カスタム HYBRID GS', '2WD', 'ZSGB-J', 880, 28.2, 4.4, false],
  ['カスタム HYBRID GS', '4WD', 'ZSGP-J', 930, 26.4, 4.4, false],
]

const hustler2014Grades = [
  // A/G have 5MT and CVT choices; turbo grades are CVT-only. The baseline
  // G FF/CVT was already registered in phase 9 and is skipped below.
  ['A', 'FF', '5MT', 'HBAF', 750, 23.4, false],
  ['A', 'FF', 'CVT', 'HBAE', 770, 26.0, false],
  ['A', '4WD', '5MT', 'HBAJ', 800, 23.2, false],
  ['A', '4WD', 'CVT', 'HBAQ', 820, 25.2, false],
  ['G', 'FF', '5MT', 'HBGF-W', 770, 24.4, false],
  ['G', 'FF', 'CVT', 'HBGE-W', 790, 29.2, false],
  ['G', '4WD', '5MT', 'HBGJ', 820, 24.2, false],
  ['G', '4WD', 'CVT', 'HBGQ', 840, 28.0, false],
  ['Gターボ', 'FF', 'CVT', 'HTGE-W', 810, 26.8, true],
  ['Gターボ', '4WD', 'CVT', 'HTGQ', 860, 25.0, true],
  ['X', 'FF', 'CVT', 'HBXE-W', 800, 29.2, false],
  ['X', '4WD', 'CVT', 'HBXQ', 850, 28.0, false],
  ['Xターボ', 'FF', 'CVT', 'HTXE-W', 820, 26.8, true],
  ['Xターボ', '4WD', 'CVT', 'HTXQ', 870, 25.0, true],
]

const solio2011Grades = [
  // G FF was already registered from this sheet. The remaining X/S
  // columns distinguish equipment and FF/4WD; bracketed lamp options omitted.
  ['X', 'FF', 'FBXE-A', 1030, 20.0],
  ['X', '4WD', 'FBXQ-A', 1080, 18.8],
  ['S', 'FF', 'FBSE-A', 1040, 20.0],
  ['S', '4WD', 'FBSQ-A', 1090, 18.0],
]
const solio2012BanditGrades = [
  ['BANDIT', 'FF', 'FSSE-A2', 1040, 20.6],
  ['BANDIT', '4WD', 'FSSQ-A2', 1090, 18.0],
  ['BANDIT アイドリングストップ', 'FF', 'FSSE-CA2', 1050, 21.8],
]
const solio2015Grades = [
  // Other launch columns are already represented in phase 9/11. Base grades
  // only: camera and navigation packages require their own weight audit.
  ['HYBRID MZ', 'FF', 'FBZB', 'DAA-MA36S', 950, 27.8, true],
  ['HYBRID MX', '4WD', 'FBXP', 'DAA-MA36S', 990, 23.8, true],
  ['G', 'FF', 'FBGE', 'DBA-MA26S', 930, 24.8, false],
]
const solio2015BanditGrades = [
  ['BANDIT HYBRID MV', 'FF', 'FSVB', 950, 27.8],
  ['BANDIT HYBRID MV', '4WD', 'FSVP', 990, 23.8],
]
const nbox2017Grades = [
  // Archived final first-generation table; original C FF already covered.
  // Parenthesized slide-seat weight is excluded (standard without option).
  ['N-BOX C', '4WD', 1000, 23.6, 4.7, false],
  ['N-BOX G', 'FF', 950, 25.6, 4.5, false],
  ['N-BOX G', '4WD', 1000, 23.6, 4.7, false],
  ['N-BOX G・Lパッケージ', 'FF', 950, 25.6, 4.5, false],
  ['N-BOX G・Lパッケージ', '4WD', 1000, 23.6, 4.7, false],
  ['N-BOX G・ターボLパッケージ', 'FF', 960, 23.8, 4.5, true],
  ['N-BOX Custom G', 'FF', 960, 25.6, 4.5, false],
  ['N-BOX Custom G・ターボLパッケージ', 'FF', 980, 22.0, 4.7, true],
]
const nbox2017SecondGrades = [
  // Second-generation launch, all Honda SENSING. G-EX changes the seat
  // configuration; Custom changes the body face. Turbo/4WD change running
  // costs. G-L near-identical grade pairs are left out of this batch.
  ['G Honda SENSING', '4WD', 950, 25.4, false, false],
  ['G・EX Honda SENSING', 'FF', 930, 27.0, false, false],
  ['G・EX Honda SENSING', '4WD', 990, 24.2, false, false],
  ['G・Lターボ Honda SENSING', 'FF', 910, 25.6, true, false],
  ['G・EXターボ Honda SENSING', 'FF', 940, 25.6, true, false],
  ['G・EXターボ Honda SENSING', '4WD', 1000, 23.4, true, false],
  ['G・EX Honda SENSING', 'FF', 930, 27.0, false, true],
  ['G・EX Honda SENSING', '4WD', 1000, 24.2, false, true],
  ['G・Lターボ Honda SENSING', '4WD', 990, 23.0, true, true],
  ['G・EXターボ Honda SENSING', 'FF', 960, 25.0, true, true],
  ['G・EXターボ Honda SENSING', '4WD', 1020, 23.0, true, true],
]
const spacia2023CustomGrades = [
  // Custom XS and XS turbo already exist in the phase 11 official rows.
  ['HYBRID GS', 'FF', 'ZSGB', 890, 23.9],
  ['HYBRID GS', '4WD', 'ZSGP', 940, 22.4],
]
const vezel2018Grades = [
  // 2018 facelift, not the 2013 launch. Bracketed optional 17-inch wheel
  // fuel values are excluded; Brilliant special edition and base G omitted.
  ['HYBRID', 'FF', 1270, 27.0, 'DAA-RU3', false],
  ['HYBRID', '4WD', 1350, 23.2, 'DAA-RU4', false],
  ['HYBRID X Honda SENSING', 'FF', 1280, 26.0, 'DAA-RU3', false],
  ['HYBRID X Honda SENSING', '4WD', 1370, 23.2, 'DAA-RU4', false],
  ['HYBRID Z Honda SENSING', 'FF', 1320, 23.4, 'DAA-RU3', false],
  ['HYBRID Z Honda SENSING', '4WD', 1390, 21.6, 'DAA-RU4', false],
  ['HYBRID RS Honda SENSING', 'FF', 1310, 25.6, 'DAA-RU3', false],
  ['X Honda SENSING', 'FF', 1190, 20.6, 'DBA-RU1', true],
  ['X Honda SENSING', '4WD', 1270, 19.0, 'DBA-RU2', true],
  ['RS Honda SENSING', 'FF', 1210, 19.8, 'DBA-RU1', true],
]
const crv2006Grades = [
  // The five official grade columns are ZXi, ZX, X, ZLi and ZL. ZXi/ZL
  // already exist; no optional sunroof or power-seat bracket weights used.
  ['ZX', '4WD', 'DBA-RE4', 1550, 11.6],
  ['X', '4WD', 'DBA-RE4', 1530, 11.6],
  ['ZLi', 'FF', 'DBA-RE3', 1500, 12.2],
]
const freed2016AwdGrades = [
  // The official release table confirms six seats and model codes; the
  // environment row gives JC08 by gasoline/hybrid drivetrain. Ambiguous
  // equipment-dependent weights stay unknown.
  ['B', 'DBA-GB6', 17.6, false],
  ['G Honda SENSING', 'DBA-GB6', 17.6, false],
]
const sierra2018Grades = [
  // The JC 5MT column was already registered; JL/JC are distinct trims,
  // and 4AT is a different drivetrain/fuel use, not an option duplicate.
  ['JC', '4AT', 'GJCR-J', 1090, 13.6],
  ['JL', '5MT', 'GJLU', 1070, 15.0],
  ['JL', '4AT', 'GJLR', 1090, 13.6],
]
const smile2021HybridS = [
  ['FF', 'SBSB', 860, 25.1],
  ['4WD', 'SBSP', 910, 23.6],
]

export const phase12AltSpecs = {
  'cr-v:2': crv2006Grades.map(([trim, drive, code, weight, economy], column) => ({
    id: `honda-200610-crv-${column + 1}`,
    grade: `2006年10月 ${trim} 2.4Lガソリン・${drive}・5AT・5人乗り（メーカーオプションなし）`,
    code, length: 4520, width: 1820, height: 1690, wheelbase: 2620,
    turningRadius: 5.5, seats: 5, weight, drive,
    powertrain: 'K24A 2.354L ガソリン・5AT',
    fuelEconomy: { cycle: '10・15', kmPerL: economy }, source: crv2006Source,
    sourceColumn: `${trim} / ${drive} / ${code} / standard equipment`,
  })),
  'vezel:0': vezel2018Grades.map(([trim, drive, weight, economy, code, gas], column) => ({
    id: `honda-201802-vezel-${column + 1}`,
    grade: `2018年2月 ${trim} ${drive}・${gas ? 'CVT' : '7速DCT'}・5人乗り`,
    code, length: trim.startsWith('HYBRID RS') ? 4305 : 4295,
    width: trim.startsWith('HYBRID RS') ? 1790 : 1770, height: 1605,
    wheelbase: 2610, turningRadius: gas ? 5.5 : 5.3,
    seats: 5, weight, drive,
    powertrain: gas ? 'L15B 1.496L ガソリン・CVT' :
      'LEB 1.496L ガソリン＋H1モーター・i-DCD・7速DCT',
    fuelEconomy: { cycle: 'JC08', kmPerL: economy }, source: vezel2018Source,
    sourceColumn: `${trim} / ${drive} / ${code} / 5 / standard wheels`,
  })),
  'spacia:2': spacia2023CustomGrades.map(([trim, drive, machine, weight, economy], column) => ({
    id: `suzuki-202311-spacia-custom-${column + 1}`,
    grade: `2023年11月 スペーシア カスタム ${trim} ${drive}・CVT・4人乗り（機種記号${machine}）`,
    code: '5AA-MK94S', length: 3395, width: 1475, height: 1785, wheelbase: 2460,
    turningRadius: 4.4, seats: 4, weight, drive,
    slidingDoors: true, doorSource: spacia2023Source,
    powertrain: 'R06D 0.657L ガソリン＋モーター・マイルドハイブリッド・CVT',
    fuelEconomy: { cycle: 'WLTC', kmPerL: economy }, source: spacia2023Source,
    sourceColumn: `${trim} / ${drive === 'FF' ? '2WD' : drive} / ${machine}`,
  })),
  'n-box:1': nbox2017SecondGrades.map(([trim, drive, weight, economy, turbo, custom], column) => ({
    id: `honda-201708-nbox-second-${column + 1}`,
    grade: `2017年8月 N-BOX${custom ? ' Custom' : ''} ${trim} ${drive}・CVT・4人乗り`,
    code: drive === 'FF' ? 'DBA-JF3' : 'DBA-JF4', length: 3395, width: 1475,
    height: drive === 'FF' ? 1790 : 1815, wheelbase: 2520,
    seats: 4, weight, drive,
    powertrain: `S07B 0.658L ガソリン${turbo ? 'ターボ・7スピードモード付' : '・'}CVT`,
    fuelEconomy: { cycle: 'JC08', kmPerL: economy }, source: nbox2017Factbook,
    sourceColumn: `${custom ? 'N-BOX Custom ' : ''}${trim} / ${drive} / ${drive === 'FF' ? 'DBA-JF3' : 'DBA-JF4'} / 4`,
  })),
  'wagon-r-smile:0': smile2021HybridS.map(([drive, machine, weight, economy], column) => ({
    id: `suzuki-202108-smile-hybrid-s-${column + 1}`,
    grade: `2021年8月 HYBRID S ${drive}・CVT・4人乗り（機種記号${machine}）`,
    code: '5AA-MX91S', length: 3395, width: 1475, height: 1695,
    wheelbase: 2460, turningRadius: 4.4, seats: 4, weight, drive,
    slidingDoors: true, doorSource: smile2021Source,
    powertrain: 'R06D 0.657L ガソリン＋WA04Cモーター・マイルドハイブリッド・CVT',
    fuelEconomy: { cycle: 'WLTC', kmPerL: economy }, source: smile2021Source,
    sourceColumn: `HYBRID S / ${drive === 'FF' ? '2WD' : drive} / ${machine}`,
  })),
  'jimny:0': sierra2018Grades.map(([trim, gearbox, machine, weight, economy], column) => ({
    id: `suzuki-201807-sierra-${column + 1}`,
    grade: `2018年7月 ジムニーシエラ ${trim} ${gearbox} パートタイム4WD・4人乗り（機種記号${machine}）`,
    code: '3BA-JB74W', length: 3550, width: 1645, height: 1730,
    wheelbase: 2250, turningRadius: 4.9, seats: 4, weight,
    drive: '4WD', powertrain: `K15B 1.460L ガソリン・${gearbox}`,
    fuelEconomy: { cycle: 'WLTC', kmPerL: economy }, source: sierra2018Source,
    sourceColumn: `${trim} / 4WD / ${gearbox} / ${machine}`,
  })),
  'freed:1': freed2016AwdGrades.map(([trim, code, economy, hybrid], column) => ({
    id: `honda-201609-freed-awd-${column + 1}`,
    grade: `2016年9月 ${trim} 1.5L ${hybrid ? 'i-DCD・7速DCT' : 'ガソリン・CVT'}・4WD・6人乗り`,
    code, length: 4265, width: 1695, height: 1735, wheelbase: 2740,
    seats: 6, drive: '4WD',
    powertrain: hybrid ? 'LEB 1.496L ガソリン＋H1モーター・7速DCT' : 'L15B 1.496L ガソリン・CVT',
    fuelEconomy: { cycle: 'JC08', kmPerL: economy }, source: freed2016Factbook,
    sourceColumn: `${trim} / 4WD / ${code} / 6`,
  })),
  'n-box:0': nbox2017Grades.map(([trim, drive, weight, economy, radius, turbo], column) => ({
    id: `honda-201708-nbox-end-${column + 1}`,
    grade: `2017年8月 ${trim} ${drive}・CVT・4人乗り（終了時点・スライドリアシート非装着）`,
    code: drive === 'FF' ? 'DBA-JF1' : 'DBA-JF2', length: 3395, width: 1475,
    height: drive === 'FF' ? 1780 : 1800, wheelbase: 2520,
    turningRadius: radius, seats: 4, weight, drive,
    powertrain: `S07A 0.658L ガソリン${turbo ? 'ターボ・7スピードモード付' : '・'}CVT`,
    fuelEconomy: { cycle: 'JC08', kmPerL: economy }, source: nbox2017Archive,
    sourceColumn: `${trim} / ${drive} / ${drive === 'FF' ? 'DBA-JF1' : 'DBA-JF2'} / 4 / standard seat`,
  })),
  'solio:1': [
    ...solio2011Grades.map(([trim, drive, machine, weight, economy], column) => ({
      id: `suzuki-201101-solio-grade-${column + 1}`,
      grade: `2011年1月 ${trim} ${drive}・CVT・5人乗り（機種記号${machine}）`,
      code: 'DBA-MA15S', length: 3710, width: 1620, height: 1765, wheelbase: 2450,
      turningRadius: 5.0, seats: 5, weight, drive, powertrain: 'K12B 1.242L ガソリン・CVT',
      fuelEconomy: { cycle: 'JC08', kmPerL: economy }, source: solio2011Source,
      sourceColumn: `${trim} / ${drive} / ${machine}`,
    })),
    ...solio2012BanditGrades.map(([trim, drive, machine, weight, economy], column) => ({
      id: `suzuki-201206-solio-bandit-${column + 1}`,
      grade: `2012年6月 ${trim} ${drive}・CVT・5人乗り（機種記号${machine}）`,
      code: 'DBA-MA15S', length: 3710, width: 1620, height: 1765, wheelbase: 2450,
      turningRadius: 5.0, seats: 5, weight, drive, powertrain: 'K12B 1.242L ガソリン・CVT',
      fuelEconomy: { cycle: 'JC08', kmPerL: economy }, source: solio2012BanditSource,
      sourceColumn: `${trim} / ${drive} / ${machine}`,
    })),
  ],
  'solio:2': [
    ...solio2015Grades.map(([trim, drive, machine, code, weight, economy, hybrid], column) => ({
      id: `suzuki-201508-solio-grade-${column + 1}`,
      grade: `2015年8月 ${trim} ${drive}・CVT・5人乗り（機種記号${machine}）`,
      code, length: 3710, width: 1625, height: 1745, wheelbase: 2480,
      turningRadius: 4.8, seats: 5, weight, drive,
      powertrain: `K12C 1.242L ガソリン${hybrid ? '＋WA05Aモーター・マイルドハイブリッド' : ''}・CVT`,
      fuelEconomy: { cycle: 'JC08', kmPerL: economy }, source: solio2015Source,
      sourceColumn: `${trim} / ${drive} / ${machine}`,
    })),
    ...solio2015BanditGrades.map(([trim, drive, machine, weight, economy], column) => ({
      id: `suzuki-201508-solio-bandit-${column + 1}`,
      grade: `2015年8月 ${trim} ${drive}・CVT・5人乗り（機種記号${machine}）`,
      code: 'DAA-MA36S', length: 3710, width: 1625, height: 1745, wheelbase: 2480,
      turningRadius: 4.8, seats: 5, weight, drive,
      powertrain: 'K12C 1.242L ガソリン＋WA05Aモーター・マイルドハイブリッド・CVT',
      fuelEconomy: { cycle: 'JC08', kmPerL: economy }, source: solio2015BanditSource,
      sourceColumn: `${trim} / ${drive} / ${machine}`,
    })),
  ],
  'stepwgn:4': stepGrades.map(([trim, drive, code, length, height, weight, economy, radius], column) => ({
    id: `honda-201605-stepwgn-${column + 1}`,
    grade: `2016年5月 ${trim} 1.5Lターボ・${drive}・CVT・標準7人乗り`,
    code, length, width: 1695, height, wheelbase: 2890, turningRadius: radius,
    seats: 7, weight, drive, powertrain: 'L15B 1.496L 直噴ガソリンターボ・CVT',
    fuelEconomy: { cycle: 'JC08', kmPerL: economy }, source: stepSource,
    sourceColumn: `${trim} / ${drive} / ${code} / 7`, releaseSource: stepRelease,
  })),
  // The archive groups Masterpiece and BLACK EDITION for specifications.
  // These four BLACK EDITION columns change the cabin/drive choice; the
  // source's ambiguous option-dependent weight sequence is left unknown.
  'cr-v:4': [
    { id: 'honda-202212-crv-black-ehev-ff-five', grade: '2022年12月 e:HEV EX・BLACK EDITION FF・5人乗り',
      code: '6AA-RT5', drive: 'FF', seats: 5, height: 1680, fuelEconomy: { cycle: 'WLTC', kmPerL: 21.2 },
      powertrain: 'LFB 1.993L ガソリン＋H4駆動モーター・e:HEV・電気式無段変速機',
      sourceColumn: 'e:HEV EX・BLACK EDITION / FF / 6AA-RT5 / 5' },
    { id: 'honda-202212-crv-black-ehev-4wd-five', grade: '2022年12月 e:HEV EX・BLACK EDITION 4WD・5人乗り',
      code: '6AA-RT6', drive: '4WD', seats: 5, height: 1690, fuelEconomy: { cycle: 'WLTC', kmPerL: 20.2 },
      powertrain: 'LFB 1.993L ガソリン＋H4駆動モーター・e:HEV・電気式無段変速機',
      sourceColumn: 'e:HEV EX・BLACK EDITION / 4WD / 6AA-RT6 / 5' },
    { id: 'honda-202212-crv-black-gas-ff-seven', grade: '2022年12月 EX・BLACK EDITION 1.5Lガソリンターボ FF・7人乗り',
      code: '6BA-RW1', drive: 'FF', seats: 7, height: 1680, fuelEconomy: { cycle: 'WLTC', kmPerL: 14.2 },
      powertrain: 'L15B 1.496L ガソリンターボ・CVT',
      sourceColumn: 'EX・BLACK EDITION / FF / 6BA-RW1 / 7' },
    { id: 'honda-202212-crv-black-gas-4wd-seven', grade: '2022年12月 EX・BLACK EDITION 1.5Lガソリンターボ 4WD・7人乗り',
      code: '6BA-RW2', drive: '4WD', seats: 7, height: 1690, fuelEconomy: { cycle: 'WLTC', kmPerL: 13.6 },
      powertrain: 'L15B 1.496L ガソリンターボ・CVT',
      sourceColumn: 'EX・BLACK EDITION / 4WD / 6BA-RW2 / 7' },
  ].map(spec => ({ length: 4605, width: 1855, wheelbase: 2660, turningRadius: 5.5,
    source: crvSource, releaseSource: crvRelease, ...spec })),
  'stepwgn:5': step2022Grades.map(([trim, drive, code, length, economy, kind], column) => ({
    id: `honda-202205-stepwgn-${column + 1}`,
    grade: `2022年5月 ${trim} ${kind === 'gas' ? '1.5Lガソリンターボ' : '2.0L e:HEV'}・${drive}・標準7人乗り`,
    code, length, width: 1750, wheelbase: 2890,
    seats: 7, drive,
    powertrain: kind === 'gas' ? 'L15C 1.496L ガソリンターボ・CVT' : 'LFA 1.993L ガソリン＋H4駆動モーター・e:HEV・電気式無段変速機',
    fuelEconomy: { cycle: 'WLTC', kmPerL: economy },
    source: step2022Source, releaseSource: step2022Release,
    sourceColumn: `${trim} / ${drive} / ${code} / 7`,
  })),
  'spacia:0': spacia2013CustomGrades.map(([trim, drive, machine, height, weight, economy, radius, turbo], column) => ({
    id: `suzuki-201306-spacia-custom-${column + 1}`,
    grade: `2013年6月 スペーシア ${trim} ${drive}・CVT・4人乗り（機種記号${machine}）`,
    code: 'DBA-MK32S', length: 3395, width: 1475, height, wheelbase: 2425,
    turningRadius: radius, seats: 4, weight, drive,
    powertrain: `R06A 0.658L ガソリン${turbo ? 'ターボ' : ''}・CVT`,
    fuelEconomy: { cycle: 'JC08', kmPerL: economy }, source: spaciaCustom2013,
    sourceColumn: `${trim} / ${drive} / ${machine}`,
  })),
  'spacia:1': [
    ...spacia2017Grades.map(([trim, drive, machine, weight, economy], column) => ({
      id: `suzuki-201712-spacia-normal-${column + 1}`,
      grade: `2017年12月 スペーシア ${trim} ${drive}・CVT・4人乗り（機種記号${machine}）`,
      code: 'DAA-MK53S', length: 3395, width: 1475, height: 1785, wheelbase: 2460,
      turningRadius: 4.4, seats: 4, weight, drive,
      powertrain: 'R06A 0.658L ガソリン＋WA05Aモーター・マイルドハイブリッド・CVT',
      fuelEconomy: { cycle: 'JC08', kmPerL: economy }, source: spacia2017,
      sourceColumn: `${trim} / ${drive} / ${machine}`,
    })),
    ...spacia2017CustomGrades.map(([trim, drive, machine, weight, economy, radius, turbo], column) => ({
      id: `suzuki-201712-spacia-custom-${column + 1}`,
      grade: `2017年12月 スペーシア ${trim} ${drive}・CVT・4人乗り（機種記号${machine}）`,
      code: 'DAA-MK53S', length: 3395, width: 1475, height: 1785, wheelbase: 2460,
      turningRadius: radius, seats: 4, weight, drive,
      powertrain: `R06A 0.658L ガソリン${turbo ? 'ターボ' : ''}＋WA05Aモーター・マイルドハイブリッド・CVT`,
      fuelEconomy: { cycle: 'JC08', kmPerL: economy }, source: spaciaCustom2017,
      sourceColumn: `${trim} / ${drive} / ${machine}`,
    })),
  ],
  'hustler:0': hustler2014Grades.flatMap(([trim, drive, gearbox, machine, weight, economy, turbo], column) =>
    column === 5 ? [] : [{
      id: `suzuki-201401-hustler-${column + 1}`,
      grade: `2014年1月 ${trim} ${drive}・${gearbox}・4人乗り（機種記号${machine}）`,
      code: 'DBA-MR31S', length: 3395, width: 1475, height: 1665,
      wheelbase: 2425, turningRadius: 4.6, seats: 4, weight, drive,
      powertrain: `R06A 0.658L ガソリン${turbo ? 'ターボ' : ''}・${gearbox}`,
      fuelEconomy: { cycle: 'JC08', kmPerL: economy },
      source: hustler2014Source, releaseSource: hustler2014Release,
      sourceColumn: `${trim} / ${drive} / ${gearbox} / ${machine}`,
    }]),
}
