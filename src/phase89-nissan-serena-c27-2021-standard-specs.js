// Seven missing November 2021 C27 factory columns; XV Aero special editions
// have their own separate sheet and are not merged into these standard rows.
const source = 'https://history.nissan.co.jp/ARCHIVES/PDF/SERENA/C27/20211124/serena_specsheet.pdf#page=3'
const rows = [
  ['e-POWER ハイウェイスターV', 'epower-highway-v', 'FF', '6AA-HFC27', 4770, 1740, 1865, 1780, 7, 5.5, 18.0, '195/65R15'],
  ['e-POWER ハイウェイスターG', 'epower-highway-g', 'FF', '6AA-HFC27', 4770, 1740, 1865, 1780, 7, 5.7, 17.2, '195/60R16'],
  ['XV', 'xv', 'FF', '5AA-GC27', 4685, 1695, 1865, 1680, 8, 5.5, 13.2, '195/65R15'],
  ['ハイウェイスターV', 'highway-v', 'FF', '5AA-GFC27', 4770, 1740, 1865, 1720, 8, 5.7, 13.2, '195/60R16'],
  ['X', 'x', '4WD', '5AA-GNC27', 4685, 1695, 1875, 1750, 8, 5.5, 11.8, '195/65R15'],
  ['XV', 'xv', '4WD', '5AA-GNC27', 4685, 1695, 1875, 1770, 8, 5.5, 11.8, '195/65R15'],
  ['ハイウェイスターV', 'highway-v', '4WD', '5AA-GFNC27', 4770, 1740, 1875, 1790, 8, 5.5, 11.8, '195/65R15'],
]

export const phase89NissanSerenaC272021StandardSpecs = {
  'serena:4': rows.map(([trim, suffix, drive, code, length, width, height, weight, seats, turningRadius, economy, tires]) => ({
    id: `nissan-202111-serena-c27-standard-${suffix}-${drive.toLowerCase()}`,
    grade: `2021年11月 ${trim} ${drive}・${seats}人乗り（標準車、メーカーオプション非装着）`,
    code, length, width, height, wheelbase: 2860, turningRadius,
    seats, weight, drive,
    powertrain: seats === 7 ? 'HR12DE 1.198L 発電用ガソリン＋EM57 駆動モーター・e-POWER シリーズ式' :
      'MR20DD 1.997L ガソリン＋SM24モーター・S-HYBRID マイルド式・CVT',
    fuelEconomy: { cycle: 'WLTC', kmPerL: economy }, source,
    sourceTableColumn: `${trim} / ${drive === 'FF' ? '2WD' : drive} / ${code} / ${seats} / November 2021 no options`,
    sourceCondition: `2021年11月標準車の${tires}タイヤ・車両重量${weight}kg／総重量${weight + (seats === 7 ? 385 : 440)}kg。${seats === 7 && suffix === 'epower-highway-v' ? '16インチのメーカーオプション装着時は回転半径5.7m・WLTC17.2km/L。' : ''}XV エアロ特別仕様車は全長4745mmの別表であり、この標準車の値を使わない。`,
  })),
}
