// January 2026 S-AWC facelift grade/seat columns and November CHAMONIX.
// The current November matrix lists each seven/eight-seat grade separately;
// the already registered P eight-seat and G seven-seat columns are excluded.
const source = 'https://www.mitsubishi-motors.co.jp/lineup/delica_d5/spec/pdf/delica_d5_spec.pdf#page=1'
const faceliftReleaseSource = 'https://www.mitsubishi-motors.com/jp/newsroom/newsrelease/2026/20260109_1.html'
const chamonixReleaseSource = 'https://www.mitsubishi-motors.com/jp/newsroom/newsrelease/2026/20261119_1.html'

const row = ({ trim, seats, weight, column }) => ({
  id: `mitsubishi-phase-r-2026-delica-d5-${trim.toLowerCase().replaceAll(/[^a-z]+/g, '-')}-${seats}`,
  grade: `2026年${trim === 'CHAMONIX' ? '11月' : '1月'} デリカD:5 ${trim}・4WD・${seats}人乗り（S-AWC仕様）`,
  code: '3DA-CV1W', length: 4800, width: 1815, height: 1875,
  wheelbase: 2850, turningRadius: 5.6, seats, weight, drive: '4WD',
  powertrain: '4N14 2.267L クリーンディーゼルターボ（軽油）・8速スポーツモードA/T・S-AWC',
  fuelEconomy: { cycle: 'WLTC', kmPerL: 12.9 }, tireSize: '225/55R18',
  source, releaseSource: trim === 'CHAMONIX' ? chamonixReleaseSource : faceliftReleaseSource,
  sourceTableColumn: `${trim} / ${seats}人 / 4WD / 3DA-CV1W / ${weight}kg / 2026年11月版 ${column}`,
  sourceCondition: '2026年11月版のメーカー諸元表。2026年1月大幅改良後のS-AWC車で、7人／8人の車両重量を混同しない。2024年までの車体幅1795mm・WLTC12.6km/Lとは別仕様。',
})

export const phaseRMitsubishiDelicaD52026SeatGradesSpecs = {
  'delica-d5:1': [
    row({ trim: 'P', seats: 7, weight: 1980, column: 'P 7-seat' }),
    row({ trim: 'G-Power Package', seats: 7, weight: 1980, column: 'G-Power 7-seat' }),
    row({ trim: 'G-Power Package', seats: 8, weight: 1990, column: 'G-Power 8-seat' }),
    row({ trim: 'G', seats: 8, weight: 1960, column: 'G 8-seat' }),
    row({ trim: 'CHAMONIX', seats: 7, weight: 1980, column: 'CHAMONIX 7-seat' }),
    row({ trim: 'CHAMONIX', seats: 8, weight: 1990, column: 'CHAMONIX 8-seat' }),
  ],
}
