// Launch-era Mitsubishi D:5 matrix. Only G seven seats and M eight seats
// differ in measured configuration from the 2024/2025 entries already held.
const delicaSource = 'https://www.mitsubishi-motors.co.jp/lineup/delica_d5_standard/spec/pdf/delica_d5_spec_figure.pdf#page=1'
const delica = (trim, seats, weight) => ({
  id: `mitsubishi-201902-delica-d5-${trim.toLowerCase()}-${seats}`,
  grade: `2019年2月 ${trim} ディーゼル・8AT・4WD・${seats}人乗り（諸元表掲載重量）`,
  code: '3DA-CV1W', length: 4800, width: 1795, height: 1875,
  wheelbase: 2850, turningRadius: 5.6, seats, weight, drive: '4WD',
  powertrain: '4N14 2.267L クリーンディーゼル・8AT（軽油）',
  fuelEconomy: { cycle: 'WLTC', kmPerL: 12.6 },
  source: delicaSource,
  releaseSource: 'https://www.mitsubishi-motors.com/jp/newsroom/newsrelease/2019/20190215_1.html',
  sourceTableColumn: `${trim} / 4WD / 3DA-CV1W / ${seats} / ${weight}kg`,
  sourceCondition: '諸元表の車両重量。メーカーオプションの電動サイドステップ非装着車は20kg減。',
})

// Each Subaru U-Car grade record fixes the sedan/wagon/Outback body, catalog
// month, engine code, drivetrain, mass and fuel cycle separately. Identical
// weights on another body or engine are not interchangeable configurations.
const subaru = (catalogId, month, body, trim, code, dimensions, wheelbase, weight, engine, economy, cycle = 'JC08') => ({
  id: `subaru-phase43-legacy-${catalogId}`,
  grade: `${month} ${body} ${trim}・CVT・4WD・5人乗り`,
  code, length: dimensions[0], width: dimensions[1], height: dimensions[2],
  wheelbase, turningRadius: 5.5, seats: 5, weight, drive: '4WD',
  powertrain: `${engine} ガソリン${engine.startsWith('FA20') ? 'ターボ' : ''}・CVT`,
  fuelEconomy: { cycle, kmPerL: economy },
  source: `https://ucar.subaru.jp/php/catalog/grade.php?cat_id=${catalogId}`,
})

export const phase43MitsubishiSubaruHeritageSpecs = {
  'delica-d5:1': [delica('G', 7, 1940), delica('M', 8, 1930)],
  'legacy:4': [
    subaru('10073260', '2011年11月', 'B4', '2.5i EyeSight B-SPORT', 'DBA-BM9', [4730, 1780, 1505], 2750, 1450, 'EJ25 2.457L', 14.0, '10・15'),
    subaru('10088852', '2014年4月', 'B4', '2.5i B-SPORT', 'DBA-BMM', [4745, 1780, 1505], 2750, 1470, 'FB25 2.498L', 14.4),
    subaru('10088857', '2014年4月', 'B4', '2.5i B-SPORT EyeSight G Package', 'DBA-BMM', [4745, 1780, 1505], 2750, 1490, 'FB25 2.498L', 14.4),
    subaru('10088839', '2014年4月', 'B4', '2.5i EyeSight S Package', 'DBA-BMM', [4745, 1780, 1505], 2750, 1500, 'FB25 2.498L', 13.2),
    subaru('10088846', '2014年4月', 'B4', '2.0GT DIT EyeSight', 'DBA-BMG', [4745, 1780, 1505], 2750, 1560, 'FA20 1.998L', 12.4),
    subaru('10089772', '2014年4月', 'B4', '2.0GT DIT spec.B EyeSight', 'DBA-BMG', [4745, 1780, 1505], 2750, 1550, 'FA20 1.998L', 12.4),
    subaru('10088858', '2014年4月', 'Touring Wagon', '2.5i B-SPORT EyeSight G Package', 'DBA-BRM', [4790, 1780, 1535], 2750, 1530, 'FB25 2.498L', 14.4),
    subaru('10088841', '2014年4月', 'Touring Wagon', '2.5i EyeSight S Package', 'DBA-BRM', [4790, 1780, 1535], 2750, 1540, 'FB25 2.498L', 12.4),
    subaru('10088836', '2014年4月', 'Outback', '2.5i EyeSight S Package', 'DBA-BRM', [4790, 1820, 1605], 2745, 1560, 'FB25 2.498L', 12.4),
    subaru('10089766', '2014年4月', 'Outback', '2.5i EyeSight EX Edition II', 'DBA-BRM', [4790, 1820, 1650], 2745, 1550, 'FB25 2.498L', 13.6),
  ],
}
