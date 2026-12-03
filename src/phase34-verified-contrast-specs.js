// Nissan's January 2013 archive distinguishes normal Highway Star from
// its idling-stop variant; their 930/940 kg and JC08 20.8/22.2 columns
// must not be merged. Mazda's 2012 launch sheet separately lists 20S AWD.
const rooxSpec = 'https://history.nissan.co.jp/ROOX/VA0/0912/PDF/roox_specification.pdf#page=1'
const roox = (name, drive, weight, economy, column, gradeSource) => ({
  id: `nissan-201301-roox-phase34-${column}`,
  grade: `2013年1月 ${name}・${drive === 'FF' ? '2WD' : '4WD'}・CVT・4人乗り（2013年1月版諸元）`,
  code: 'DBA-ML21S', length: 3395, width: 1475,
  height: drive === 'FF' ? 1735 : 1745, wheelbase: 2400,
  turningRadius: 4.5, seats: 4, weight, drive,
  powertrain: 'K6A 0.658L ガソリン・CVT',
  fuelEconomy: { cycle: 'JC08', kmPerL: economy },
  source: rooxSpec, gradeSource,
  sourceTableColumn: `${name} / ${drive === 'FF' ? '2WD' : '4WD'} / DBA-ML21S / 4 / 2013年1月版 column ${column}`,
})

export const phase34VerifiedContrastSpecs = {
  'roox:2': [
    roox('ハイウェイスター', 'FF', 930, 20.8, '5', 'https://history.nissan.co.jp/ROOX/VA0/0912/va00912g03.html?gradeID=G03&model=ROOX'),
    roox('ハイウェイスター', '4WD', 980, 18.6, '6', 'https://history.nissan.co.jp/ROOX/VA0/0912/va00912g07.html?gradeID=G07&model=ROOX'),
    roox('ハイウェイスター アイドリングストップ', 'FF', 940, 22.2, '7', 'https://history.nissan.co.jp/ROOX/VA0/0912/va00912g25.html?gradeID=G25&model=ROOX'),
  ],
  'cx-5:2': [{
    id: 'mazda-201202-cx5-ke-20s-awd-phase34',
    grade: '2012年2月 20S SKYACTIV-G 2.0・4WD・6EC-AT・5人乗り（発売時標準装備）',
    code: 'DBA-KEEAW', length: 4540, width: 1840, height: 1705,
    wheelbase: 2700, seats: 5, weight: 1510, drive: '4WD',
    powertrain: 'PE-VPS 1.997L ガソリン・SKYACTIV-DRIVE 6EC-AT',
    fuelEconomy: { cycle: 'JC08', kmPerL: 15.6 },
    source: 'https://newsroom.mazda.com/ja/publicity/release/2012/201202/120216a.html',
    codeSource: 'https://www2.mazda.co.jp/service/recall/ima/20151203113/',
    sourceColumn: '20S / 4WD / 6EC-AT / 1510kg / JC08 15.6',
  }],
}
