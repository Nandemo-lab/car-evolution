// Final two unregistered columns of Nissan's August 2020 C27 table. Its WLTC
// results must not be substituted for August 2019 JC08 figures.
const source = 'https://history.nissan.co.jp/ARCHIVES/PDF/SERENA/C27/20200817/serena_specsheet.pdf#page=3'
const releaseSource = 'https://global.nissannews.com/ja-JP/releases/200817-01-j'

export const phase88NissanSerenaC272020FinalSpecs = {
  'serena:4': [
    {
      id: 'nissan-202008-serena-c27-epower-g-ff',
      grade: '2020年8月 e-POWER G FF・7人乗り（仕様向上、メーカーオプション非装着）',
      code: '6AA-HC27', length: 4685, width: 1695, height: 1865,
      wheelbase: 2860, turningRadius: 5.5, seats: 7, weight: 1760, drive: 'FF',
      powertrain: 'HR12DE 1.198L 発電用ガソリン＋EM57 駆動モーター・e-POWER シリーズ式',
      fuelEconomy: { cycle: 'WLTC', kmPerL: 18.0 }, source, releaseSource,
      sourceTableColumn: 'e-POWER G / 2WD / 6AA-HC27 / 7 / August 2020 no options',
      sourceCondition: '標準195/65R15、車両重量1760kg／総重量2145kg。195/60R16と16インチアルミのメーカーオプション装着時は回転半径5.7m、WLTC17.2km/L。2019年型DAAのJC08とは測定条件が異なる。',
    },
    {
      id: 'nissan-202008-serena-c27-g-4wd',
      grade: '2020年8月 G 4WD・8人乗り（仕様向上、メーカーオプション非装着）',
      code: '5AA-GNC27', length: 4685, width: 1695, height: 1875,
      wheelbase: 2860, turningRadius: 5.5, seats: 8, weight: 1770, drive: '4WD',
      powertrain: 'MR20DD 1.997L ガソリン＋SM24モーター・S-HYBRID マイルド式・CVT',
      fuelEconomy: { cycle: 'WLTC', kmPerL: 11.8 }, source, releaseSource,
      sourceTableColumn: 'G / 4WD / 5AA-GNC27 / 8 / August 2020 no options',
      sourceCondition: '標準195/65R15、車両重量1770kg／総重量2210kg。幅1695mm・高さ1875mm。2020年8月のプロパイロット標準化対象はGを含まず、装着車はオプション・現車確認が必要。',
    },
  ],
}
