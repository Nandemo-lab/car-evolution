// SUBARU's individual May 2026 U-Car catalogue entries identify each grade,
// registered type, body, standard mass and tyre size. The catalogue omits
// WLTC data, so no economy is inferred across grades.
const source = id => `https://ucar.subaru.jp/php/catalog/grade.php?cat_id=${id}`

const row = (id, variant, trim, hybrid, weight, tire) => ({
  id: `subaru-202605-forester-${variant}`,
  grade: `2026年5月 ${trim}・${hybrid ? '2.5Lストロングハイブリッド' : '1.8Lターボ'}・AWD・CVT・5人乗り`,
  code: hybrid ? '5AA-SLG' : '3BA-SL5',
  length: 4655, width: 1830, height: 1730, wheelbase: 2670,
  turningRadius: 5.4, seats: 5, weight, drive: '4WD',
  powertrain: hybrid ? 'FB25 2.498L＋2モーター e-BOXER ストロングハイブリッド・リニアトロニック'
    : 'CB18 1.795L 直噴ターボ・リニアトロニック',
  source: source(id),
  sourceCondition: `SUBARU 2026年5月個別グレード諸元。標準車重${weight}kg、${tire}タイヤ、WLTC未掲載のため燃費を転記しない。`,
})

export const phasePSubaruForester2026Specs = {
  'forester:5': [
    row(10163392, 'premium-shev-ex', 'Premium S:HEV EX', true, 1750, '235/50R19'),
    row(10163393, 'x-break-shev', 'X-BREAK S:HEV', true, 1740, '225/55R18'),
    row(10163394, 'x-break-shev-ex', 'X-BREAK S:HEV EX', true, 1740, '225/55R18'),
    row(10163395, 'touring', 'Touring', false, 1630, '225/55R18'),
    row(10163396, 'touring-ex', 'Touring EX', false, 1630, '225/55R18'),
    row(10163397, 'sport-ex', 'SPORT EX', false, 1640, '225/55R18'),
    row(10163398, 'sport-ex-black', 'SPORT EX Black Selection', false, 1640, '225/55R18'),
  ],
}
