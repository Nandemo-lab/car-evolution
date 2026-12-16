// February 2026 AUTECH LINE expands from the 2025 turbo lineup to BR06 NA.
// These four non-turbo columns differ in type, tires, turning radius and mass.
const source = 'https://www.autech.co.jp/sv/sf759000000121uy-att/ba2_autechline_spec.pdf#page=1'
const releaseSource = 'https://www.autech.co.jp/release/20260226_01.html'

const row = (drive, propilot, weight) => {
  const code = drive === 'FF' ? '5BA-BB1A' : '5BA-BB5A'
  const name = `AUTECH LINE${propilot ? ' プロパイロットエディション' : ''}`
  return {
    id: `nissan-phase-p-202604-roox-autech-line-na-${drive.toLowerCase()}-${propilot ? 'propilot' : 'base'}`,
    grade: `2026年4月 ${name}・自然吸気・${drive === 'FF' ? '2WD' : '4WD'}・4人乗り`,
    code, length: 3395, width: 1475, height: drive === 'FF' ? 1785 : 1805,
    wheelbase: 2495, turningRadius: 4.5, seats: 4, weight, drive,
    powertrain: 'BR06 0.659L 自然吸気ガソリン・エクストロニックCVT',
    source, releaseSource,
    sourceTableColumn: `${name} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / BR06 NA ${weight}kg`,
    sourceCondition: '2026年2月26日発表、4月2日発売の自然吸気AUTECH LINE。公式8列表の非ターボ列を採用。車両重量は持込み届出の設計値で実測値を確認。2025年9月のターボ車とは型式・タイヤ・回転半径を区別し、個別燃費は本表で未公表。',
  }
}

export const phasePNissanRooxAutechLine2026NaSpecs = {
  'roox:1': [
    row('FF', false, 960), row('FF', true, 970),
    row('4WD', false, 1020), row('4WD', true, 1030),
  ],
}
