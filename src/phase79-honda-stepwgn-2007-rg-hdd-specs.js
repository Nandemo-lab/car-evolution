// Honda 2007-11 RG facelift, 2009-09 archive. The first FF/4WD pair
// belongs to G・L HDDナビ; plain G is the third pair in the same table.
const source = 'https://www.honda.co.jp/auto-archive/stepwgn/spada/2009/webcatalogue/grade-data/index.html'
const releaseSource = 'https://global.honda/jp/news/2007/4071101-stepwgn.html'
export const phase79HondaStepwgn2007RgHddSpecs = {
  'stepwgn:2': [
    ...[
      ['ff', 'FF', 'DBA-RG1', 1770, 1540, 12.6],
      ['4wd', '4WD', 'DBA-RG2', 1785, 1620, 11.6],
    ].map(([variant, drive, code, height, weight, economy]) => ({
      id: `honda-200711-stepwgn-g-l-hdd-${variant}-phase79`,
      grade: `2007年11月 G・L HDDナビ パッケージ・${drive}・4AT・8人乗り（2009年9月終了時、メーカーオプション非装着）`,
      code, length: 4640, width: 1695, height, wheelbase: 2855,
      turningRadius: 5.3, seats: 8, weight, drive,
      powertrain: 'K20A 1.998L ガソリン・4AT',
      fuelEconomy: { cycle: '10・15', kmPerL: economy }, source, releaseSource,
      sourceColumn: `G・L HDDナビ パッケージ / ${drive} / ${code} / 8 / 205/65R15 / ${weight}kg / 10・15 ${economy.toFixed(1)}`,
      sourceCondition: '2007年11月発表・2009年9月終了型のHonda公式HTML表。15インチ・8人標準仕様、2列目キャプテンシートと16インチなどメーカーオプション非装着',
    })),
  ],
}
