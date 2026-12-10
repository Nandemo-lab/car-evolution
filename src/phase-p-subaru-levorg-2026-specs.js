// Subaru June 2026 1.8L LEVORG specification, standard equipment. Optional
// Harman Kardon audio (+10 kg) and sunroof (+10 kg) weights are excluded.
const source = 'https://members.subaru.jp/estimate_simulation/common/document/levorg/levorg/specifications.pdf#page=1'

const row = (variant, grade, weight) => ({
  id: `subaru-202606-levorg-${variant}`,
  grade: `2026年6月 ${grade}・1.8Lターボ・AWD・リニアトロニック・5人乗り（標準仕様）`,
  code: '3BA-VN5', length: 4755, width: 1795, height: 1500, wheelbase: 2670,
  turningRadius: 5.5, seats: 5, weight, drive: '4WD',
  powertrain: 'CB18 1.795L 直噴ターボ・リニアトロニック',
  fuelEconomy: { cycle: 'WLTC', kmPerL: 13.8 },
  source,
  sourceTableColumn: `${grade} / 4WD / 3BA-VN5 / 5 / standard ${weight}kg / WLTC 13.8`,
  sourceCondition: 'SUBARU 2026年6月諸元表。サウンドシステム・サンルーフ等のメーカーオプション増加重量は除外。',
})

export const phasePSubaruLevorg2026Specs = {
  'levorg:1': [
    row('smart-ex', 'Smart Edition EX', 1570),
    row('v-sport', 'V-SPORT', 1570),
    row('gt-h-ex', 'GT-H EX', 1580),
    row('sti-sport-ex', 'STI Sport EX', 1600),
    row('sti-sport-black', 'STI Sport EX Black Interior Selection', 1600),
    row('sti-r-black', 'STI Sport R-Black Limited', 1600),
  ],
}
