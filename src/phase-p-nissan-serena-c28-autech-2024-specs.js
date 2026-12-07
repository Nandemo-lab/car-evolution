// September 2024 AUTECH C28 table precedes the October SPORTS SPEC/e-4ORCE
// additions. Only its three listed columns are represented here.
const source = 'https://history.nissan.co.jp/ARCHIVES/PDF/SERENA/C28/20240909/serena_autech_specsheet.pdf#page=2'
const releaseSource = 'https://www.autech.co.jp/release/20240909_01.html'

const row = (name, drive, code, height, seats, weight, powertrain, suffix) => ({
  id: `nissan-phase-p-202409-serena-c28-autech-${suffix}`,
  grade: `2024年9月 ${name}・${drive === 'FF' ? '2WD' : '4WD'}・${seats}人乗り（AUTECH標準設計値）`,
  code, length: 4810, width: 1725, height, wheelbase: 2870,
  turningRadius: 5.7, seats, weight, drive, powertrain,
  source, releaseSource,
  sourceTableColumn: `${name} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / ${seats} / 2024-09 AUTECH`,
  sourceCondition: '2024年9月9日付AUTECH主要諸元。AUTECH SPORTS SPECとe-POWER e-4ORCEの10月追加以前の3列。重量は持込み登録の設計値で、実際の登録値は現車確認。個別燃費の記載がないため転記しない。',
})

export const phasePNissanSerenaC28Autech2024Specs = {
  'serena:5': [
    row('AUTECH', 'FF', '5BA-FC28', 1870, 8, 1690, 'MR20DD 1.997L ガソリン・CVT', 'gas-ff'),
    row('AUTECH', '4WD', '5BA-FNC28', 1895, 8, 1790, 'MR20DD 1.997L ガソリン・CVT', 'gas-4wd'),
    row('e-POWER AUTECH', 'FF', '6AA-GFC28', 1870, 7, 1800, 'HR14DDe 1.433L 発電用ガソリン＋EM57駆動モーター・e-POWER', 'epower-ff'),
  ],
}
