// Honda's published SPADA welfare table has seven distinct physical columns.
// A wheelchair position changes the usable seating pattern: the table's
// maximum of seven is not seven ordinary seats in every configuration.
const source = 'https://www.honda.co.jp/welfare/stepwgn/pdf/spec_list.pdf#page=1'
const catalog = 'https://www.honda.co.jp/welfare/stepwgn/wheelchair/catalog/'

const columns = [
  ['slope-row2', 'スロープ・2列目車いす位置', 'FF', '5BA-RP6', 1840, 1760, 12.8, '通常時6人／車いす乗車時7人'],
  ['slope-row2', 'スロープ・2列目車いす位置', '4WD', '5BA-RP7', 1855, 1830, 12.0, '通常時6人／車いす乗車時7人'],
  ['slope-row3', 'スロープ・3列目車いす位置', 'FF', '5BA-RP6', 1840, 1790, 12.7, '通常時7人／車いす乗車時6人'],
  ['slope-row3', 'スロープ・3列目車いす位置', '4WD', '5BA-RP7', 1855, 1860, 11.9, '通常時7人／車いす乗車時6人'],
  ['slope-row2-row3', 'スロープ・2列目／3列目車いす位置', 'FF', '5BA-RP6', 1840, 1770, 12.8, '通常時6人／2列目のみ車いす乗車時7人、2人同時乗車時6人'],
  ['lift-row2', '2列目リフトアップシート', 'FF', '5BA-RP6', 1840, 1780, 12.7, '7人'],
  ['lift-row2', '2列目リフトアップシート', '4WD', '5BA-RP7', 1855, 1860, 11.9, '7人'],
]

export const phaseOHondaStepwgnWelfareSpecs = {
  'stepwgn:5': columns.map(([variant, description, drive, code, height, weight, economy, seatsCondition]) => ({
    id: `honda-202607-stepwgn-spada-${variant}-${drive.toLowerCase()}-phase-o`,
    grade: `2026年7月 SPADA ${description}・${drive}・CVT（${seatsCondition}）`,
    code, length: 4830, width: 1750, height, wheelbase: 2890,
    turningRadius: 5.4, seats: 7, weight, drive,
    powertrain: 'L15C 1.496L ガソリン・CVT',
    fuelEconomy: { cycle: 'WLTC', kmPerL: economy },
    source, releaseSource: catalog,
    sourceTableColumn: `${description} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 7 / ${weight}kg / WLTC ${economy.toFixed(1)}`,
    sourceCondition: `Honda福祉車両の2026年7月掲載諸元表。${seatsCondition}。車いす位置による座席構成と実車の適合を購入前に確認`,
  })),
}
