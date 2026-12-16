// 2021 launch AUTECH is the first-generation P15/EM57 model, not the
// second-generation e-POWER AUTECH in the existing November 2022 rows.
const source = 'https://history.nissan.co.jp/ARCHIVES/PDF/KICKS/P15/20210115/kicks_autech_specsheet.pdf#page=3'

export const phasePNissanKicksAutech2021Specs = {
  'kicks:0': [{
    id: 'nissan-phase-p-202101-kicks-p15-autech-ff',
    grade: '2021年1月 AUTECH・2WD・5人乗り（初代e-POWER/EM57、設計諸元）',
    code: '6AA-P15', length: 4330, width: 1760, height: 1610,
    wheelbase: 2620, turningRadius: 5.1, seats: 5, weight: 1350,
    drive: 'FF', powertrain: 'HR12DE 1.198L 発電用ガソリン＋EM57モーター・e-POWER',
    source,
    sourceTableColumn: 'AUTECH / 2WD / 6AA-P15 / 5 / 2021 EM57',
    sourceCondition: '2021年1月15日付AUTECH主要諸元の単独列。持込み登録車の重量は実測値を確認。通常Xの全長4290mmや2022年以降のEM47を転用しない。AUTECH個別燃費の記載がないため転記しない。',
  }],
}
