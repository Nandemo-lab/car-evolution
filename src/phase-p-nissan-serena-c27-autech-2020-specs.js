// The 2020-08-17 AUTECH table explicitly separates standard, Safety Package,
// SPORTS SPEC, drive and e-POWER. Parenthesized weights/radii belong to the
// Safety Package; AUTECH's carry-in registration uses actual measured mass.
const source = 'https://history.nissan.co.jp/ARCHIVES/PDF/SERENA/C27/20200817/serena_autech_specsheet.pdf#page=4'
const releaseSource = 'https://www.autech.co.jp/release/20200817_01.html'

const row = (name, drive, code, height, weight, seats, radius, engine, suffix) => ({
  id: `nissan-phase-p-202008-serena-c27-autech-${suffix}`,
  grade: `2020年8月 ${name}・${drive === 'FF' ? '2WD' : '4WD'}・${seats}人乗り（AUTECH設計諸元）`,
  code, length: 4810, width: 1740, height, wheelbase: 2860,
  turningRadius: radius, seats, weight, drive,
  powertrain: engine === 'ePOWER' ? 'HR12DE 1.198L 発電用ガソリン＋EM57モーター・e-POWER' :
    'MR20DD 1.997L ガソリン＋SM24モーター・S-HYBRID・CVT',
  source, releaseSource,
  sourceTableColumn: `${name} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / ${seats} / 2020 AUTECH`,
  sourceCondition: '2020年8月17日付AUTECH主要諸元。Safety Packageは表中の括弧値、SPORTS SPECは専用列。車両重量は設計値で、持込み登録時は実測値を確認。燃費は本AUTECH表で個別表示がないため転記しない。',
})

export const phasePNissanSerenaC27Autech2020Specs = {
  'serena:4': [
    row('AUTECH', 'FF', '5AA-GC27', 1865, 1700, 8, 5.5, 'mild', 'gas-ff'),
    row('AUTECH Safety Package', 'FF', '5AA-GC27', 1865, 1720, 8, 5.7, 'mild', 'gas-safety-ff'),
    row('AUTECH', '4WD', '5AA-GNC27', 1875, 1790, 8, 5.5, 'mild', 'gas-4wd'),
    row('AUTECH Safety Package', '4WD', '5AA-GNC27', 1875, 1800, 8, 5.5, 'mild', 'gas-safety-4wd'),
    row('AUTECH SPORTS SPEC', 'FF', '5AA-GC27', 1850, 1740, 8, 5.7, 'mild', 'gas-sports-ff'),
    row('e-POWER AUTECH', 'FF', '6AA-HFC27', 1865, 1780, 7, 5.5, 'ePOWER', 'epower-ff'),
    row('e-POWER AUTECH Safety Package', 'FF', '6AA-HFC27', 1865, 1810, 7, 5.7, 'ePOWER', 'epower-safety-ff'),
    row('e-POWER AUTECH SPORTS SPEC', 'FF', '6AA-HFC27', 1860, 1840, 7, 5.7, 'ePOWER', 'epower-sports-ff'),
  ],
}
