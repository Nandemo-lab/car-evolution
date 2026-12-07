// November 2024 CHAMONIX: seat count and electric side-step option each
// change curb weight. The four manufacturer columns are preserved separately.
const source = 'https://www.mitsubishi-motors.co.jp/lineup/delica_d5/chamonix/pdf/d5_chamonix_spec.pdf#page=1'
const releaseSource = 'https://www.mitsubishi-motors.com/jp/newsroom/newsrelease/2024/20241107_1.html'
const engineSource = 'https://www.mitsubishi-motors.co.jp/carlife/autosalon/tas2024/assets/pdf/delicad5_chamonix_snowgear.pdf#page=1'

const row = ({ seats, sideStep, weight, column }) => ({
  id: `mitsubishi-phase-r-202411-delica-d5-chamonix-${seats}-${sideStep ? 'step' : 'no-step'}`,
  grade: `2024年11月 デリカD:5 CHAMONIX・4WD・${seats}人乗り・電動サイドステップ${sideStep ? '装着' : '非装着'}`,
  code: '3DA-CV1W', length: 4800, width: 1795, height: 1875,
  wheelbase: 2850, turningRadius: 5.6, seats, weight, drive: '4WD',
  powertrain: '4N14 2.267L クリーンディーゼルターボ（軽油）・8速スポーツモードA/T',
  fuelEconomy: { cycle: 'WLTC', kmPerL: 12.6 }, tireSize: '225/55R18',
  source, releaseSource, engineSource,
  sourceTableColumn: `CHAMONIX / 4WD / 3DA-CV1W / ${seats} / ${column} / 電動サイドステップ${sideStep ? '装着' : '非装着'} / ${weight}kg`,
  sourceCondition: '三菱自動車2024年11月CHAMONIX固有の4列。7人乗りの2列目独立シートと8人乗り、電動サイドステップの装着有無を区別する。車高・燃費は4列共通のメーカー値。',
})

export const phaseRMitsubishiDelicaD5Chamonix2024Specs = {
  'delica-d5:1': [
    row({ seats: 7, sideStep: true, weight: 1970, column: 'LUXFZ(C00)' }),
    row({ seats: 7, sideStep: false, weight: 1950, column: 'LUXFZ(X00)' }),
    row({ seats: 8, sideStep: true, weight: 1980, column: 'LUXFZ(H00)' }),
    row({ seats: 8, sideStep: false, weight: 1960, column: 'LUXFZ(M00)' }),
  ],
}
