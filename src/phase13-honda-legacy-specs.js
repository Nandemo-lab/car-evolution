// Grade-fixed historical Honda tables. Options that change weight or fuel
// economy are excluded. The 2005 SPADA archive explicitly describes its
// April 2005 catalog state; the model first appeared in June 2003.
const rf2001 = 'https://www.honda.co.jp/factbook/auto/STEPWGN/200104/16.html'
const rfSpada2005 = 'https://www.honda.co.jp/auto-archive/stepwgn/spada/2005/shogen.html'
const rg2005 = 'https://www.honda.co.jp/factbook/auto/STEPWGN/200505/4050526-stepwgn.pdf#page=20'
const rk2012 = 'https://www.honda.co.jp/auto-archive/stepwgn/normal/2012/webcatalog/spec/pdf/stepwgn_spec0401.pdf#page=1'
const rk2014 = 'https://www.honda.co.jp/auto-archive/stepwgn/normal/2015/webcatalog/performance/spec/pdf/stepwgn_spec140919.pdf#page=1'
const rg2007 = 'https://www.honda.co.jp/auto-archive/stepwgn/normal/2007/spec/index.html'
const rp2015 = 'https://www.honda.co.jp/factbook/auto/STEPWGN/201504/STEPWGN_201504.pdf#page=21'
const rp2019 = 'https://www.honda.co.jp/auto-archive/stepwgn/normal/2019/common/pdf/stepwgn_spec_list.pdf#page=1'
const freed2008 = 'https://www.honda.co.jp/factbook/auto/FREED/200805/17.html'
const crv2016 = 'https://www.honda.co.jp/auto-archive/cr-v/2016/webcatalog/driving/pdf/cr_v_spec.pdf#page=1'
const rf1996 = 'https://www.honda.co.jp/factbook/auto/STEPWGN/19960508/st96-014.html'
const rf1999Archive = 'https://www.honda.co.jp/auto-archive/stepwgn/normal/2001/spec/'
const rf1999Release = 'https://global.honda/jp/news/1999/4990520a.html'
const crv1998 = 'https://www.honda.co.jp/auto-archive/cr-v/2001/shogen98.html'
const crv1998Release = 'https://global.honda/jp/news/1998/4981218.html'
const crv2005 = 'https://www.honda.co.jp/auto-archive/cr-v/2006/grade-data/'
const freed2024 = 'https://www.honda.co.jp/auto-archive/freed/2024/common/pdf/freed_spec_list.pdf#page=1'
const freed2024Grades = 'https://www.honda.co.jp/auto-archive/freed/2024/webcatalog/type/compare/'

export const phase13HondaLegacySpecs = {
  'cr-v:0': [
    // The December 1998 facelift added the short, spare-under-floor
    // Fullmark FF; the Performa retained the 4WD rear-door spare.
    ...[
      ['フルマーク', 'FF', 'GF-RD2', 4385, '4AT'],
      ['パフォーマ', '4WD', 'GF-RD1', 4480, '5MT'],
    ].map(([trim, drive, code, length, gearbox]) => ({
      id: `honda-199812-crv-${drive.toLowerCase()}-${gearbox.toLowerCase()}`,
      grade: `1998年12月 ${trim} 2.0L ${drive}・${gearbox}・5人乗り（1998年改良型、2001年8月アーカイブ諸元）`,
      code, length, width: 1750, height: 1710, wheelbase: 2620,
      turningRadius: 5.3, seats: 5, drive,
      powertrain: `B20B 1.972L ガソリン・${gearbox}`,
      source: crv1998, releaseSource: crv1998Release,
      sourceColumn: `${trim} / ${drive} / ${code} / ${gearbox} / 5`,
    })),
  ],
  'cr-v:1': [
    // October 2005 2.4L archive: spare on tailgate changes iL length.
    ...[
      ['iL', '4WD', 'CBA-RD7', 4540, 1500, 11.6, 5.3],
      ['iL-D', '4WD', 'CBA-RD7', 4420, 1520, 11.0, 5.5],
      ['iL-D', 'FF', 'CBA-RD6', 4420, 1450, 12.0, 5.5],
    ].map(([trim, drive, code, length, weight, economy, radius]) => ({
      id: `honda-200510-crv-${trim.toLowerCase()}-${drive.toLowerCase()}`,
      grade: `2005年10月 ${trim} 2.4L ${drive}・5AT・5人乗り（サンルーフ・背面スペアタイヤオプション非装着）`,
      code, length, width: 1785, height: 1710, wheelbase: 2620,
      turningRadius: radius, seats: 5, weight, drive,
      powertrain: 'K24A 2.354L ガソリン・5AT',
      fuelEconomy: { cycle: '10・15', kmPerL: economy },
      source: crv2005, sourceColumn: `${trim} / ${drive} / ${code} / 5 / no options`,
    })),
  ],
  'freed:1': [
    // June 2022 catalog state archived at end of production (May 2024).
    // CROSSTAR is an exterior/seat configuration, not an image assumption.
    // Unclear option-dependent weights are omitted; drivetrain and cycle
    // have been cross-checked with Honda's grade comparison page.
    ...[
      ['G', 'FF', '5BA-GB5', 6, 4265, 1710, 1350, 17.0, 'gas'],
      ['G', '4WD', '5BA-GB6', 7, 4265, 1735, 1440, 15.6, 'gas'],
      ['HYBRID G', 'FF', '6AA-GB7', 6, 4265, 1710, 1410, 20.9, 'hybrid'],
      ['HYBRID G', '4WD', '6AA-GB8', 6, 4265, 1735, 1500, 19.8, 'hybrid'],
      ['CROSSTAR', 'FF', '5BA-GB5', 6, 4265, 1710, undefined, 17.0, 'gas'],
      ['HYBRID CROSSTAR', '4WD', '6AA-GB8', 6, 4265, 1735, undefined, 19.8, 'hybrid'],
    ].map(([trim, drive, code, seats, length, height, weight, economy, kind], index) => ({
      id: `honda-202206-freed-archive-${index + 1}`,
      grade: `2022年6月 ${trim} ${drive}・${seats}人乗り（2024年5月終売時掲載諸元、オプション非装着）`,
      code, length, width: 1695, height, wheelbase: 2740,
      turningRadius: 5.2, seats, ...(weight === undefined ? {} : { weight }), drive,
      powertrain: kind === 'gas' ? 'L15B 1.496L ガソリン・CVT' :
        'LEB 1.496L ガソリン＋H1モーター・i-DCD パラレル式・7速DCT',
      fuelEconomy: { cycle: 'WLTC', kmPerL: economy }, source: freed2024,
      gradeSource: freed2024Grades,
      releaseSource: 'https://global.honda/jp/news/2022/4220623-freed.html',
      sourceColumn: `${trim} / ${drive} / ${code} / ${seats} / 2024-05 archive / no options`,
    })),
  ],
  'stepwgn:0': [
    // Launch table: unlike the later 1999 facelift, these are E-RF1/2,
    // 4,605 mm long and 125 PS. Fixed AC/seat/option columns matter here.
    ...[
      ['W', '4WD', 'E-RF2', 8, 1520, 9.9, 'デュアルAC・回転対座', 1845],
      ['N', 'FF', 'E-RF1', 5, 1410, 11.2, 'シングルAC・ポップアップ', 1830],
      ['N', '4WD', 'E-RF2', 5, 1460, 10.6, 'シングルAC・ポップアップ', 1845],
    ].map(([trim, drive, code, seats, weight, economy, equipment, height]) => ({
      id: `honda-199605-stepwgn-${trim.toLowerCase()}-${drive.toLowerCase()}`,
      grade: `1996年5月 ${trim} ${drive}・${seats}人乗り（${equipment}、サンルーフ・SRS・ABS非装着）`,
      code, length: 4605, width: 1695, height, wheelbase: 2800,
      turningRadius: 5.6, seats, weight, drive,
      powertrain: 'B20B 1.972L ガソリン・4AT（1996年125PS）',
      fuelEconomy: { cycle: '10・15', kmPerL: economy }, source: rf1996,
      sourceColumn: `${trim} / ${drive} / ${code} / ${seats} / ${equipment} / no options`,
    })),
    // May 1999 was a real facelift (135 PS, GF type, redesigned front).
    // Honda's individual archive pages fix an AC and seat column; the
    // release fixes the month while the archive states its 2001-03 status.
    ...[
      ['G', 'FF', 'GF-RF1', 4610, 1830, 1490, 11.4, '99_g.html', 'デュアルAC・回転対座'],
      ['G', '4WD', 'GF-RF2', 4610, 1845, 1550, 10.2, '99_g.html', 'デュアルAC・回転対座'],
      ['N', 'FF', 'GF-RF1', 4610, 1830, 1440, 11.4, '99_n.html', 'シングルAC・ポップアップ'],
      ['スピーディー', 'FF', 'GF-RF1', 4615, 1915, 1500, 11.4, 'sp.html', 'デュアルAC・リアスポイラー・回転対座'],
      ['スピーディー', '4WD', 'GF-RF2', 4615, 1930, 1560, 10.2, 'sp.html', 'デュアルAC・リアスポイラー・回転対座'],
      ['デラクシー', 'FF', 'GF-RF1', 4610, 1830, 1490, 11.4, '99dx.html', 'デュアルAC・回転対座'],
      ['W', 'FF', 'GF-RF1', 4610, 1830, 1500, 11.4, '99_w.html', 'デュアルAC・回転対座'],
    ].map(([trim, drive, code, length, height, weight, economy, page, equipment], index) => ({
      id: `honda-199905-stepwgn-facelift-${index + 1}`,
      grade: `1999年5月 ${trim} ${drive}・${trim === 'N' ? 5 : 8}人乗り（${equipment}、サンルーフ非装着、2001年3月掲載諸元）`,
      code, length, width: 1695, height, wheelbase: 2800,
      turningRadius: 5.6, seats: trim === 'N' ? 5 : 8, weight, drive,
      powertrain: 'B20B 1.972L ガソリン・4AT（1999年135PS）',
      fuelEconomy: { cycle: '10・15', kmPerL: economy },
      source: rf1999Archive + page, releaseSource: rf1999Release,
      sourceColumn: `${trim} / ${drive} / ${code} / ${trim === 'N' ? 5 : 8} / ${equipment} / no sunroof`,
    })),
  ],
  'freed:0': [
    { id: 'honda-200805-freed-g-seven-4wd',
      grade: '2008年5月 G 1.5L 4WD・5AT・7人乗り', code: 'DBA-GB4',
      length: 4215, width: 1695, height: 1745, wheelbase: 2740,
      turningRadius: 5.2, seats: 7, weight: 1370, drive: '4WD',
      powertrain: 'L15A 1.496L ガソリン・5AT',
      fuelEconomy: { cycle: '10・15', kmPerL: 14.0 }, source: freed2008,
      sourceColumn: 'G / 4WD / DBA-GB4 / 7 / 5AT',
    },
    { id: 'honda-200805-freed-g-eight-ff',
      grade: '2008年5月 G Lパッケージ 1.5L FF・CVT・8人乗り', code: 'DBA-GB3',
      length: 4215, width: 1695, height: 1715, wheelbase: 2740,
      turningRadius: 5.2, seats: 8, weight: 1300, drive: 'FF',
      powertrain: 'L15A 1.496L ガソリン・CVT',
      fuelEconomy: { cycle: '10・15', kmPerL: 16.4 }, source: freed2008,
      sourceColumn: 'G Lパッケージ / FF / DBA-GB3 / 8 / CVT',
    },
  ],
  'cr-v:3': [
    { id: 'honda-201210-crv-24g-4wd',
      grade: '2012年10月 24G 2.4L・4WD・5AT・5人乗り（2012年改良型・終売時公開諸元）',
      code: 'DBA-RM4', length: 4535, width: 1820, height: 1685,
      wheelbase: 2620, turningRadius: 5.5, seats: 5, weight: 1540,
      drive: '4WD', powertrain: 'K24A 2.354L ガソリン・5AT',
      fuelEconomy: { cycle: 'JC08', kmPerL: 11.6 },
      source: crv2016,
      releaseSource: 'https://global.honda/jp/news/2012/4121011-cr-v.html',
      sourceColumn: '24G / 4WD / DBA-RM4 / 5 / standard no leather',
    },
  ],
  'stepwgn:1': [
    {
      id: 'honda-200104-stepwgn-d-4wd', grade: '2001年4月 D 2.0L 4WD・8人乗り（標準車）',
      code: 'LA-RF4', length: 4670, width: 1695, height: 1860,
      wheelbase: 2805, turningRadius: 5.3, seats: 8, weight: 1540,
      drive: '4WD', powertrain: 'K20A 1.998L ガソリン・4AT',
      fuelEconomy: { cycle: '10・15', kmPerL: 11.8 }, source: rf2001,
      sourceColumn: 'D / 4WD / LA-RF4 / standard vehicle',
    },
    // The SPADA catalog states CBA codes as of April 2005; it must not be
    // presented as the unverified June 2003 launch specification.
    ...[
      ['24T', 'FF', 'CBA-RF7', 1845, 1580, 11.2, 5.5, 'K24A 2.354L ガソリン・5AT'],
      ['24T', '4WD', 'CBA-RF8', 1860, 1620, 11.0, 5.5, 'K24A 2.354L ガソリン・5AT'],
      ['S', 'FF', 'CBA-RF5', 1845, 1540, 12.0, 5.3, 'K20A 1.998L ガソリン・4AT'],
      ['S', '4WD', 'CBA-RF6', 1860, 1600, 11.6, 5.3, 'K20A 1.998L ガソリン・4AT'],
    ].map(([trim, drive, code, height, weight, economy, radius, powertrain]) => ({
      id: `honda-200504-stepwgn-spada-${trim.toLowerCase()}-${drive.toLowerCase()}`,
      grade: `2005年4月 スパーダ${trim} ${drive}・8人乗り（2005年4月諸元、2003年6月登場）`,
      code, length: 4680, width: 1725, height, wheelbase: 2805,
      turningRadius: radius, seats: 8, weight, drive, powertrain,
      fuelEconomy: { cycle: '10・15', kmPerL: economy }, source: rfSpada2005,
      sourceColumn: `SPADA ${trim} / ${drive} / ${code} / standard equipment`,
    })),
  ],
  'stepwgn:2': [
    ...[
      ['G', '4WD', 'DBA-RG2', 1785, 1590, 11.6, 8, 'K20A 1.998L ガソリン・4AT'],
      ['24Z', 'FF', 'DBA-RG3', 1770, 1570, 12.2, 8, 'K24A 2.354L ガソリン・CVT（7速モード）'],
      ['24Z', '4WD', 'DBA-RG4', 1785, 1630, 11.2, 8, 'K24A 2.354L ガソリン・5AT'],
      ['G サイドリフトアップシート', 'FF', 'DBA-RG1', 1770, 1590, 12.2, 7, 'K20A 1.998L ガソリン・4AT'],
    ].map(([trim, drive, code, height, weight, economy, seats, powertrain]) => ({
      id: `honda-200505-stepwgn-${trim.startsWith('G サイド') ? 'g-side-lift' : trim.toLowerCase()}-${drive.toLowerCase()}`,
      grade: `2005年5月 ${trim} ${drive}・${seats}人乗り（メーカーオプション非装着）`,
      code, length: 4630, width: 1695, height, wheelbase: 2855,
      turningRadius: 5.3, seats, weight, drive, powertrain,
      fuelEconomy: { cycle: '10・15', kmPerL: economy }, source: rg2005,
      sourceColumn: `${trim} / ${drive} / ${code} / no maker option`,
    })),
    // 2007 facelift, before SPADA's November revival. Seat-lift columns
    // are seven-seat adaptations, not a standard eight-seat G.
    ...[
      ['G', 'FF', 'DBA-RG1', 1770, 1510, 13.2, 8],
      ['G', '4WD', 'DBA-RG2', 1785, 1600, 11.6, 8],
      ['G サイドリフトアップシート車', 'FF', 'DBA-RG1', 1770, 1590, 12.2, 7],
      ['G サイドリフトアップシート車', '4WD', 'DBA-RG2', 1785, 1670, 11.6, 7],
    ].map(([trim, drive, code, height, weight, economy, seats]) => ({
      id: `honda-200702-stepwgn-${trim === 'G' ? 'g' : 'g-side-lift'}-${drive.toLowerCase()}`,
      grade: `2007年2月 ${trim} ${drive}・${seats}人乗り（メーカーオプション非装着）`,
      code, length: 4630, width: 1695, height, wheelbase: 2855,
      turningRadius: 5.3, seats, weight, drive,
      powertrain: 'K20A 1.998L ガソリン・4AT',
      fuelEconomy: { cycle: '10・15', kmPerL: economy }, source: rg2007,
      sourceColumn: `${trim} / ${drive} / ${code} / ${seats} / without options`,
    })),
  ],
  'stepwgn:3': [
    // 2012 archive: separate catalog state for the 2009 generation. The
    // first number in an option-dependent cell is the unoptioned grade.
    ...[
      ['G', '4WD', 'DBA-RK2', 1650, 11.8],
      ['L', 'FF', 'DBA-RK1', 1600, 13.4],
      ['Li', '4WD', 'DBA-RK2', 1710, 11.6],
    ].map(([trim, drive, code, weight, economy]) => ({
      id: `honda-201203-stepwgn-${trim.toLowerCase()}-${drive.toLowerCase()}`,
      grade: `2012年3月 ${trim} ${drive}・8人乗り（2009年登場世代、メーカーオプション非装着）`,
      code, length: 4690, width: 1695, height: drive === '4WD' ? 1830 : 1815,
      wheelbase: 2855, turningRadius: 5.3, seats: 8, weight, drive,
      powertrain: `R20A 1.997L ガソリン・${drive === '4WD' ? '5AT' : 'CVT'}`,
      fuelEconomy: { cycle: 'JC08', kmPerL: economy }, source: rk2012,
      sourceColumn: `${trim} / ${drive} / ${code} / 8 / without options`,
    })),
    // 2014 September facelift state. 7-seat optional captain chairs and
    // optional side airbag weights are intentionally excluded.
    ...[
      ['SPADA S', 'FF', 'DBA-RK5', 1640, 14.8, 5.3],
      ['SPADA S', '4WD', 'DBA-RK6', 1710, 13.6, 5.6],
      ['SPADA Z', 'FF', 'DBA-RK5', 1650, 14.8, 5.3],
      ['SPADA Z', '4WD', 'DBA-RK6', 1720, 13.6, 5.6],
      ['SPADA Zi', 'FF', 'DBA-RK5', 1690, 13.8, 5.3],
      ['SPADA Zi', '4WD', 'DBA-RK6', 1750, 13.6, 5.6],
      ['Eセレクション', 'FF', 'DBA-RK1', 1610, 15.0, 5.3],
      ['Eセレクション', '4WD', 'DBA-RK2', 1700, 13.6, 5.6],
    ].map(([trim, drive, code, weight, economy, radius]) => ({
      id: `honda-201409-stepwgn-${trim === 'Eセレクション' ? 'e-selection' : trim.toLowerCase().replaceAll(' ', '-')}-${drive.toLowerCase()}`,
      grade: `2014年9月 ${trim} ${drive}・8人乗り（メーカーオプション非装着）`,
      code, length: 4690, width: 1695, height: drive === '4WD' ? 1830 : 1815,
      wheelbase: 2855, turningRadius: radius, seats: 8, weight, drive,
      powertrain: 'R20A 1.997L ガソリン・CVT',
      fuelEconomy: { cycle: 'JC08', kmPerL: economy }, source: rk2014,
      sourceColumn: `${trim} / ${drive} / ${code} / 8 / without options`,
    })),
  ],
  'stepwgn:4': [
    // Launch specification; optional eight-seat bench and airbags alter
    // weight/fuel use, so the seven-seat and unoptioned columns are fixed.
    ...[
      ['SPADA・Cool Spirit', 'FF', 'DBA-RP3', 4735, 1840, 1700, 15.4, 5.7],
      ['SPADA・Cool Spirit', '4WD', 'DBA-RP4', 4735, 1855, 1770, 15.0, 5.7],
      ['SPADA', 'FF', 'DBA-RP3', 4735, 1840, 1690, 16.0, 5.4],
      ['SPADA', '4WD', 'DBA-RP4', 4735, 1855, 1770, 15.0, 5.4],
      ['G・EX', 'FF', 'DBA-RP1', 4690, 1840, 1670, 16.2, 5.4],
      ['G・EX', '4WD', 'DBA-RP2', 4690, 1855, 1740, 15.4, 5.4],
      ['B', 'FF', 'DBA-RP1', 4690, 1840, 1630, 17.0, 5.4],
      ['B', '4WD', 'DBA-RP2', 4690, 1855, 1720, 15.4, 5.4],
    ].map(([trim, drive, code, length, height, weight, economy, radius], index) => ({
      id: `honda-201504-stepwgn-launch-${index + 1}`,
      grade: `2015年4月 ${trim} 1.5Lターボ ${drive}・CVT・標準7人乗り（メーカーオプション非装着）`,
      code, length, width: 1695, height, wheelbase: 2890,
      turningRadius: radius, seats: 7, weight, drive,
      powertrain: 'L15B 1.496L 直噴ガソリンターボ・CVT',
      fuelEconomy: { cycle: 'JC08', kmPerL: economy }, source: rp2015,
      sourceColumn: `${trim} / ${drive} / ${code} / 7 / without options`,
    })),
    // The Honda archive covers the 2017 facelift as at December 2019.
    // The code is 6AA in this archived state; do not backdate it to launch.
    ...[
      ['SPADA HYBRID G・EX Honda SENSING', 1820],
      ['SPADA HYBRID G Honda SENSING', 1790],
      ['SPADA HYBRID B Honda SENSING', 1780],
    ].map(([trim, weight], index) => ({
      id: `honda-201912-stepwgn-hybrid-${index + 1}`,
      grade: `2019年12月 ${trim} FF・7人乗り（2017年9月発表型、メーカーオプション非装着）`,
      code: '6AA-RP5', length: 4760, width: 1695, height: 1840,
      wheelbase: 2890, turningRadius: 5.4, seats: 7, weight, drive: 'FF',
      powertrain: 'LFA 1.993L ガソリン＋H4モーター・i-MMD シリーズ・パラレル式・電気式無段変速機',
      fuelEconomy: { cycle: 'WLTC', kmPerL: 20.0 }, source: rp2019,
      sourceColumn: `${trim} / FF / 6AA-RP5 / 7 / without options / December 2019 archive`,
    })),
    ...[
      ['G・EX Honda SENSING', 'FF', 'DBA-RP1', 1840, 1680, 16.2],
      ['G・EX Honda SENSING', '4WD', 'DBA-RP2', 1855, 1750, 15.4],
      ['G Honda SENSING', 'FF', 'DBA-RP1', 1840, 1660, 16.2],
      ['G Honda SENSING', '4WD', 'DBA-RP2', 1855, 1740, 15.4],
      ['B Honda SENSING', 'FF', 'DBA-RP1', 1840, 1620, 17.0],
      ['B Honda SENSING', '4WD', 'DBA-RP2', 1855, 1720, 15.4],
    ].map(([trim, drive, code, height, weight, economy], index) => ({
      id: `honda-201912-stepwgn-gas-${index + 1}`,
      grade: `2019年12月 ${trim} 1.5Lターボ ${drive}・CVT・標準7人乗り（2017年9月発表型、メーカーオプション非装着）`,
      code, length: 4690, width: 1695, height,
      wheelbase: 2890, turningRadius: 5.4, seats: 7, weight, drive,
      powertrain: 'L15B 1.496L 直噴ガソリンターボ・CVT',
      fuelEconomy: { cycle: 'JC08', kmPerL: economy }, source: rp2019,
      sourceColumn: `${trim} / ${drive} / ${code} / 7 / without options / December 2019 archive`,
    })),
  ],
}
