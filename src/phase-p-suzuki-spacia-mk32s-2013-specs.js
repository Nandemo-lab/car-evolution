// Suzuki's March 2013 six-column initial Spacia sheet. The G FF column is
// already registered elsewhere; these five are distinct trim/drive columns.
const source = 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/palette/83.pdf#page=1'

const grade = (trim, drive, machine, height, weight, radius, jc08, turbo = false) => ({
  id: `suzuki-201303-spacia-mk32s-${trim.toLowerCase()}-${drive.toLowerCase()}`,
  grade: `2013年3月 スペーシア ${trim}・${drive}・CVT・4人乗り（機種記号${machine}・標準仕様）`,
  code: 'DBA-MK32S', length: 3395, width: 1475, height,
  wheelbase: 2425, turningRadius: radius, seats: 4, weight, drive,
  powertrain: `R06A 0.658L ガソリン${turbo ? 'ターボ' : ''}・CVT`,
  fuelEconomy: { cycle: 'JC08', kmPerL: jc08 },
  source,
  sourceTableColumn: `${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / DBA-MK32S / 4 / ${machine} / 2013年3月標準列`,
  sourceCondition: `スズキ2013年3月発売時の${trim}・${drive === 'FF' ? 'FF' : 'フルタイム4WD'}、標準機種記号${machine}の列。セットオプション・ディスチャージヘッドランプ・スマートフォン連携ナビ装着車の表記と混同しない。後年のS-エネチャージ搭載MK42Sは別仕様。`,
})

export const phasePSuzukiSpaciaMk32s2013Specs = {
  'spacia:0': [
    grade('G', '4WD', 'ZBGQ', 1740, 890, 4.2, 26.8),
    grade('X', 'FF', 'ZBXE', 1735, 850, 4.2, 29.0),
    grade('X', '4WD', 'ZBXQ', 1740, 900, 4.2, 26.8),
    grade('T', 'FF', 'ZBTE', 1735, 870, 4.4, 26.0, true),
    grade('T', '4WD', 'ZBTQ', 1740, 920, 4.4, 25.0, true),
  ],
}
