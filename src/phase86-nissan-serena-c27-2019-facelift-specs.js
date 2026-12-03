// The August 2019 facelift retained JC08 certification and DAA chassis codes.
// Each row is the unoptioned column from Nissan's 2019 specification table.
const source = 'https://history.nissan.co.jp/ARCHIVES/PDF/SERENA/C27/20190801/serena_specsheet.pdf#page=3'
const releaseSource = 'https://global.nissannews.com/ja-JP/releases/190801-02-j'
const row = ({ trim, suffix, electric, drive, wide, weight, radius, economy, tires }) => {
  const code = electric ? (wide ? 'DAA-HFC27' : 'DAA-HC27') :
    (wide ? (drive === '4WD' ? 'DAA-GFNC27' : 'DAA-GFC27') :
      (drive === '4WD' ? 'DAA-GNC27' : 'DAA-GC27'))
  const seats = electric ? 7 : 8
  return {
    id: `nissan-201908-serena-c27-facelift-${suffix}-${drive.toLowerCase()}`,
    grade: `2019年8月 ${trim} ${drive}・${seats}人乗り（マイナーチェンジ、メーカーオプション非装着）`,
    code, length: wide ? 4770 : 4685, width: wide ? 1740 : 1695,
    height: drive === '4WD' ? 1875 : 1865, wheelbase: 2860,
    turningRadius: radius, seats, weight, drive,
    powertrain: electric ? 'HR12DE 1.198L 発電用ガソリン＋EM57 駆動モーター・e-POWER シリーズ式' :
      'MR20DD 1.997L ガソリン＋SM24モーター・S-HYBRID マイルド式・CVT',
    fuelEconomy: { cycle: 'JC08', kmPerL: economy }, source, releaseSource,
    sourceTableColumn: `${trim} / ${drive} / ${code} / ${seats} / August 2019 no options`,
    sourceCondition: `2019年8月・メーカーオプション非装着。${tires}、車両重量${weight}kg、車両総重量${weight + (electric ? 385 : 440)}kg。${electric ? '16インチアルミのメーカーオプション装着時は最小回転半径5.7m。装着品と重量によってJC08表示値が変わるため個体の仕様を照合。' : ''}2019年のJC08値を2020年以降のWLTC値と直接比較しない。`,
  }
}

export const phase86NissanSerenaC272019FaceliftSpecs = {
  'serena:4': [
    row({ trim: 'e-POWER XV', suffix: 'epower-xv', electric: true, drive: '2WD', wide: false, weight: 1760, radius: 5.5, economy: 26.2, tires: '195/65R15' }),
    row({ trim: 'e-POWER ハイウェイスターV', suffix: 'epower-highway-v', electric: true, drive: '2WD', wide: true, weight: 1760, radius: 5.5, economy: 26.2, tires: '195/65R15' }),
    row({ trim: 'XV', suffix: 'xv', electric: false, drive: '2WD', wide: false, weight: 1680, radius: 5.5, economy: 16.6, tires: '195/65R15' }),
    row({ trim: 'ハイウェイスター', suffix: 'highway', electric: false, drive: '2WD', wide: true, weight: 1670, radius: 5.5, economy: 16.6, tires: '195/65R15' }),
    row({ trim: 'XV', suffix: 'xv', electric: false, drive: '4WD', wide: false, weight: 1780, radius: 5.5, economy: 15.0, tires: '195/65R15' }),
    row({ trim: 'ハイウェイスター', suffix: 'highway', electric: false, drive: '4WD', wide: true, weight: 1760, radius: 5.5, economy: 15.8, tires: '195/65R15' }),
  ],
}
