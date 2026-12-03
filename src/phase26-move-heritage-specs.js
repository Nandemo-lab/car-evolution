// Each record is checked against its own Daihatsu U-CATCH release-month grade
// page. A shared body or engine does not imply a shared weight, gearbox or fuel
// figure. The 10・15 cycle must not be compared directly with JC08/WLTC.
const catalog = number => `https://u-catch.daihatsu.co.jp/catalog/MOVE/GRADE__${number}/`

const row = (number, month, trim, code, drive, gearbox, length, width, height, wheelbase, weight, radius, economy, engine) => ({
  id: `daihatsu-${month.replace(/\D/g, '')}-move-${number}`,
  grade: `${month} ${trim}・${drive}・${gearbox}・4人乗り${number === '5001987' ? '（パートタイム4WD）' : number === '5002006' ? '（フルタイム4WD）' : ''}`,
  code, length, width, height, wheelbase, turningRadius: radius,
  seats: 4, weight, drive,
  powertrain: `${engine} 0.659L ガソリン${engine === 'JB-JL' || engine === 'JB-DET' || engine === 'EF-DET' ? 'ICターボ' : ''}・${gearbox}`,
  fuelEconomy: { cycle: '10・15', kmPerL: economy },
  source: catalog(number), sourceColumn: `${month} / ${trim} / ${code} / ${drive}`,
})

const first = (number, trim, code, drive, gearbox, height, weight, radius, economy, engine) =>
  row(number, '1995年8月', trim, code, drive, gearbox, 3295, 1395, height, 2300, weight, radius, economy, engine)
const second = (number, trim, code, drive, gearbox, height, weight, radius, economy, engine) =>
  row(number, '1998年10月', trim, code, drive, gearbox, 3395, 1475, height, 2360, weight, radius, economy, engine)
const third = (number, trim, code, drive, gearbox, height, weight, radius, economy, engine) =>
  row(number, '2002年10月', trim, code, drive, gearbox, 3395, 1475, height, 2390, weight, radius, economy, engine)

export const phase26MoveHeritageSpecs = {
  // Append-only generation indices in cars/move.js preserve existing links.
  'move:4': [
    first('5001986', 'CA', 'E-L600S', 'FF', '5MT', 1620, 690, 4.5, 21.5, 'EF-GL'),
    first('5001985', 'CG', 'E-L600S', 'FF', '3AT', 1620, 710, 4.5, 16.4, 'EF-GL'),
    first('5001982', 'CL', 'E-L600S', 'FF', '5MT', 1695, 730, 4.5, 20.0, 'EF-GL'),
    first('5002006', 'CS', 'E-L610S', '4WD', '3AT', 1645, 770, 4.7, 15.6, 'EF-ZL'),
    first('5001987', 'Z4', 'E-L610S', '4WD', '5MT', 1720, 800, 4.7, 17.8, 'EF-ZL'),
    first('5001978', 'SR', 'E-L602S', 'FF', '5MT', 1695, 760, 4.5, 18.2, 'JB-JL'),
    first('5001979', 'SR', 'E-L602S', 'FF', '4AT', 1695, 770, 4.5, 15.6, 'JB-JL'),
  ],
  'move:5': [
    second('5001336', 'CG', 'GF-L900S', 'FF', '5MT', 1630, 780, 4.3, 20.5, 'EF-SE'),
    second('5001335', 'CL', 'GF-L900S', 'FF', '3AT', 1695, 810, 4.3, 16.8, 'EF-SE'),
    second('5001333', 'CX', 'GF-L900S', 'FF', '4AT', 1695, 820, 4.3, 17.6, 'EF-VE'),
    second('5001342', 'Z4', 'GF-L910S', '4WD', '5MT', 1695, 860, 4.3, 19.0, 'EF-VE'),
    second('5001330', 'SR-XX', 'GF-L902S', 'FF', '5MT', 1695, 840, 4.5, 18.2, 'JB-DET'),
    second('5001338', 'エアロダウンカスタム', 'GF-L910S', '4WD', '4AT', 1650, 890, 4.5, 15.0, 'EF-DET'),
    second('5001341', 'カスタム', 'GF-L910S', '4WD', '4AT', 1670, 880, 4.3, 15.8, 'EF-VE'),
  ],
  'move:6': [
    third('5003649', 'L', 'UA-L150S', 'FF', '5MT', 1630, 790, 4.2, 23.0, 'EF-VE'),
    third('5003650', 'L', 'UA-L150S', 'FF', '4AT', 1630, 800, 4.2, 19.2, 'EF-VE'),
    third('5003659', 'カスタムX', 'UA-L150S', 'FF', 'CVT', 1630, 840, 4.4, 22.0, 'EF-VE'),
    third('5003667', 'カスタムX', 'LA-L160S', '4WD', 'CVT', 1630, 880, 4.4, 20.5, 'EF-VE'),
    third('5003657', 'カスタムR', 'LA-L150S', 'FF', '4AT', 1630, 850, 4.4, 18.6, 'EF-DET'),
    third('5003656', 'カスタムRS', 'LA-L152S', 'FF', '4AT', 1610, 870, 4.6, 18.0, 'JB-DET'),
    third('5003662', 'カスタムRS', 'LA-L160S', '4WD', '4AT', 1610, 920, 4.6, 18.0, 'EF-DET'),
  ],
}
