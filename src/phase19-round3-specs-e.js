// Honda archive columns are tied to a dated release/end-of-sale specification.
// Optional equipment weights and alternate wheel fuel values are deliberately excluded.
const step2009 = 'https://www.honda.co.jp/auto-archive/stepwgn/spada/2009/webcatalogue/grade-data/'
const nbox2015 = 'https://www.honda.co.jp/auto-archive/nbox/2015-10/webcatalog/performance/spec/'
const modulo2015 = 'https://www.honda.co.jp/auto-archive/nbox/modulox2015-10/webcatalog/spec/'
const vezel2013 = 'https://www.honda.co.jp/factbook/auto/VEZEL/201312/P26.pdf#page=1'
const none2014 = 'https://www.honda.co.jp/auto-archive/n-one/2014/webcatalog/performance/spec/pdf/n-one_spec_list.pdf#page=1'
const step2012 = 'https://www.honda.co.jp/auto-archive/stepwgn/normal/2012/webcatalog/spec/pdf/stepwgn_spec0401.pdf#page=1'

export const phase19Round3SpecsE = {
  'stepwgn:2': [
    // 2007 November announcement, 2009 September ending archive; standard
    // 15-inch wheel, no manufacturer's option. B and G differ in equipment.
    ['G', 'FF', 'DBA-RG1', 1770, 1540, 12.6],
    ['G', '4WD', 'DBA-RG2', 1785, 1620, 11.6],
    ['B', 'FF', 'DBA-RG1', 1770, 1520, 12.6],
    ['B', '4WD', 'DBA-RG2', 1785, 1600, 11.6],
  ].map(([trim, drive, code, height, weight, economy]) => ({
    id: `honda-200711-stepwgn-${trim.toLowerCase()}-${drive.toLowerCase()}`,
    grade: `2007年11月 ${trim} 2.0Lガソリン・${drive}・4AT・8人（2009年9月終売時、メーカーオプション非装着）`,
    code, length: 4640, width: 1695, height, wheelbase: 2855,
    turningRadius: 5.3, seats: 8, weight, drive,
    powertrain: 'K20A 1.998L ガソリン・4AT',
    fuelEconomy: { cycle: '10・15', kmPerL: economy },
    source: step2009, sourceColumn: `${trim} / ${drive} / ${code} / 8 / standard 15-inch wheels`,
    sourceCondition: '2007年11月発表・2009年9月終売時。16インチホイール・2列目キャプテンシート・その他メーカーオプション非装着',
  })),
  'stepwgn:3': [
    // RK1/RK2 normal-body 2012 archive; omit G/L rows already indexed and
    // other equipment editions with the same physical specification.
    ['G スマートスタイル エディション', '4WD', 'DBA-RK2', 1670, 11.6, 'smart-style'],
    ['Li', 'FF', 'DBA-RK1', 1640, 13.4, 'li'],
  ].map(([trim, drive, code, weight, economy, slug]) => ({
    id: `honda-201203-stepwgn-${slug}-${drive.toLowerCase()}`,
    grade: `2012年3月 ${trim}・${drive}・${drive === '4WD' ? '5AT' : 'CVT'}・8人（2009年登場世代、メーカーオプション非装着）`,
    code, length: 4690, width: 1695, height: drive === '4WD' ? 1830 : 1815,
    wheelbase: 2855, turningRadius: 5.3, seats: 8, weight, drive,
    powertrain: `R20A 1.997L ガソリン・${drive === '4WD' ? '5AT' : 'CVT'}`,
    fuelEconomy: { cycle: 'JC08', kmPerL: economy },
    source: step2012, sourceColumn: `${trim} / ${drive} / ${code} / 8 / 15-inch wheels`,
    sourceCondition: '2012年3月終了モデル主要諸元。標準15インチ仕様、16インチホイール・フローリングフロア等のメーカーオプション非装着',
  })),
  'n-one:0': [
    // First-generation G/L and turbo Tourer: one exact column per genuinely
    // different drive/engine pairing; G FF is already in the 2012 catalog.
    ['G・Lパッケージ', '4WD', 'DBA-JG2', 890, 25.0, 'natural', 'g-l'],
    ['Tourer', 'FF', 'DBA-JG1', 850, 23.2, 'turbo', 'tourer'],
    ['Tourer', '4WD', 'DBA-JG2', 900, 21.8, 'turbo', 'tourer'],
  ].map(([trim, drive, code, weight, economy, engine, slug]) => ({
    id: `honda-201211-none-${slug}-${drive.toLowerCase()}`,
    grade: `2012年11月 ${trim}・${drive}・CVT・4人（2014年4月終売時、標準14インチ仕様）`,
    code, length: 3395, width: 1475, height: drive === '4WD' ? 1630 : 1610,
    wheelbase: 2520, turningRadius: drive === '4WD' ? 4.7 : 4.5,
    seats: 4, weight, drive,
    powertrain: engine === 'turbo' ? 'S07A 0.658L ガソリンターボ・CVT' : 'S07A 0.658L ガソリン・CVT',
    fuelEconomy: { cycle: 'JC08', kmPerL: economy },
    source: none2014, sourceColumn: `${trim} / ${drive} / ${code} / 4 / standard 14-inch wheels`,
    sourceCondition: '2012年11月発表・2014年4月終売時。標準14インチタイヤ、グレード別括弧内装着条件を除外',
  })),
  'n-box:0': [
    ...[
    // Custom's turbo 4WD is a different engine and body configuration from
    // the already indexed normal G turbo 4WD. Non-turbo Custom G is distinct.
    ['Custom G', 'natural', 1010, 23.6, 4.7],
    ['Custom ターボLパッケージ', 'turbo', 1030, 20.8, 4.7],
  ].map(([trim, engine, weight, economy, radius]) => ({
    id: `honda-201502-nbox-${engine === 'turbo' ? 'custom-turbo-l' : 'custom-g'}-4wd`,
    grade: `2015年2月 N-BOX ${trim}・4WD・CVT・4人（2015年10月終売時、スライドリアシート非装着）`,
    code: 'DBA-JF2', length: 3395, width: 1475, height: 1800,
    wheelbase: 2520, turningRadius: radius, seats: 4, weight, drive: '4WD',
    powertrain: engine === 'turbo' ? 'S07A 0.658L ガソリンターボ・CVT' : 'S07A 0.658L ガソリン・CVT',
    fuelEconomy: { cycle: 'JC08', kmPerL: economy },
    source: nbox2015, sourceColumn: `N-BOX Custom ${trim.replace('Custom ', '')} / 4WD / DBA-JF2 / standard rear seat`,
    sourceCondition: '2015年2月発表・2015年10月終売時。〈〉内のスライドリアシート装着重量を除く',
  })),
    // Modulo X has a lower dedicated body height, but no JC08 value in the
    // official table. These are manufacturer design values, subject to the
    // individual car's inspection rather than homologated type values.
    ...[
      ['G', 970, 4.5, 'natural'],
      ['ターボパッケージ', 980, 4.7, 'turbo'],
    ].map(([trim, weight, radius, engine]) => ({
      id: `honda-201502-nbox-modulox-${engine}-ff`,
      grade: `2015年2月 N-BOX Modulo X ${trim}・FF・CVT・4人（2015年10月終売時、スライドリアシート非装着）`,
      code: 'DBA-JF1', length: 3395, width: 1475, height: 1765,
      wheelbase: 2520, turningRadius: radius, seats: 4, weight, drive: 'FF',
      powertrain: engine === 'turbo' ? 'S07A 0.658L ガソリンターボ・CVT' : 'S07A 0.658L ガソリン・CVT',
      source: modulo2015, sourceColumn: `Modulo X ${trim} / FF / DBA-JF1 / standard rear seat`,
      sourceCondition: '2015年2月発表・2015年10月終売時。持ち込み検査対象のメーカー設計参考値。燃費は公式表に記載なし',
    })),
  ],
  'vezel:0': [
    ['HYBRID X', 'FF', 'DAA-RU3', 1280, 26.0, 'hybrid'],
    ['HYBRID X Lパッケージ', '4WD', 'DAA-RU4', 1370, 21.6, 'hybrid'],
    ['HYBRID Z', 'FF', 'DAA-RU3', 1300, 24.2, 'hybrid'],
    ['X', 'FF', 'DBA-RU1', 1190, 20.6, 'gas'],
    ['S', 'FF', 'DBA-RU1', 1210, 19.2, 'gas'],
  ].map(([trim, drive, code, weight, economy, engine]) => ({
    id: `honda-201312-vezel-${trim.toLowerCase().replaceAll(' ', '-').replaceAll('パッケージ', 'package')}-${drive.toLowerCase()}`,
    grade: `2013年12月 ${trim} 1.5L ${engine === 'hybrid' ? 'i-DCDハイブリッド・7速DCT' : 'ガソリン・CVT'}・${drive}・5人（メーカーオプション非装着）`,
    code, length: 4295, width: 1770, height: 1605,
    wheelbase: 2610, turningRadius: 5.3, seats: 5, weight, drive,
    powertrain: engine === 'hybrid' ? 'LEB 1.496L ガソリン＋H1モーター・7速DCT' : 'L15B 1.496L ガソリン・CVT',
    fuelEconomy: { cycle: 'JC08', kmPerL: economy },
    source: vezel2013, sourceColumn: `${trim} / ${drive} / ${code} / 5 / standard wheel`,
    sourceCondition: '2013年12月プレス資料の無装着行。オプションの17インチアルミホイール時の重量・燃費を除く',
  })),
}
