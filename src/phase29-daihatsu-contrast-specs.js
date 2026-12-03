// Each U-CATCH URL is an individual launch-month grade sheet. The 2005
// Custom's 14/15-inch wheels, 2WD/4WD mass and 3AT/4AT differ. The later
// Move rows separate NA/turbo and JC08/WLTC rather than extrapolating specs.
const catalog = (car, number) => `https://u-catch.daihatsu.co.jp/catalog/${car}/GRADE__${number}/`

const row = (car, number, month, trim, code, drive, gearbox, height, wheelbase, weight, radius, economy, cycle, engine, turbo) => ({
  id: `daihatsu-${month.replace(/\D/g, '')}-${car.toLowerCase()}-${number}`,
  grade: `${month} ${trim}・${drive}・${gearbox}・4人乗り`,
  code, length: 3395, width: 1475, height, wheelbase,
  turningRadius: radius, seats: 4, weight, drive,
  powertrain: `${engine} ${engine.startsWith('EF') ? '0.659L' : '0.658L'} ガソリン${turbo ? 'ICターボ' : ''}・${gearbox}`,
  fuelEconomy: { cycle, kmPerL: economy },
  source: catalog(car, number), sourceColumn: `${month} / ${trim} / ${code} / ${drive}`,
})

const tanto2005 = (number, trim, code, drive, gearbox, weight, radius, economy, engine, turbo = false) =>
  row('TANTO', number, '2005年6月', trim, code, drive, gearbox, 1725, 2440, weight, radius, economy, '10・15', engine, turbo)
const move2014 = (number, trim, code, drive, weight, radius, economy, turbo = false) =>
  row('MOVE', number, '2014年12月', trim, code, drive, 'CVT', 1630, 2455, weight, radius, economy, 'JC08', 'KF', turbo)

export const phase29DaihatsuContrastSpecs = {
  'tanto:0': [
    tanto2005('10028545', 'カスタムX', 'CBA-L350S', 'FF', '4AT', 890, 4.5, 18.0, 'EF-VE'),
    tanto2005('10028555', 'カスタムX', 'ABA-L360S', '4WD', '3AT', 940, 4.5, 16.8, 'EF-VE'),
    tanto2005('10028551', 'カスタムRS', 'ABA-L350S', 'FF', '4AT', 920, 4.7, 17.6, 'EF-DET', true),
    tanto2005('10028556', 'カスタムRS', 'ABA-L360S', '4WD', '4AT', 960, 4.7, 17.2, 'EF-DET', true),
  ],
  'move:0': [
    move2014('10094803', 'カスタムX SA', 'DBA-LA160S', '4WD', 890, 4.4, 27.6),
    move2014('10094791', 'カスタムRS SA', 'DBA-LA150S', 'FF', 850, 4.7, 27.4, true),
    move2014('10094800', 'カスタムRS', 'DBA-LA160S', '4WD', 900, 4.7, 25.6, true),
  ],
}
