// January 2026 Black Limited II is explicitly offered with two engine/type
// combinations. Individual manufacturer U-Car catalogues fix the standard
// mass and JC08 value; do not reuse June 2026 3BA-VN5 data for January.
const source = id => `https://ucar.subaru.jp/php/catalog/grade.php?cat_id=${id}`

const row = (id, variant, code, weight, economy, engine) => ({
  id: `subaru-202601-levorg-black-ii-${variant}`,
  grade: `2026年1月 STI Sport R-Black Limited II・${engine === 'FA24' ? '2.4L' : '1.8L'}ターボ・AWD・CVT・5人乗り`,
  code, length: 4755, width: 1795, height: 1500, wheelbase: 2670,
  turningRadius: 5.5, seats: 5, weight, drive: '4WD',
  powertrain: engine === 'FA24' ? 'FA24 2.387L 直噴ターボ・スバルパフォーマンストランスミッション'
    : 'CB18 1.795L 直噴ターボ・リニアトロニック',
  fuelEconomy: { cycle: 'JC08', kmPerL: economy },
  source: source(id),
  sourceCondition: 'SUBARU 2026年1月個別グレード諸元。WLTCをJC08へ換算せず、掲載JC08値をそのまま区別。',
})

export const phasePSubaruLevorgBlack2026Specs = {
  'levorg:1': [
    row(10161655, '18', '4BA-VN5', 1600, 16.5, 'CB18'),
    row(10161656, '24', '5BA-VNH', 1640, 13.1, 'FA24'),
  ],
}
