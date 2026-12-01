// October 2026 announced domestic model. These figures are official published
// type-application values, not evidence of a completed sale or registration.
const pajeroSource = 'https://www.mitsubishi-motors.co.jp/lineup/pajero/spec/spe_02.html'
const announcement = 'https://www.mitsubishi-motors.com/jp/newsroom/newsrelease/2026/20261029_1.html'

export const phase13MitsubishiAnnouncedSpecs = {
  'pajero:4': [
    ['SUPER EXCEED', 1910, 2460],
    ['GSR', 1900, 2400],
  ].map(([trim, height, weight]) => ({
    id: `mitsubishi-202610-pajero-${trim.toLowerCase().replaceAll(' ', '-')}-announced`,
    grade: `2026年10月 ${trim} 4WD・7人乗り（発表済み、国内発売前・サンルーフ非装着）`,
    code: '3DA-LH3W', length: 4920, width: 1925, height,
    wheelbase: 2870, turningRadius: 5.8, seats: 7, weight, drive: '4WD',
    powertrain: '4N16 2.439L ディーゼルターボ・8AT',
    fuelEconomy: { cycle: 'WLTC', kmPerL: 12.1 },
    source: pajeroSource, releaseSource: announcement,
    sourceColumn: `${trim} / 4WD / 3DA-LH3W / 7 / no sunroof / announced before sale`,
  })),
}
