// Domestic launch confirmed 2026-12-17. Each row is the official grade
// specification, not evidence of an individual registration or availability.
const pajeroSource = 'https://www.mitsubishi-motors.co.jp/lineup/pajero/spec/spe_02.html'
const launch = 'https://www.mitsubishi-motors.com/jp/newsroom/newsrelease/2026/20261217_1.html'

export const phase13MitsubishiAnnouncedSpecs = {
  'pajero:4': [
    ['SUPER EXCEED', 1910, 2460],
    ['EXCEED', 1910, 2420],
    ['GSR', 1900, 2400],
    ['GLS', 1900, 2390],
  ].map(([trim, height, weight]) => ({
    // Keep the two existing IDs stable for bookmarks and stored selections.
    id: ['SUPER EXCEED', 'GSR'].includes(trim) ? `mitsubishi-202610-pajero-${trim.toLowerCase().replaceAll(' ', '-')}-announced` : `mitsubishi-202612-pajero-${trim.toLowerCase()}`, 
    grade: `2026年12月 ${trim} 4WD・7人乗り（国内発売・サンルーフ非装着）`,
    code: '3DA-LH3W', length: 4920, width: 1925, height,
    wheelbase: 2870, turningRadius: 5.8, seats: 7, weight, drive: '4WD',
    powertrain: '4N16 2.439L ディーゼルターボ・8AT',
    fuelEconomy: { cycle: 'WLTC', kmPerL: 12.1 },
    source: pajeroSource, releaseSource: launch,
    sourceColumn: `${trim} / 4WD / 3DA-LH3W / 7 / no sunroof / domestic launch 2026-12-17`,
  })),
}
