// Missing distinct August 2020 C27 columns. Same table separates WLTC from
// the additional JC08 figures, and the 4WD body height differs by 10 mm.
const source = 'https://history.nissan.co.jp/ARCHIVES/PDF/SERENA/C27/20200817/serena_specsheet.pdf#page=3'
const releaseSource = 'https://global.nissannews.com/ja-JP/releases/200817-01-j'
const row = ({ trim, suffix, electric, drive, wide, weight, radius }) => {
  const code = electric ? (wide ? '6AA-HFC27' : '6AA-HC27') :
    (wide ? (drive === '4WD' ? '5AA-GFNC27' : '5AA-GFC27') : (drive === '4WD' ? '5AA-GNC27' : '5AA-GC27'))
  const economy = electric ? 18.0 : drive === '4WD' ? 11.8 : 13.2
  const seats = electric ? 7 : 8
  return {
    id: `nissan-202008-serena-c27-${suffix}-${drive.toLowerCase()}`,
    grade: `2020年8月 ${trim} ${drive}・${seats}人乗り（仕様向上、メーカーオプション非装着）`,
    code, length: wide ? 4770 : 4685, width: wide ? 1740 : 1695,
    height: drive === '4WD' ? 1875 : 1865, wheelbase: 2860,
    turningRadius: radius, seats, weight, drive,
    powertrain: electric ? 'HR12DE 1.198L 発電用ガソリン＋EM57 駆動モーター・e-POWER シリーズ式' :
      'MR20DD 1.997L ガソリン＋SM24モーター・S-HYBRID マイルド式・CVT',
    fuelEconomy: { cycle: 'WLTC', kmPerL: economy }, source, releaseSource,
    sourceTableColumn: `${trim} / ${drive} / ${code} / ${seats} / August 2020 no options`,
    sourceCondition: `2020年8月・メーカーオプション非装着。車両重量${weight}kg、車両総重量${weight + (seats === 7 ? 385 : 440)}kg。${electric && (trim === 'e-POWER XV' || trim === 'e-POWER ハイウェイスターV') ? '16インチアルミのオプション装着時は最小回転半径5.7m、WLTC17.2km/L。' : ''}`,
  }
}

export const phase85NissanSerenaC272020GradeSpecs = {
  'serena:4': [
    row({ trim: 'e-POWER XV', suffix: 'epower-xv', electric: true, drive: '2WD', wide: false, weight: 1760, radius: 5.5 }),
    row({ trim: 'e-POWER ハイウェイスター', suffix: 'epower-highway', electric: true, drive: '2WD', wide: true, weight: 1740, radius: 5.5 }),
    row({ trim: 'e-POWER ハイウェイスターV', suffix: 'epower-highway-v', electric: true, drive: '2WD', wide: true, weight: 1780, radius: 5.5 }),
    row({ trim: 'XV', suffix: 'xv', electric: false, drive: '2WD', wide: false, weight: 1680, radius: 5.5 }),
    row({ trim: 'G', suffix: 'g', electric: false, drive: '2WD', wide: false, weight: 1690, radius: 5.5 }),
    row({ trim: 'ハイウェイスター', suffix: 'highway', electric: false, drive: '2WD', wide: true, weight: 1670, radius: 5.5 }),
    row({ trim: 'ハイウェイスターG', suffix: 'highway-g', electric: false, drive: '2WD', wide: true, weight: 1710, radius: 5.7 }),
    row({ trim: 'XV', suffix: 'xv', electric: false, drive: '4WD', wide: false, weight: 1770, radius: 5.5 }),
    row({ trim: 'ハイウェイスター', suffix: 'highway', electric: false, drive: '4WD', wide: true, weight: 1760, radius: 5.5 }),
  ],
}
