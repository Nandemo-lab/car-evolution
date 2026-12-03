// The same archived E52 Nissan table has separate seven/eight-seat and
// front/all-wheel-drive grade pages. This adds only missing combinations.
const source = 'https://history.nissan.co.jp/ELGRAND/E52/1008/PDF/elgrand_specification.pdf#page=1'
const row = ({ trim, drive, seats, weight, economy, gradeId, engine, code, condition }) => ({
  id: `nissan-e52-201008-highway-seat-drive-g${gradeId}`,
  grade: `2010年8月 ${trim}・${drive === 'FF' ? '2WD' : '4WD'}・${seats}人乗り（メーカーオプション非装着）`,
  code, length: 4915, width: 1850, height: 1815, wheelbase: 3000,
  turningRadius: 5.7, weight, seats, drive,
  powertrain: `${engine} ${engine === 'QR25DE 2.488L' ? 'レギュラー' : 'プレミアム'}ガソリン・エクストロニックCVT-M6`,
  fuelEconomy: { cycle: 'JC08', kmPerL: economy }, source,
  gradeSource: `https://history.nissan.co.jp/ELGRAND/E52/1008/e521008g${gradeId}.html?gradeID=G${gradeId}&model=ELGRAND`,
  sourceTableColumn: `${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / ${seats} / 個別グレードG${gradeId}`,
  sourceCondition: `2010年8月版の標準重量・225/55R18。${condition}`,
})

export const phase65NissanElgrandE52SeatDriveSpecs = {
  'elgrand:2': [
    row({ trim: '250Highway STAR', drive: 'FF', seats: 7, weight: 1920, economy: 10.8, gradeId: '04', engine: 'QR25DE 2.488L', code: 'DBA-TE52', condition: '7人乗り。2WD・8人乗りと車両総重量が異なる。' }),
    row({ trim: '250Highway STAR', drive: '4WD', seats: 8, weight: 1980, economy: 10.4, gradeId: '11', engine: 'QR25DE 2.488L', code: 'DBA-TNE52', condition: '8人乗り。オプション装着で2000kg以上はJC08 10.2km/L。' }),
    row({ trim: '350Highway STAR', drive: 'FF', seats: 7, weight: 2000, economy: 9.4, gradeId: '02', engine: 'VQ35DE 3.498L', code: 'DBA-PE52', condition: '7人乗り。プレミアムガソリン指定。' }),
    row({ trim: '350Highway STAR', drive: 'FF', seats: 8, weight: 2000, economy: 9.4, gradeId: '03', engine: 'VQ35DE 3.498L', code: 'DBA-PE52', condition: '8人乗り。プレミアムガソリン指定。' }),
    row({ trim: '350Highway STAR', drive: '4WD', seats: 7, weight: 2060, economy: 9.2, gradeId: '08', engine: 'VQ35DE 3.498L', code: 'DBA-PNE52', condition: '7人乗り。オプション装着で2110kg以上はJC08 9.0km/L。プレミアムガソリン指定。' }),
  ],
}
