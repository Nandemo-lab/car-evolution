// November 2026 AUTECH LINE table: two gasoline variants with supported C28
// comparison codes. Its e-POWER HFC28/TFNC28 require a separate generation
// code registration review and are deliberately omitted here.
const source = 'https://www.autech.co.jp/sv/sf7590000001y430-att/c28_autechline_spec.pdf#page=1'
const releaseSource = 'https://www.autech.co.jp/release/20261105_01.html'

const row = (drive, height, weight) => {
  const code = drive === 'FF' ? '4BA-FC28' : '4BA-FNC28'
  return {
    id: `nissan-phase-p-202611-serena-c28-autech-line-gas-${drive.toLowerCase()}`,
    grade: `2026年11月 AUTECH LINE ガソリン・${drive === 'FF' ? '2WD' : '4WD'}・8人乗り`,
    code, length: 4765, width: 1715, height,
    wheelbase: 2870, turningRadius: 5.7, seats: 8, weight, drive,
    powertrain: 'MR20DD 1.997L ガソリン・エクストロニックCVT',
    source, releaseSource,
    sourceTableColumn: `AUTECH LINE ガソリン / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 8 / 2026-11`,
    sourceCondition: '2026年11月一部仕様変更後のAUTECH LINE専用諸元表。持込み登録の車両重量は設計値で実測値を確認。e-POWERの別型式や通常ハイウェイスターVの装備を混同しない。個別燃費は本表で未公表。',
  }
}

export const phasePNissanSerenaC28AutechLine2026Specs = {
  'serena:5': [row('FF', 1870, 1690), row('4WD', 1895, 1790)],
}
