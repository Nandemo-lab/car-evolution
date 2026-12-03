// Nissan's December 2020 specification for the January 2021 Urban CHROME.
// Both are 2WD but have different seating, drivetrains and WLTC values.
const source = 'https://history.nissan.co.jp/ARCHIVES/PDF/SERENA/C27/20201217/serena_urbanchrome_specsheet.pdf#page=2'
const releaseSource = 'https://global.nissannews.com/ja-JP/releases/release-fbbfa237498209134a3d52d94a10e046-201217-01-j'

export const phase77NissanSerenaC27UrbanChromeSpecs = {
  'serena:4': [
    {
      id: 'nissan-202101-serena-c27-epower-highwaystarv-urban-chrome-2wd',
      grade: '2021年1月 e-POWER ハイウェイスターV アーバンクロム 2WD・7人乗り（2020年12月発表、メーカーオプション非装着）',
      code: '6AA-HFC27', length: 4770, width: 1740, height: 1865,
      wheelbase: 2860, turningRadius: 5.7, seats: 7, weight: 1790, drive: 'FF',
      powertrain: 'HR12DE 1.198L 発電用ガソリン＋EM57 駆動モーター・e-POWER シリーズ式',
      fuelEconomy: { cycle: 'WLTC', kmPerL: 17.2 }, source, releaseSource,
      sourceTableColumn: 'e-POWER ハイウェイスターV アーバンクロム / 2WD / 6AA-HFC27 / 7 / December 2020 PDF',
      sourceCondition: '2021年1月発売。メーカーオプション非装着で車両重量1790kg・車両総重量2175kg。JC08 23.4km/LをWLTCに転用しない。',
    },
    {
      id: 'nissan-202101-serena-c27-highwaystarv-urban-chrome-2wd',
      grade: '2021年1月 ハイウェイスターV アーバンクロム 2WD・8人乗り（2020年12月発表、メーカーオプション非装着）',
      code: '5AA-GFC27', length: 4770, width: 1740, height: 1865,
      wheelbase: 2860, turningRadius: 5.7, seats: 8, weight: 1720, drive: 'FF',
      powertrain: 'MR20DD 1.997L ガソリン＋SM24モーター・スマートシンプルハイブリッド・CVT',
      fuelEconomy: { cycle: 'WLTC', kmPerL: 13.2 }, source, releaseSource,
      sourceTableColumn: 'ハイウェイスターV アーバンクロム / 2WD / 5AA-GFC27 / 8 / December 2020 PDF',
      sourceCondition: '2021年1月発売。メーカーオプション非装着で車両重量1720kg・車両総重量2160kg。JC08 15.4km/LをWLTCに転用しない。',
    },
  ],
}
