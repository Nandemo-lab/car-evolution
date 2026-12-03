// August 2010 E52 archive: three distinct standard-weight Highway STAR
// setups absent from the existing 250XG and Premium comparison rows.
const source = 'https://history.nissan.co.jp/ELGRAND/E52/1008/PDF/elgrand_specification.pdf#page=1'
const gradeSource = gradeId => `https://history.nissan.co.jp/ELGRAND/E52/1008/e521008g${gradeId}.html?gradeID=G${gradeId}&model=ELGRAND`
const row = ({ id, trim, code, drive, seats, weight, engine, fuel, economy, gradeId, condition }) => ({
  id: `nissan-e52-201008-${id}`,
  grade: `2010年8月 ${trim}・${drive === 'FF' ? '2WD' : '4WD'}・${seats}人乗り（メーカーオプション非装着）`,
  code, length: 4915, width: 1850, height: 1815, wheelbase: 3000,
  turningRadius: 5.7, seats, weight, drive,
  powertrain: `${engine} ${fuel}・エクストロニックCVT-M6`,
  fuelEconomy: { cycle: 'JC08', kmPerL: economy },
  source, gradeSource: gradeSource(gradeId),
  sourceTableColumn: `${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / ${seats} / 個別グレードG${gradeId}`,
  sourceCondition: `2010年8月版の標準重量。${condition}`,
})

export const phase64NissanElgrandE52LaunchSpecs = {
  'elgrand:2': [
    row({ id: '250-highway-ff-eight', trim: '250Highway STAR', code: 'DBA-TE52', drive: 'FF', seats: 8, weight: 1920, engine: 'QR25DE 2.488L', fuel: 'レギュラーガソリン', economy: 10.8, gradeId: '05', condition: '225/55R18。個別グレードページのJC08値。' }),
    row({ id: '250-highway-4wd-seven', trim: '250Highway STAR', code: 'DBA-TNE52', drive: '4WD', seats: 7, weight: 1980, engine: 'QR25DE 2.488L', fuel: 'レギュラーガソリン', economy: 10.4, gradeId: '10', condition: '225/55R18。オプションで2000kg以上の場合JC08 10.2km/Lとなるため別条件。' }),
    row({ id: '350-highway-4wd-eight', trim: '350Highway STAR', code: 'DBA-PNE52', drive: '4WD', seats: 8, weight: 2060, engine: 'VQ35DE 3.498L', fuel: 'プレミアムガソリン', economy: 9.2, gradeId: '09', condition: '225/55R18。オプションで2110kg以上の場合JC08 9.0km/Lとなるため別条件。' }),
  ],
}
