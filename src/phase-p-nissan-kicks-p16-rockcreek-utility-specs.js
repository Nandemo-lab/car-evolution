// NMC's August 2026 P16 ROCK CREEK table lists Utility Spec separately from
// the standard ROCK CREEK columns already in phase71. Sales begin Dec 23.
const source = 'https://www.autech.co.jp/sv/sf759000000373yo-att/p16_rockcreek_spec.pdf#page=1'
const releaseSource = 'https://www.autech.co.jp/release/20260820_01.html'

const row = (name, code, drive, height, designWeight, powertrain, suffix) => ({
  id: `nissan-phase-p-202608-kicks-p16-rockcreek-utility-${suffix}`,
  grade: `2026年8月 ROCK CREEK ${name} Utility Spec・${drive === 'FF' ? '2WD' : '4WD'}・5人乗り（12月23日発売予定）`,
  code, length: 4365, width: 1800, height,
  wheelbase: 2655, turningRadius: 5.3, seats: 5, drive, powertrain,
  source, releaseSource,
  sourceTableColumn: `ROCK CREEK ${name} Utility Spec / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 5 / 2026-08`,
  sourceCondition: `2026年8月発表、12月23日発売予定。X+系ベースのUtility Spec専用列。公表車重${designWeight}kgは持込み登録の設計値で実測値が異なり得るため比較欄には転記しない。個別WLTCも未公表。`,
})

export const phasePNissanKicksRockCreekUtility2026Specs = {
  'kicks:1': [
    row('2WD', '6AA-P16', 'FF', 1615, 1450,
      'HR14DDe 1.433L 発電用ガソリン＋YM52前輪モーター・e-POWER', '2wd'),
    row('e-4ORCE', '6AA-SNP16', '4WD', 1610, 1550,
      'HR14DDe 1.433L 発電用ガソリン＋YM52前輪/MM48後輪モーター・e-4ORCE', 'e4orce'),
  ],
}
