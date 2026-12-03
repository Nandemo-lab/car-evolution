// Toyota certified U-Car's individual April 2004 RAV4 L catalog grades.
// One representative per distinct 3/5-door, 1.8/2.0L, narrow/wide setup.
const row = (catalogId, trim, code, length, width, height, wheelbase, seats, weight, drive, economy, radius) => ({
  id: `toyota-200404-rav4l-phase42-${catalogId}`,
  grade: `2004年4月 RAV4 L ${trim}・${seats === 4 ? '3' : '5'}ドア・${seats}人乗り・Super ECT 4AT・${drive}`,
  code, length, width, height, wheelbase, turningRadius: radius,
  seats, weight, drive,
  powertrain: `${code.includes('ACA') ? '1AZ-FSE 1.998L' : '1ZZ-FE 1.794L'} ガソリン・Super ECT 4AT`,
  fuelEconomy: { cycle: '10・15', kmPerL: economy },
  source: `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4L/200404/${catalogId}/`,
})

export const phase42ToyotaRav42004Specs = {
  'rav4:3': [
    row('10018985', 'X', 'CBA-ZCA25W', 3760, 1735, 1670, 2280, 4, 1160, 'FF', 14.4, 5.0),
    row('10018982', 'X', 'CBA-ZCA26W', 4155, 1735, 1680, 2490, 5, 1220, 'FF', 14.4, 5.3),
    row('10018976', 'X', 'CBA-ACA20W', 3760, 1735, 1680, 2280, 4, 1300, '4WD', 13.2, 5.0),
    row('10018964', 'X', 'CBA-ACA21W', 4155, 1735, 1690, 2490, 5, 1350, '4WD', 13.2, 5.3),
    row('10018981', 'ワイドスポーツ', 'CBA-ACA20W', 3760, 1785, 1685, 2280, 4, 1320, '4WD', 13.2, 5.0),
    row('10018971', 'ワイドスポーツ', 'CBA-ACA21W', 4155, 1785, 1705, 2490, 5, 1370, '4WD', 13.2, 5.3),
  ],
}
