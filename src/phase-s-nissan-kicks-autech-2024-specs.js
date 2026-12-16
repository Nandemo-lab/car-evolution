// 2024年6月発売P15 AUTECH。ベース車より全長が40mm長い。
// AUTECH専用諸元表は燃費を掲げていないため、通常XのWLTC値は転記しない。
const source = 'https://history.nissan.co.jp/ARCHIVES/PDF/KICKS/P15/20240516/kicks_autech_specsheet.pdf#page=3'
const equipmentSource = 'https://history.nissan.co.jp/ARCHIVES/PDF/KICKS/P15/20240516/kicks_autech_specsheet.pdf#page=2'
const releaseSource = 'https://global.nissannews.com/ja-JP/releases/240516-02-j'

const row = (drive, weight) => ({
  id: `nissan-phase-s-202406-kicks-autech-${drive === 'FF' ? '2wd' : '4wd'}`,
  grade: `2024年6月 AUTECH・${drive === 'FF' ? '2WD' : '4WD'}・5人乗り（専用エアロパーツ）`,
  code: drive === 'FF' ? '6AA-RP15' : '6AA-SNP15',
  length: 4330, width: 1760, height: 1605, wheelbase: 2620,
  turningRadius: 5.1, seats: 5, weight, drive,
  powertrain: `HR12DE 1.198L 発電用ガソリン＋EM47モーター${drive === '4WD' ? '＋MM48後輪モーター' : ''}・e-POWER`,
  tireSize: '205/55R17 91V', source, equipmentSource, releaseSource,
  sourceTableColumn: `AUTECH / ${drive === 'FF' ? '2WD' : '4WD'} / ${drive === 'FF' ? '6AA-RP15' : '6AA-SNP15'} / 5 / 2024年6月`,
  sourceCondition: '日産AUTECH専用諸元表。通常Xの全長4290mmと異なり専用エアロで4330mm。専用シグネチャーLEDとブルー／ブラック内装、ヒーターを装備。専用表に燃費記載がないため比較値は登録せず、現車の装着状態を確認。',
})

export const phaseSNissanKicksAutech2024Specs = {
  'kicks:0': [row('FF', 1360), row('4WD', 1480)],
}
