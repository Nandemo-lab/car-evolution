// Remaining distinct August 2019 C27 factory rows, after the older reference
// grades and the XV/Highway entries. JC08, weight and tires stay column bound.
const source = 'https://history.nissan.co.jp/ARCHIVES/PDF/SERENA/C27/20190801/serena_specsheet.pdf#page=3'
const releaseSource = 'https://global.nissannews.com/ja-JP/releases/190801-02-j'
const rows = [
  ['e-POWER G', 'epower-g', 'FF', 'DAA-HC27', 4685, 1695, 1865, 1760, 7, 5.5, 26.2, '195/65R15'],
  ['e-POWER ハイウェイスター', 'epower-highway', 'FF', 'DAA-HFC27', 4770, 1740, 1865, 1740, 7, 5.5, 26.2, '195/65R15'],
  ['G', 'g', 'FF', 'DAA-GC27', 4685, 1695, 1865, 1690, 8, 5.5, 16.6, '195/65R15'],
  ['ハイウェイスターV', 'highway-v', 'FF', 'DAA-GFC27', 4770, 1740, 1865, 1710, 8, 5.7, 16.6, '195/60R16'],
  ['G', 'g', '4WD', 'DAA-GNC27', 4685, 1695, 1875, 1770, 8, 5.5, 15.0, '195/65R15'],
]

export const phase87NissanSerenaC272019RemainingSpecs = {
  'serena:4': rows.map(([trim, suffix, drive, code, length, width, height, weight, seats, turningRadius, economy, tires]) => ({
    id: `nissan-201908-serena-c27-remaining-${suffix}-${drive.toLowerCase()}`,
    grade: `2019年8月 ${trim} ${drive}・${seats}人乗り（マイナーチェンジ、メーカーオプション非装着）`,
    code, length, width, height, wheelbase: 2860, turningRadius,
    seats, weight, drive,
    powertrain: trim.startsWith('e-POWER') ?
      'HR12DE 1.198L 発電用ガソリン＋EM57 駆動モーター・e-POWER シリーズ式' :
      'MR20DD 1.997L ガソリン＋SM24モーター・S-HYBRID マイルド式・CVT',
    fuelEconomy: { cycle: 'JC08', kmPerL: economy }, source, releaseSource,
    sourceTableColumn: `${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / ${seats} / August 2019 no options`,
    sourceCondition: `2019年8月のメーカーオプション非装着・${tires}タイヤ、車両重量${weight}kg／車両総重量${weight + (seats === 7 ? 385 : 440)}kg。${seats === 7 && trim === 'e-POWER G' ? '16インチアルミのオプションで最小回転半径5.7m。' : ''}JC08の表列であり、2020年以降のWLTC数値と直接比較しない。`,
  })),
}
