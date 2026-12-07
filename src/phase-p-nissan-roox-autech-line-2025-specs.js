// Four September 2025 BA2 AUTECH LINE turbo columns: ordinary and ProPILOT
// grades share body dimensions but differ in their listed standard mass.
const source = 'https://history.nissan.co.jp/ARCHIVES/PDF/ROOX/BA2/20250919/roox_autech_line_specsheet.pdf#page=2'

const row = (drive, propilot, weight) => {
  const code = drive === 'FF' ? '4BA-BB2A' : '4BA-BB6A'
  const name = `AUTECH LINE ターボ${propilot ? ' プロパイロットエディション' : ''}`
  return {
    id: `nissan-phase-p-202509-roox-autech-line-${drive.toLowerCase()}-${propilot ? 'propilot' : 'base'}`,
    grade: `2025年9月 ${name}・${drive === 'FF' ? '2WD' : '4WD'}・4人乗り（設計諸元）`,
    code, length: 3395, width: 1475, height: drive === 'FF' ? 1785 : 1805,
    wheelbase: 2495, turningRadius: 4.8, seats: 4, weight, drive,
    powertrain: 'BR06 0.659L インタークーラーターボガソリン・エクストロニックCVT',
    source,
    sourceTableColumn: `${name} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / ${weight}kg`,
    sourceCondition: '2025年9月19日付AUTECH LINE主要諸元の4列。プロパイロット装着による重量差を別仕様として保持。寸法・重量は設計値で、持込み届出の実測値を確認。個別燃費は本表にないため転記しない。',
  }
}

export const phasePNissanRooxAutechLine2025Specs = {
  'roox:1': [
    row('FF', false, 980), row('FF', true, 990),
    row('4WD', false, 1030), row('4WD', true, 1040),
  ],
}
