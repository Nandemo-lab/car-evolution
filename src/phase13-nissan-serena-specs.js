// Nissan's November 2015 C26 PDF fixes chassis types, while each archived
// grade page gives dimensions, unoptioned weight, JC08, and wheel radius.
// The catalog photo may depict a different grade and is not used as evidence.
const source = 'https://history.nissan.co.jp/SERENA/C26/1312/PDF/serena_specification.pdf#page=1'
const catalog = 'https://history.nissan.co.jp/SERENA/C26/1312/c261011g'
const c27September = 'https://history.nissan.co.jp/SERENA/C27/1608/www3.nissan.co.jp/content/dam/Nissan/jp/vehicles/serena/1809/specifications/pdf/serena_specsheet.pdf#page=3'
const c27Facelift = 'https://history.nissan.co.jp/ARCHIVES/PDF/SERENA/C27/20190801/serena_specsheet.pdf#page=3'
const c27Wltc = 'https://history.nissan.co.jp/ARCHIVES/PDF/SERENA/C27/20200817/serena_specsheet.pdf#page=3'
export const phase13NissanSerenaSpecs = {
  'serena:3': [
    ['20S', 'FF', 'DBA-C26', 4685, 1695, 1865, 1610, 5.5, 13.8, '01', 'MR20DD 1.997L ガソリン・CVT'],
    ['20X', 'FF', 'DAA-HC26', 4685, 1695, 1865, 1650, 5.5, 16.0, '23', 'MR20DD 1.997L ガソリン＋SM23モーター・S-HYBRID・CVT'],
    ['20G', 'FF', 'DAA-HC26', 4685, 1695, 1865, 1660, 5.5, 15.4, '24', 'MR20DD 1.997L ガソリン＋SM23モーター・S-HYBRID・CVT'],
    ['ハイウェイスターG', 'FF', 'DAA-HFC26', 4770, 1735, 1865, 1680, 5.7, 15.4, '26', 'MR20DD 1.997L ガソリン＋SM23モーター・S-HYBRID・CVT'],
    ['20S', '4WD', 'DBA-NC26', 4685, 1695, 1875, 1700, 5.5, 12.6, '05', 'MR20DD 1.997L ガソリン・CVT'],
    ['20X', '4WD', 'DBA-NC26', 4685, 1695, 1875, 1720, 5.5, 13.6, '06', 'MR20DD 1.997L ガソリン・CVT'],
    ['ハイウェイスター', '4WD', 'DBA-FNC26', 4770, 1735, 1875, 1730, 5.5, 13.6, '08', 'MR20DD 1.997L ガソリン・CVT'],
  ].map(([trim, drive, code, length, width, height, weight, turningRadius, economy, gradeId, powertrain]) => ({
    id: `nissan-201511-serena-c26-${gradeId}`,
    grade: `2015年11月 ${trim} ${drive}・8人乗り（2013年12月改良型、メーカーオプション非装着）`,
    code, length, width, height, wheelbase: 2860, turningRadius,
    seats: 8, weight, drive, powertrain,
    fuelEconomy: { cycle: 'JC08', kmPerL: economy }, source,
    gradeSource: `${catalog}${gradeId}.html?gradeID=G${gradeId}&model=SERENA`,
    sourceColumn: `${trim} / ${drive === 'FF' ? '2WD' : drive} / ${code} / 8 / no options / November 2015`,
  })),
  'serena:4': [
    // September 2018 equipment update; e-POWER series, S gasoline and
    // S-HYBRID mild configurations retain distinct cycle and powertrain.
    ...[
      ['e-POWER X', 'FF', 'DAA-HC27', 4690, 1695, 1865, 1730, 7, 5.5, 26.2, 'series'],
      ['e-POWER ハイウェイスター V', 'FF', 'DAA-HFC27', 4770, 1740, 1865, 1760, 7, 5.5, 26.2, 'series'],
      ['S', 'FF', 'DBA-C27', 4690, 1695, 1865, 1630, 8, 5.5, 15.0, 'gas'],
      ['X', 'FF', 'DAA-GC27', 4690, 1695, 1865, 1650, 8, 5.5, 17.2, 'mild'],
      ['X', '4WD', 'DAA-GNC27', 4690, 1695, 1875, 1740, 8, 5.5, 15.8, 'mild'],
      ['ハイウェイスター', 'FF', 'DAA-GFC27', 4770, 1740, 1865, 1650, 8, 5.5, 17.2, 'mild'],
      ['ハイウェイスター', '4WD', 'DAA-GFNC27', 4770, 1740, 1875, 1740, 8, 5.5, 15.8, 'mild'],
      ['ハイウェイスター G', 'FF', 'DAA-GFC27', 4770, 1740, 1865, 1700, 8, 5.7, 16.6, 'mild'],
    ].map(([trim, drive, code, length, width, height, weight, seats, radius, economy, kind], index) => ({
      id: `nissan-201809-serena-c27-${index + 1}`,
      grade: `2018年9月 ${trim} ${drive}・${seats}人乗り（2018年仕様向上、メーカーオプション非装着）`,
      code, length, width, height, wheelbase: 2860, turningRadius: radius,
      seats, weight, drive,
      powertrain: kind === 'series' ? 'HR12DE 1.198L 発電用ガソリン＋EM57 駆動モーター・e-POWER シリーズ式' :
        kind === 'mild' ? 'MR20DD 1.997L ガソリン＋SM24モーター・S-HYBRID マイルド式・CVT' :
        'MR20DD 1.997L ガソリン・CVT',
      fuelEconomy: { cycle: 'JC08', kmPerL: economy }, source: c27September,
      releaseSource: 'https://global.nissannews.com/ja-JP/releases/180906-02-j',
      sourceColumn: `${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / ${seats} / 2018-09 no options`,
    })),
    // August 2019 facelift and its first WLTC-certified 2020 equipment update.
    // The same C27 family has different chassis certification prefixes and
    // different fuel-economy cycles; the two figures are never interchanged.
    ...[
      ['201908', 'e-POWER X', 'FF', 'DAA-HC27', 4685, 1695, 1865, 1740, 7, 5.5, 26.2, 'series'],
      ['201908', 'e-POWER ハイウェイスターG', 'FF', 'DAA-HFC27', 4770, 1740, 1865, 1780, 7, 5.7, 23.4, 'series'],
      ['201908', 'X', 'FF', 'DAA-GC27', 4685, 1695, 1865, 1650, 8, 5.5, 17.2, 'mild'],
      ['201908', 'ハイウェイスターG', 'FF', 'DAA-GFC27', 4770, 1740, 1865, 1710, 8, 5.7, 16.6, 'mild'],
      ['201908', 'X', '4WD', 'DAA-GNC27', 4685, 1695, 1875, 1750, 8, 5.5, 15.8, 'mild'],
      ['201908', 'ハイウェイスターV', '4WD', 'DAA-GFNC27', 4770, 1740, 1875, 1790, 8, 5.5, 15.0, 'mild'],
      ['202008', 'e-POWER X', 'FF', '6AA-HC27', 4685, 1695, 1865, 1740, 7, 5.5, 18.0, 'series'],
      ['202008', 'e-POWER ハイウェイスターG', 'FF', '6AA-HFC27', 4770, 1740, 1865, 1780, 7, 5.7, 17.2, 'series'],
      ['202008', 'X', 'FF', '5AA-GC27', 4685, 1695, 1865, 1650, 8, 5.5, 13.2, 'mild'],
      ['202008', 'ハイウェイスターV', 'FF', '5AA-GFC27', 4770, 1740, 1865, 1720, 8, 5.7, 13.2, 'mild'],
      ['202008', 'X', '4WD', '5AA-GNC27', 4685, 1695, 1875, 1750, 8, 5.5, 11.8, 'mild'],
      ['202008', 'ハイウェイスターV', '4WD', '5AA-GFNC27', 4770, 1740, 1875, 1790, 8, 5.5, 11.8, 'mild'],
    ].map(([month, trim, drive, code, length, width, height, weight, seats, radius, economy, kind], index) => ({
      id: `nissan-${month}-serena-c27-${index + 1}`,
      grade: `${month.slice(0, 4)}年${+month.slice(4)}月 ${trim} ${drive}・${seats}人乗り（${month === '201908' ? 'マイナーチェンジ' : '仕様向上'}、メーカーオプション非装着）`,
      code, length, width, height, wheelbase: 2860, turningRadius: radius,
      seats, weight, drive,
      powertrain: kind === 'series' ? 'HR12DE 1.198L 発電用ガソリン＋EM57 駆動モーター・e-POWER シリーズ式' :
        'MR20DD 1.997L ガソリン＋SM24モーター・S-HYBRID マイルド式・CVT',
      fuelEconomy: { cycle: month === '201908' ? 'JC08' : 'WLTC', kmPerL: economy },
      source: month === '201908' ? c27Facelift : c27Wltc,
      releaseSource: month === '201908' ? 'https://global.nissannews.com/ja-JP/releases/190801-02-j' : 'https://global.nissannews.com/ja-JP/releases/200817-01-j',
      sourceColumn: `${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / ${seats} / ${month} no options`,
    })),
  ],
}
