// Manufacturer specification columns, fixed by release month, grade, drivetrain,
// seating, and standard equipment. The integration layer imports this catalog.
// Accessory/option-dependent measurements are deliberately not extrapolated.
// sourceTableColumn records the cited PDF column; sourceHistoryRow records
// the one official AUTECH heritage HTML matrix. The legacy sourceColumn is
// reserved by the audit for its preexisting manufacturer matrices.
const miniSource = 'https://www.mitsubishi-motors.co.jp/lineup/delica_mini/pdf/delica_mini.pdf#page=18'
const elgrandSource = 'https://history.nissan.co.jp/ELGRAND/E52/1008/PDF/elgrand_specification.pdf#page=1'
const cx5GasSource = 'https://www.mazda.co.jp/globalassets/assets/cars/cx-5/common/pdf/cx-5_specification_202012.pdf#page=1'
const cx5DieselSource = 'https://www.mazda.co.jp/globalassets/assets/cars/cx-5/common/pdf/cx-5_specification_202012.pdf#page=2'
const cx5LaunchSource = 'https://newsroom.mazda.com/ja/publicity/release/2016/201612/161215a.pdf#page=1'
const d5Source = 'https://www.mitsubishi-motors.co.jp/lineup/delica_d5/pdf/delica_d5.pdf#page=23'
const c28Source = 'https://history.nissan.co.jp/ARCHIVES/PDF/SERENA/C28/20241003/serena_specsheet.pdf#page=3'
const c28FaceliftSource = 'https://www3.nissan.co.jp/content/dam/Nissan/jp/vehicles/serena/2603/pdf/serena_2603_specsheet.pdf#page=3'
const c25AutechSource = 'https://www.autech.co.jp/history/sv/PDF/serena_axis_2006.pdf#page=3'
const e51AutechSource = 'https://www.autech.co.jp/history/sv/PDF/elgrand_rider_2007.pdf#page=3'
const e50KidsSource = 'https://www.autech.co.jp/history/sv/PDF/elgrand_kids_2000.pdf#page=3'
const c24KidsSource = 'https://www.autech.co.jp/history/sv/PDF/serena_kids_2000.pdf#page=3'
const e51LaunchRiderSource = 'https://www.autech.co.jp/history/sv/PDF/elgrand_rider_2002.pdf#page=5'
const d5SawcSource = 'https://www.mitsubishi-motors.co.jp/lineup/delica_d5/spec/pdf/delica_d5_spec.pdf#page=1'
const e52Rider2012Source = 'https://www.autech.co.jp/history/sv/PDF/elgrand_rider_201211.pdf#page=6'
const rooxB4Source = 'https://history.nissan.co.jp/ARCHIVES/PDF/ROOX/BA1/20230417/roox_specsheet.pdf#page=3'
const rooxBBSource = 'https://history.nissan.co.jp/ARCHIVES/PDF/ROOX/BA2/20250919/roox_specsheet.pdf#page=3'
const e52FaceliftSource = 'https://history.nissan.co.jp/ARCHIVES/PDF/ELGRAND/E52/20201012/elgrand_specsheet.pdf#page=3'
const e52SafetyUpdateSource = 'https://history.nissan.co.jp/ARCHIVES/PDF/ELGRAND/E52/20181213/elgrand_2001_specsheet.pdf#page=3'
const cx5FieldGasSource = 'https://www.mazda.co.jp/globalassets/assets/cars/cx-5/common/pdf/cx-5_specification_202110.pdf#page=1'
const cx5FieldDieselSource = 'https://www.mazda.co.jp/globalassets/assets/cars/cx-5/common/pdf/cx-5_specification_202110.pdf#page=2'
const kicksLaunchSource = 'https://history.nissan.co.jp/ARCHIVES/PDF/KICKS/P15/20190624/kicks_2008_specsheet.pdf#page=2'
const kicksAutechSource = 'https://history.nissan.co.jp/ARCHIVES/PDF/KICKS/P15/20220719/kicks_autech_specsheet_01.pdf#page=3'
const c23UrbanSource = 'https://www.autech.co.jp/history/sv/PDF/serena_urbanresort_1994.pdf#page=2'
const c23KitakitsuneSource = 'https://www.autech.co.jp/history/sv/PDF/serena_kitakitsune_1994.pdf#page=3'
const c24KitakitsuneSource = 'https://www.autech.co.jp/history/sv/PDF/serena_kitakitsune_2002.pdf#page=3'
const c25RiderPerformanceSource = 'https://www.autech.co.jp/history/sv/PDF/serena_rider_2007.pdf#page=3'
const e50RiderHistory = 'https://www.autech.co.jp/history/sv/elgrand_rider_1998.html'
const e50FieldbaseSource = 'https://www.autech.co.jp/history/sv/PDF/elgrand_fieldbase_1999.pdf#page=3'

export const phase19Round2SpecsB = {
  // AUTECH's November 1994 period catalog has four real C23 columns.
  // The 2WD gasoline was already catalogued. Add the diesel and the two
  // genuinely different 4WD configurations. The scan contains no certified
  // turning radius or fuel economy, so neither is inferred from another C23.
  'serena:0': [
    // November 1994 Kitakitsune catalogue: guard-fitted body is 120mm
    // longer than guard-free cars. The masses in AT parentheses include
    // that standard guard, while panoramic roof and ABS add option mass.
    ...[
      ['2WD', 'ガソリン', 'E-KBC23', 1870, 1470, 'SR20DE 1.998L ガソリン・4速AT'],
      ['2WD', 'ディーゼルターボ', 'Y-KVC23', 1870, 1540, 'CD20T 1.973L ディーゼルターボ・4速AT'],
      ['4WD', 'ガソリン', 'E-KBNC23', 1915, 1600, 'SR20DE 1.998L ガソリン・4速AT'],
      ['4WD', 'ディーゼルターボ', 'Y-KVNC23', 1915, 1660, 'CD20T 1.973L ディーゼルターボ・4速AT'],
    ].map(([drive, fuel, code, height, weight, powertrain]) => ({
      id: `autech-199411-serena-c23-kitakitsune-${code.toLowerCase()}-at-guard`,
      grade: `1994年11月 キタキツネ ${fuel}・${drive}・8人乗り（同月カタログ、4速AT、専用グリルガード装着、ABS・パノラマルーフ非装着）`,
      code, length: 4475, width: 1695, height, wheelbase: 2735,
      seats: 8, weight, drive, powertrain, source: c23KitakitsuneSource,
      sourceTableColumn: `キタキツネ / ${drive} / ${code} / 8 / November 1994 4AT guard fitted without ABS or panoramic roof`,
    })),
    ...[
    ['2WD', 'ディーゼルターボ', 'Y-KVC23', 1830, 1590, 'CD20T 2.0L ディーゼルターボ・AT'],
    ['4WD', 'ガソリン', 'E-KBNC23', 1875, 1650, 'SR20DE 2.0L ガソリン・AT'],
    ['4WD', 'ディーゼルターボ', 'Y-KVNC23', 1875, 1710, 'CD20T 2.0L ディーゼルターボ・AT'],
  ].map(([drive, fuel, code, height, weight, powertrain]) => ({
    id: `autech-199411-serena-c23-urban-${code.toLowerCase()}`,
    grade: `1994年11月 アーバンリゾート ${fuel}・${drive}・6人乗り（専用オプション非装着）`,
    code, length: 4355, width: 1695, height, wheelbase: 2735,
    seats: 6, weight, drive, powertrain, source: c23UrbanSource,
    sourceTableColumn: `アーバンリゾート / ${drive} / ${code} / 6 / ${fuel} / 1994-11 no options`,
  })),
  ],
  // The launch P15's first-generation e-POWER uses EM57, with 1,610mm
  // height and 21.6km/L; 2024 second-generation e-POWER switches to EM47,
  // 1,605mm and different certification. AUTECH's own 2022 dimension
  // matrix is 40mm longer than the regular 2022/24 model. Its type codes
  // are explicitly the base car's, and actual registration mass can vary;
  // do not borrow standard-car fuel economy or registration weight.
  'kicks:0': [
    {
      id: 'nissan-202006-kicks-p15-x-first-epower-ff',
      grade: '2020年6月 X 初代e-POWER・2WD・5人乗り（メーカーオプション非装着）',
      code: '6AA-P15', length: 4290, width: 1760, height: 1610,
      wheelbase: 2620, turningRadius: 5.1, seats: 5, weight: 1350,
      drive: 'FF', powertrain: 'HR12DE 1.198L 発電用ガソリン＋EM57前輪モーター・初代シリーズ式e-POWER',
      fuelEconomy: { cycle: 'WLTC', kmPerL: 21.6 }, source: kicksLaunchSource,
      releaseSource: 'https://global.nissannews.com/ja-JP/releases/200624-01-j',
      sourceTableColumn: 'X / 2WD / 6AA-P15 / 5 / June 2020 without options',
    },
    ...[
      ['2WD', '6AA-RP15', 1360, 'HR12DE 1.198L 発電用ガソリン＋EM47前輪モーター・シリーズ式e-POWER'],
      ['4WD', '6AA-SNP15', 1480, 'HR12DE 1.198L 発電用ガソリン＋EM47前輪／MM48後輪モーター・シリーズ式e-POWER／e-4ORCE'],
    ].map(([drive, code, catalogDesignWeight, powertrain]) => ({
      id: `nissan-202211-kicks-p15-autech-${drive.toLowerCase()}`,
      grade: `2022年11月 AUTECH ${drive}・5人乗り（同月諸元表、専用エアロ、型式はベース車、車重は持込み登録時に実測）`,
      code, length: 4330, width: 1760, height: 1605,
      wheelbase: 2620, turningRadius: 5.1, seats: 5, drive, powertrain,
      source: kicksAutechSource,
      sourceTableColumn: `AUTECH / ${drive} / ${code} / 5 / 2022-11 catalog design weight ${catalogDesignWeight}kg, actual registration measured`,
    })),
  ],
  // B4 post-facelift and BB full-model-change NA 4WD share a 3,395 mm
  // length but differ in height, weight, mild-hybrid drivetrain and WLTC.
  // The B4 X turbo 4WD also fills a different engine/chassis combination.
  'roox:0': [
    ['S', '5AA-B47A', 1010, 4.5, 19.0, false],
    ['Xターボ', '4AA-B48A', 1030, 4.5, 17.5, true],
  ].map(([trim, code, weight, turningRadius, economy, turbo]) => ({
    id: `nissan-202306-roox-b4-${trim === 'S' ? 's' : 'x-turbo'}-4wd`,
    grade: `2023年6月 ${trim} 4WD・4人乗り（4月発表・6月下旬発売の改良型、メーカーオプション非装着）`,
    code, length: 3395, width: 1475, height: 1800,
    wheelbase: 2495, turningRadius, seats: 4, weight, drive: '4WD',
    powertrain: `BR06 0.659L ガソリン${turbo ? 'ターボ' : ''}＋SM21マイルドハイブリッド・CVT`,
    fuelEconomy: { cycle: 'WLTC', kmPerL: economy }, source: rooxB4Source,
    releaseSource: 'https://global.nissannews.com/ja-JP/releases/230417-01-j',
    sourceTableColumn: `${trim} / 4WD / ${code} / 4 / June 2023 no options`,
  })),
  'roox:1': [{
    id: 'nissan-202509-roox-bb-s-na-4wd',
    grade: '2025年9月 S NA・4WD・4人乗り（メーカーオプション非装着）',
    code: '5BA-BB5A', length: 3395, width: 1475, height: 1805,
    wheelbase: 2495, turningRadius: 4.5, seats: 4, weight: 1010,
    drive: '4WD', powertrain: 'BR06 0.659L ガソリン・CVT',
    fuelEconomy: { cycle: 'WLTC', kmPerL: 18.8 }, source: rooxBBSource,
    releaseSource: 'https://global.nissannews.com/ja-JP/releases/250919-01-j',
    sourceTableColumn: 'S / 4WD / 5BA-BB5A / 4 / September 2025 no options',
  }],
  // October 2000 E50 Kid's Version is a seven-seat VQ35DE 4AT, unlike the
  // already catalogued October 1998 eight-seat 3.3L Rider. The PDF also
  // distinguishes 2WD and 4WD dimensions and explicitly excludes optional
  // rear TV, twin sunroof and navigation from the weights below.
  // AUTECH's 1998 history pairs its four base types with engines and drive;
  // three unrepresented diesel/4WD combinations follow the Kid's matrix.
  'elgrand:0': [
    ...[
    ['2WD', 'GH-APE50', 1940, 1980],
    ['4WD', 'GH-APWE50', 1945, 2030],
    ].map(([drive, code, height, weight]) => ({
    id: `autech-200010-elgrand-e50-kids-${drive.toLowerCase()}`,
    grade: `2000年10月 Kid'sバージョン 3.5L ガソリン・${drive}・7人乗り（後席テレビ・ツインサンルーフ・ナビ非装着、AUTECH扱い）`,
    code, length: 4740, width: 1775, height, wheelbase: 2900,
    turningRadius: 5.6, seats: 7, weight, drive,
    powertrain: 'VQ35DE 3.498L ガソリン・4速AT（プレミアムガソリン）',
    source: e50KidsSource,
    releaseSource: 'https://global.nissannews.com/ja-JP/releases/kids_20001025',
    sourceTableColumn: `Kid'sバージョン / ${drive} / ${code} / 7 / no rear TV, twin sunroof or navigation`,
    })),
    ...[
      ['2WD', 'KD-AVE50', 1925, '3.2L ディーゼルターボ・4速AT'],
      ['4WD', 'E-ALWE50', 1930, '3.3L ガソリン・4速AT'],
      ['4WD', 'KD-AVWE50', 1930, '3.2L ディーゼルターボ・4速AT'],
    ].map(([drive, code, height, powertrain]) => ({
      id: `autech-199810-elgrand-e50-rider-${code.toLowerCase()}`,
      grade: `1998年10月 ライダー ${powertrain.includes('ディーゼル') ? '3.2Lディーゼルターボ' : '3.3Lガソリン'}・${drive}・8人乗り（型式はベース車）`,
      code, length: 4800, width: 1775, height, seats: 8, drive, powertrain,
      source: e50RiderHistory,
      sourceHistoryRow: `ライダー / ${drive} / ${code} / 8 / 1998-10 AUTECH history`,
    })),
    // The October 1998 camping conversion has its own 4,740 mm body and
    // eight-seat/three-person sleeping layout. The PDF presents the four
    // engine/drive columns and explicitly describes 8-number registration.
    // Option packages change weight, which is intentionally left unset.
    ...[
      ['2WD', 'E-ALE50', 1940, 'VG33E 3.274L ガソリン・4速AT'],
      ['2WD', 'KD-AVE50', 1940, 'QD32ETi 3.153L ディーゼルターボ・4速AT'],
      ['4WD', 'E-ALWE50', 1945, 'VG33E 3.274L ガソリン・4速AT'],
      ['4WD', 'KD-AVWE50', 1945, 'QD32ETi 3.153L ディーゼルターボ・4速AT'],
    ].map(([drive, code, height, powertrain]) => ({
      id: `autech-199810-elgrand-e50-fieldbase-${code.toLowerCase()}`,
      grade: `1998年10月 フィールドベース ${powertrain.includes('ディーゼル') ? '3.2Lディーゼルターボ' : '3.3Lガソリン'}・${drive}・8人乗り（同月カタログ、標準キャンプ装備、ラウンジパッケージ非装着）`,
      code, length: 4740, width: 1775, height, wheelbase: 2900,
      turningRadius: 5.6, seats: 8, drive, powertrain,
      source: e50FieldbaseSource,
      releaseSource: 'https://global.nissannews.com/ja-JP/releases/19971031-02-j',
      sourceTableColumn: `フィールドベース / ${drive} / ${code} / 8 / 1998-10 catalog without lounge package`,
    })),
  ],
  // October 2007 E51 AUTECH catalog: two engine tunes crossed with the two
  // drives; one body, without the optional 1,960 mm roof spoiler. The PDF's
  // mass parenthesis and 4WD economy depend on equipment, so both are omitted.
  'elgrand:1': [
    ['ライダー ハイパフォーマンススペック', '2WD', 'CBA-E51', 'VQ35DE 3.498L ガソリン・AUTECHエンジンチューン・5AT'],
    ['ライダー ハイパフォーマンススペック', '4WD', 'CBA-NE51', 'VQ35DE 3.498L ガソリン・AUTECHエンジンチューン・5AT'],
    ['ライダー パフォーマンススペック', '2WD', 'CBA-ME51', 'VQ25DE 2.495L ガソリン・5AT'],
    ['ライダー パフォーマンススペック', '4WD', 'CBA-MNE51', 'VQ25DE 2.495L ガソリン・5AT'],
  ].map(([trim, drive, code, powertrain]) => ({
    id: `autech-200710-elgrand-e51-${code.slice(4).toLowerCase()}-${trim.includes('ハイ') ? 'high' : 'performance'}`,
    grade: `2007年10月 ${trim} ${drive}・8人乗り（AUTECH仕様、ルーフスポイラー非装着）`,
    code, length: 4880, width: 1795, height: 1900, wheelbase: 2950,
    turningRadius: 5.7, seats: 8, drive, powertrain, source: e51AutechSource,
    releaseSource: 'https://www.autech.co.jp/release/2007.html',
    sourceTableColumn: `${trim} / ${drive} / ${code} / 8 / without optional roof spoiler`,
  })).concat({
    // The E51 launch Rider's 4WD body/weight differ from the later 2007
    // performance trims and the established 2002 2WD Rider. Optional roof
    // spoiler raises overall height; navigation/curtains/sunroof raise mass.
    id: 'autech-200210-elgrand-e51-rider-4wd-no-options',
    grade: '2002年10月 ライダー 3.5L ガソリン・4WD・8人乗り（大型ルーフスポイラー・ナビ・電動カーテン・ツインサンルーフ非装着）',
    code: 'UA-NE51', length: 4850, width: 1795, height: 1900,
    wheelbase: 2950, turningRadius: 5.7, seats: 8, weight: 2130,
    drive: '4WD', powertrain: 'VQ35DE 3.498L ガソリン・5速AT（プレミアムガソリン）',
    source: e51LaunchRiderSource,
    releaseSource: 'https://global.nissannews.com/ja-JP/releases/021002-02',
    sourceTableColumn: 'ライダー / 4WD / UA-NE51 / 8 / no optional spoiler, navigation, curtains or twin sunroof',
  }),
  // AUTECH's 2006 C25 table specifies the completed option-fitted vehicles.
  // Its model code is explicitly the base Nissan chassis; the special
  // exterior/height and registration treatment are not projected onto 20S.
  'serena:2': [
    // December 2007 AUTECH: the higher tune changes compression/cams and
    // specifies premium fuel, while both body-tuned trims retain their own
    // measured mass. They must not be classified as the regular Rider.
    ...[
      ['ハイパフォーマンススペック', '2WD', 'DBA-C25', 1820, 1650, 'MR20DE 1.997L ガソリン・AUTECHエンジン/ボディチューン・CVT（プレミアムガソリン）'],
      ['パフォーマンススペック', '2WD', 'DBA-C25', 1820, 1640, 'MR20DE 1.997L ガソリン・AUTECHボディチューン・CVT（レギュラーガソリン）'],
      ['ハイパフォーマンススペック', '4WD', 'DBA-NC25', 1850, 1730, 'MR20DE 1.997L ガソリン・AUTECHエンジン/ボディチューン・CVT（プレミアムガソリン）'],
      ['パフォーマンススペック', '4WD', 'DBA-NC25', 1850, 1720, 'MR20DE 1.997L ガソリン・AUTECHボディチューン・CVT（レギュラーガソリン）'],
    ].map(([tune, drive, code, height, weight, powertrain]) => ({
      id: `autech-200712-serena-c25-rider-${tune === 'ハイパフォーマンススペック' ? 'high' : 'performance'}-${drive.toLowerCase()}`,
      grade: `2007年12月 ライダー ${tune} ${drive}・8人乗り（メーカーオプション非装着、型式はベース車）`,
      code, length: 4715, width: 1740, height, wheelbase: 2860, turningRadius: 5.7,
      seats: 8, weight, drive, powertrain, source: c25RiderPerformanceSource,
      releaseSource: 'https://www.autech.co.jp/release/20071219_01.html',
      sourceTableColumn: `ライダー ${tune} / ${drive} / ${code} / 8 / December 2007 no factory options`,
    })),
    ...[
    ['ライダーS', '2WD', 'DBA-C25', 1820, 1630],
    ['アクシス', '4WD', 'DBA-NC25', 1850, 1720],
  ].map(([trim, drive, code, height, weight]) => ({
    id: `autech-200606-serena-c25-${trim === 'ライダーS' ? 'rider-s' : 'axis'}-${drive.toLowerCase()}`,
    grade: `2006年6月 ${trim} 2.0L ガソリン・${drive}・8人乗り（AUTECH扱いオプション装着諸元、型式はベース車）`,
    code, length: 4690, width: 1695, height, wheelbase: 2860,
    turningRadius: 5.7, seats: 8, weight,
    drive, powertrain: 'MR20DE 1.997L ガソリン・CVT', source: c25AutechSource,
    sourceTableColumn: `${trim} / ${drive} / ${code} / 8 / AUTECH option-equipped 2006 catalog`,
  })),
  ],
  // June 2000 C24 Kid's Version: the existing 2WD record has a different
  // chassis designation. The original AUTECH table verifies this 4WD-only
  // column, with no rear television (which changes its certified weight).
  'serena:1': [
    // September 2002 catalog: each roof/drive column has a different
    // length, height or mass. Panoramic roof raises the standard body by
    // 60mm and must not be silently merged into these no-option figures.
    ...[
      ['標準ルーフ', '2WD', 'UA-TC24', 4650, 1825, 1560, 'QR20DE 1.998L ガソリン・ハイパーCVT'],
      ['ハイルーフ', '2WD', 'UA-TC24', 4610, 1940, 1570, 'QR20DE 1.998L ガソリン・ハイパーCVT'],
      ['標準ルーフ', '4WD', 'UA-TNC24', 4650, 1825, 1610, 'QR20DE 1.998L ガソリン・4速AT'],
      ['ハイルーフ', '4WD', 'UA-TNC24', 4610, 1940, 1620, 'QR20DE 1.998L ガソリン・4速AT'],
    ].map(([roof, drive, code, length, height, weight, powertrain]) => ({
      id: `autech-200209-serena-c24-kitakitsune-${roof === '標準ルーフ' ? 'standard' : 'high'}-${drive.toLowerCase()}`,
      grade: `2002年9月 キタキツネ ${roof} ${drive}・8人乗り（同月カタログ、パノラマルーフ非装着）`,
      code, length, width: 1695, height, wheelbase: 2695, turningRadius: 5.5,
      seats: 8, weight, drive, powertrain, source: c24KitakitsuneSource,
      sourceTableColumn: `キタキツネ ${roof} / ${drive} / ${code} / 8 / September 2002 without optional panorama roof`,
    })),
    {
      id: 'autech-200006-serena-c24-kids-4wd-no-rear-tv',
      grade: '2000年6月 Kid\'sバージョン 2.0L ガソリン・4WD・8人乗り（後席テレビ非装着、AUTECH仕様）',
      code: 'GF-PNC24', length: 4520, width: 1695, height: 1940,
      wheelbase: 2695, turningRadius: 5.5, seats: 8, weight: 1660,
      drive: '4WD', powertrain: 'SR20DE 1.998L ガソリン・ハイパーCVT',
      source: c24KidsSource,
      releaseSource: 'https://global.nissannews.com/ja-JP/releases/high-roof-models-added-to-serena-lineup-together-with-implementation-of-further-improvements-j',
      sourceTableColumn: "Kid'sバージョン / 4WD / GF-PNC24 / 8 / no rear television",
    },
  ],
  // October 2024 C28: the wide Highway STAR body with conventional 4WD
  // and the 7-seat e-4ORCE variant use different certified types and WLTC.
  'serena:5': [
    // The February 2026 facelift refreshed Highway STAR V and LUXION's
    // front end; Nissan's March specification sheet separates 2WD gasoline,
    // 2WD e-POWER and 4WD e-4ORCE, with different seats and certified WLTC.
    ...[
      ['ハイウェイスターV', '5BA-FC28', '2WD', 8, 4765, 1715, 1870, 1690, 13.0, 'MR20DD 1.997L ガソリン・CVT', 'gas-highway-star-v', '日産オリジナルナビ取付パッケージ装着車'],
      ['ハイウェイスターV', '5BA-FNC28', '4WD', 8, 4765, 1715, 1895, 1790, 11.6, 'MR20DD 1.997L ガソリン・CVT（オートコントロール4WD）', 'gas-highway-star-v', '4WD主要諸元列・ナビ装着は個体別確認'],
      ['e-POWER X', '6AA-GC28', '2WD', 8, 4690, 1695, 1870, 1790, 20.3, 'HR14DDe 1.433L 発電用ガソリン＋EM57前輪モーター・シリーズ式e-POWER', 'epower-x', '標準仕様'],
      ['e-POWER ハイウェイスターV', '6AA-GFC28', '2WD', 8, 4765, 1715, 1870, 1810, 19.0, 'HR14DDe 1.433L 発電用ガソリン＋EM57前輪モーター・シリーズ式e-POWER', 'epower-highway-star-v', '日産オリジナルナビ取付パッケージ装着車'],
      ['e-POWER LUXION', '6AA-GFC28', '2WD', 7, 4765, 1715, 1885, 1850, 18.1, 'HR14DDe 1.433L 発電用ガソリン＋EM57前輪モーター・シリーズ式e-POWER', 'epower-luxion', 'NissanConnectインフォテインメントシステム装着車'],
      ['e-4ORCE ハイウェイスターV', '6AA-SFNC28', '4WD', 7, 4765, 1715, 1885, 1930, 16.0, 'HR14DDe 1.433L 発電用ガソリン＋EM57前輪／MM48後輪モーター・シリーズ式e-POWER／e-4ORCE', 'e4orce-highway-star-v', '日産オリジナルナビ取付パッケージ装着車'],
    ].map(([trim, code, drive, seats, length, width, height, weight, economy, powertrain, idPart, equipment]) => ({
      id: `nissan-202602-serena-c28-${idPart}-${drive.toLowerCase()}`,
      grade: `2026年2月 ${trim} ${drive}・${seats}人乗り（マイナーチェンジ後、${equipment}）`,
      code, length, width, height, wheelbase: 2870, turningRadius: 5.7,
      seats, weight, drive, powertrain,
      fuelEconomy: { cycle: 'WLTC', kmPerL: economy },
      source: c28FaceliftSource,
      releaseSource: 'https://global.nissannews.com/ja-JP/releases/251218-01-j',
      sourceTableColumn: `${trim} / ${drive} / ${code} / ${seats} / February 2026 / ${equipment}`,
    })),
    {
      id: 'nissan-202410-serena-highway-star-v-gas-4wd-eight',
      grade: '2024年10月 ハイウェイスターV 2.0L ガソリン・4WD・8人乗り',
      code: '5BA-FNC28', length: 4765, width: 1715, height: 1895,
      wheelbase: 2870, turningRadius: 5.7, seats: 8, weight: 1790,
      drive: '4WD', powertrain: 'MR20DD 1.997L ガソリン・CVT（オートコントロール4WD）',
      fuelEconomy: { cycle: 'WLTC', kmPerL: 11.6 }, source: c28Source,
      sourceTableColumn: 'ハイウェイスターV / 4WD / 5BA-FNC28 / 8 / October 2024',
    },
    {
      id: 'nissan-202411-serena-highway-star-v-e4orce-seven',
      grade: '2024年11月 e-4ORCE ハイウェイスターV 1.4L 発電・4WD・7人乗り',
      code: '6AA-SFNC28', length: 4765, width: 1715, height: 1885,
      wheelbase: 2870, turningRadius: 5.7, seats: 7, weight: 1930,
      drive: '4WD', powertrain: 'HR14DDe 1.433L 発電用ガソリン＋EM57前輪／MM48後輪モーター・シリーズ式e-POWER／e-4ORCE',
      fuelEconomy: { cycle: 'WLTC', kmPerL: 16.1 }, source: c28Source,
      releaseSource: 'https://global.nissannews.com/ja-JP/releases/241101-01-j',
      sourceTableColumn: 'e-4ORCE ハイウェイスターV / 4WD / 6AA-SFNC28 / 7 / November 2024',
    },
  ],
  // December 2020 KF: the 2.5L naturally aspirated and updated 2.2L
  // diesel/6AT columns were not represented at this model year. The diesel
  // 6MT and the 2018 25T turbo already have separate historical records.
  'cx-5:0': [
    // Mazda's November 2016 launch sheet predates the February 2017 sale.
    // Its 4,545 x 1,840 body, JC08 certification and DBA/LDA types differ
    // materially from the later 2020 WLTC Smart Edition records.
    ...[
      ['20S', '2WD', 'DBA-KFEP', 16.0, 'PE-VPS 1.997L ガソリン・6速AT'],
      ['25S', '4WD', 'DBA-KF5P', 14.6, 'PY-VPS 2.488L ガソリン・6速AT'],
      ['XD', '2WD', 'LDA-KF2P', 18.0, 'SH-VPTS 2.188L ディーゼルターボ・6速AT'],
      ['XD', '4WD', 'LDA-KF2P', 17.6, 'SH-VPTS 2.188L ディーゼルターボ・6速AT'],
    ].map(([trim, drive, code, economy, powertrain]) => ({
      id: `mazda-201702-cx5-kf-launch-${trim.toLowerCase()}-${drive.toLowerCase()}`,
      grade: `2017年2月 ${trim} ${drive}・5人乗り（初期KF系、17インチ標準、メーカーオプション非装着）`,
      code, length: 4545, width: 1840, height: 1690, wheelbase: 2700,
      turningRadius: 5.5, seats: 5, drive, powertrain,
      fuelEconomy: { cycle: 'JC08', kmPerL: economy }, source: cx5LaunchSource,
      releaseSource: 'https://newsroom.mazda.com/ja/publicity/release/2016/201612/161215a.html',
      sourceTableColumn: `${trim} / ${drive} / ${code} / 5 / November 2016 sheet for February 2017 launch, 17-inch no options`,
    })),
    // The December 2021 major facelift introduced Field Journey on 4WD,
    // with 17-inch all-season tyres and Mi-DRIVE off-road mode. Gasoline
    // 20S and diesel XD have different type/weight/WLTC on the two pages.
    ...[
      ['20S Field Journey', '6BA-KFEP', 1600, 14.0, 'PE-VPS 1.997L SKYACTIV-G 2.0・6EC-AT（レギュラー）', cx5FieldGasSource],
      ['XD Field Journey', '3DA-KF2P', 1690, 16.6, 'SH-VPTS 2.188L SKYACTIV-D 2.2・6EC-AT（軽油）', cx5FieldDieselSource],
    ].map(([trim, code, weight, economy, powertrain, source]) => ({
      id: `mazda-202112-cx5-${trim.startsWith('20S') ? '20s' : 'xd'}-field-journey-4wd`,
      grade: `2021年12月 ${trim} 4WD・6AT・5人乗り（17インチオールシーズンタイヤ、サンルーフ非装着）`,
      code, length: 4575, width: 1845, height: 1690, wheelbase: 2700,
      turningRadius: 5.5, seats: 5, weight, drive: '4WD', powertrain,
      fuelEconomy: { cycle: 'WLTC', kmPerL: economy }, source,
      releaseSource: 'https://newsroom.mazda.com/ja/publicity/release/2021/202111/211108a.html',
      sourceTableColumn: `${trim} / 4WD / ${code} / 5 / 17-inch / December 2021`,
    })),
    ...[
      ['25S', 'FF', '6BA-KF5P', 'PY-RPS 2.488L SKYACTIV-G 2.5・6EC-AT（レギュラー）', 13.8, cx5GasSource],
      ['25S', '4WD', '6BA-KF5P', 'PY-RPS 2.488L SKYACTIV-G 2.5・6EC-AT（レギュラー）', 13.0, cx5GasSource],
      ['XD', 'FF', '3DA-KF2P', 'SH-VPTS 2.188L SKYACTIV-D 2.2・6AT（軽油）', 17.4, cx5DieselSource],
      ['XD', '4WD', '3DA-KF2P', 'SH-VPTS 2.188L SKYACTIV-D 2.2・6AT（軽油）', 16.6, cx5DieselSource],
    ].map(([trim, drive, code, powertrain, economy, source]) => ({
      id: `mazda-202012-cx5-${trim.toLowerCase()}-${drive.toLowerCase()}-6at`,
      grade: `2020年12月 ${trim} ${drive === 'FF' ? '2WD' : '4WD'}・6AT・5人乗り（標準仕様）`,
      code, length: 4545, width: 1840, height: 1690, wheelbase: 2700,
      turningRadius: 5.5, seats: 5, drive, powertrain,
      fuelEconomy: { cycle: 'WLTC', kmPerL: economy }, source,
      sourceTableColumn: `${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 5 / 6AT / December 2020`,
    })),
  ],
  // One D:5 generation, 2025 standard diesel 4WD. The 8-seat P and the
  // 2024 7-seat BLACK Edition have existing rows; these distinguish the
  // conventional G seating arrangement from those previously covered.
  'delica-d5:1': [
    ['G-Power Package', 8, 1950], ['G', 7, 1930],
  ].map(([trim, seats, weight]) => ({
    id: `mitsubishi-202504-delica-d5-${trim.toLowerCase().replaceAll(' ', '-')}-${seats}`,
    grade: `2025年4月 ${trim} 2.2Lディーゼル・4WD・${seats}人乗り（標準仕様）`,
    code: '3DA-CV1W', length: 4800, width: 1795, height: 1875,
    wheelbase: 2850, turningRadius: 5.6, seats, weight, drive: '4WD',
    powertrain: '4N14 2.267L ディーゼル・8AT（軽油）',
    fuelEconomy: { cycle: 'WLTC', kmPerL: 12.6 }, source: d5Source,
    sourceTableColumn: `${trim} / 4WD / 3DA-CV1W / ${seats} / April 2025 standard`,
  })).concat([
    // January 2026 major update remains the D:5's same continuous model
    // generation, but S-AWC and the wheel-arch/body update increase the
    // catalogued width from 1,795 to 1,815mm. Two seating arrangements
    // demonstrate the parking and family-use contrast without repeating
    // every equipment grade in the same six-column PDF.
    ['P', 8, 1990], ['G', 7, 1950],
  ].map(([trim, seats, weight]) => ({
    id: `mitsubishi-202601-delica-d5-sawc-${trim.toLowerCase()}-${seats}`,
    grade: `2026年1月 ${trim} 2.2Lディーゼル・4WD・${seats}人乗り（S-AWC、電動サイドステップ装着時の諸元表基準）`,
    code: '3DA-CV1W', length: 4800, width: 1815, height: 1875,
    wheelbase: 2850, turningRadius: 5.6, seats, weight, drive: '4WD',
    powertrain: '4N14 2.267L ディーゼル・8AT・S-AWC（軽油）',
    fuelEconomy: { cycle: 'WLTC', kmPerL: 12.9 },
    source: d5SawcSource,
    releaseSource: 'https://www.mitsubishi-motors.com/jp/newsroom/newsrelease/2025/20251218_2.html',
    sourceTableColumn: `${trim} / 4WD / 3DA-CV1W / ${seats} / January 2026 with electric side step`,
  }))),
  // October 2025 BA-series launch, standard roof (no optional roof rails).
  // Four distinct engine/drivetrain combinations rather than repeating the
  // identical mechanical specification for every equipment package.
  'delica-mini:1': [
    ['T', 'FF', '4BA-BA2A', 1785, 980, 4.5, 19.5, true],
    ['G', 'FF', '5BA-BA1A', 1785, 970, 4.5, 21.0, false],
    ['T', '4WD', '4BA-BA6A', 1815, 1040, 4.9, 17.8, true],
    ['G', '4WD', '5BA-BA5A', 1815, 1030, 4.9, 18.8, false],
  ].map(([trim, drive, code, height, weight, turningRadius, economy, turbo]) => ({
    id: `mitsubishi-202510-delica-mini-${trim.toLowerCase()}-${drive.toLowerCase()}-standard-roof`,
    grade: `2025年10月 ${trim} ${drive === 'FF' ? '2WD' : '4WD'}・4人乗り（ルーフレール非装着）`,
    code, length: 3395, width: 1475, height, wheelbase: 2495,
    turningRadius, seats: 4, weight, drive,
    powertrain: `BR06 0.659L ${turbo ? 'ガソリンターボ' : 'ガソリン'}・CVT`,
    fuelEconomy: { cycle: 'WLTC', kmPerL: economy }, source: miniSource,
    sourceTableColumn: `${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / no roof rails / October 2025`,
  })),
  // E52's 2010 launch table prints 2WD and 4WD on separate pages. The
  // 250XG FF and both 4WD examples are already catalogued elsewhere.
  'elgrand:2': [
    // December 2018 safety update predates the 2020 bumper/body revision.
    // The 250 Highway STAR S loses/gains 20mm of length across those dates;
    // keep 2018 JC08 separate from the later WLTC readings.
    ...[
      ['350 Highway STAR Premium', '4WD', 'DBA-PNE52', 7, 4945, 2100, 9.2, 'VQ35DE 3.498L ガソリン・エクストロニックCVT-M6（プレミアムガソリン）'],
      ['250 Highway STAR S', '2WD', 'DBA-TE52', 8, 4945, 1930, 10.8, 'QR25DE 2.488L ガソリン・エクストロニックCVT-M6'],
    ].map(([trim, drive, code, seats, length, weight, economy, powertrain]) => ({
      id: `nissan-201812-elgrand-e52-${code.slice(4).toLowerCase()}-${seats}`,
      grade: `2018年12月 ${trim} ${drive}・${seats}人乗り（安全装備仕様向上、メーカーオプション非装着）`,
      code, length, width: 1850, height: 1815, wheelbase: 3000,
      turningRadius: 5.7, seats, weight, drive, powertrain,
      fuelEconomy: { cycle: 'JC08', kmPerL: economy }, source: e52SafetyUpdateSource,
      releaseSource: 'https://global.nissannews.com/ja-JP/releases/181213-01-j',
      sourceTableColumn: `${trim} / ${drive} / ${code} / ${seats} / December 2018 no options`,
    })),
    // October 2020 exterior/safety refresh, 2010 JC08 rows above and the
    // revised WLTC rows below must never be compared as identical cycles.
    ...[
      ['350 Highway STAR Premium Urban CHROME', '4WD', '5BA-PNE52', 7, 4975, 2080, 8.4, 'VQ35DE 3.498L ガソリン・エクストロニックCVT-M6（プレミアムガソリン）'],
      ['350 Highway STAR Premium', '4WD', '5BA-PNE52', 7, 4965, 2080, 8.4, 'VQ35DE 3.498L ガソリン・エクストロニックCVT-M6（プレミアムガソリン）'],
      ['250 Highway STAR S', '2WD', '5BA-TE52', 8, 4965, 1930, 10.0, 'QR25DE 2.488L ガソリン・エクストロニックCVT-M6'],
      ['250 Highway STAR S', '4WD', '5BA-TNE52', 8, 4965, 2000, 9.7, 'QR25DE 2.488L ガソリン・エクストロニックCVT-M6'],
    ].map(([trim, drive, code, seats, length, weight, economy, powertrain]) => ({
      id: `nissan-202010-elgrand-e52-${trim.toLowerCase().replaceAll(' ', '-')}-${code.slice(4).toLowerCase()}-${seats}`,
      grade: `2020年10月 ${trim} ${drive}・${seats}人乗り（改良後、メーカーオプション非装着）`,
      code, length, width: 1850, height: 1815, wheelbase: 3000,
      turningRadius: 5.7, seats, weight, drive, powertrain,
      fuelEconomy: { cycle: 'WLTC', kmPerL: economy }, source: e52FaceliftSource,
      releaseSource: 'https://global.nissannews.com/ja-JP/releases/201012-01-j',
      sourceTableColumn: `${trim} / ${drive} / ${code} / ${seats} / October 2020 no options`,
    })),
    {
      id: 'nissan-201008-elgrand-350-premium-ff-seven',
      grade: '2010年8月 350 Highway STAR Premium 3.5L ガソリン・2WD・7人乗り（オプション非装着）',
      code: 'DBA-PE52', length: 4915, width: 1850, height: 1815,
      wheelbase: 3000, turningRadius: 5.7, seats: 7, weight: 2050,
      drive: 'FF', powertrain: 'VQ35DE 3.498L ガソリン・エクストロニックCVT-M6',
      fuelEconomy: { cycle: 'JC08', kmPerL: 9.4 }, source: elgrandSource,
      sourceTableColumn: '350 Highway STAR Premium / 2WD / DBA-PE52 / 7 / no options',
    },
    {
      id: 'nissan-201008-elgrand-250-urban-black-ff-seven',
      grade: '2012年12月 250 Highway STAR Urban CHROME Black Leather 2.5L・2WD・7人乗り（オプション非装着）',
      code: 'DBA-TE52', length: 4945, width: 1850, height: 1815,
      wheelbase: 3000, turningRadius: 5.7, seats: 7, weight: 1940,
      drive: 'FF', powertrain: 'QR25DE 2.488L ガソリン・エクストロニックCVT-M6',
      fuelEconomy: { cycle: 'JC08', kmPerL: 10.8 }, source: elgrandSource,
      releaseSource: 'https://global.nissannews.com/ja-JP/releases/121122-01-j',
      sourceTableColumn: '250 Highway STAR Urban CHROME Black Leather / 2WD / DBA-TE52 / 7 / no options',
    },
    // The December 2012 Rider equipment revision has a 4,980 mm custom
    // bumper (2010 standard E52 is shorter). The catalog separates QR25DE
    // eight-seat FF from VQ35DE seven-seat 4WD; option-dependent mass and
    // economy are deliberately not projected from the base vehicle.
    ...[
      ['2WD', 'DBA-TE52', 8, 'QR25DE 2.488L ガソリン・エクストロニックCVT-M6'],
      ['4WD', 'DBA-PNE52', 7, 'VQ35DE 3.498L ガソリン・エクストロニックCVT-M6'],
    ].map(([drive, code, seats, powertrain]) => ({
      id: `autech-201212-elgrand-e52-rider-${drive.toLowerCase()}-${seats}`,
      grade: `2012年12月 ライダー ${powertrain.startsWith('QR') ? '2.5L' : '3.5L'} ガソリン・${drive}・${seats}人乗り（AUTECH仕様、専用大型ルーフスポイラー非装着）`,
      code, length: 4980, width: 1850, height: 1815,
      wheelbase: 3000, turningRadius: 5.7, seats, drive, powertrain,
      source: e52Rider2012Source,
      releaseSource: 'https://www.autech.co.jp/release/20121122_01.html',
      sourceTableColumn: `ライダー / ${drive} / ${code} / ${seats} / December 2012 without optional spoiler`,
    })),
  ],
}
