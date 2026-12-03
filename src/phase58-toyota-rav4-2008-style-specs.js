// Toyota certified U-Car individual grade pages, September 2008 Style.
// This release month has a distinct body length from X/Sport; retain exact
// grade and drive instead of applying a model-wide dimension or economy.
const style = (number, code, weight, economy) => ({
  id: `toyota-phase58-rav4-200809-${number}`,
  grade: `2008年9月 スタイル・${code.endsWith('31W') ? '4WD' : 'FF'}・5人乗り`,
  code, length: 4335, width: 1815, height: 1685, wheelbase: 2560,
  turningRadius: 5.1, seats: 5, weight,
  drive: code.endsWith('31W') ? '4WD' : 'FF',
  powertrain: '2AZ-FE 2.362L ガソリン・Super CVT-i',
  fuelEconomy: { cycle: '10・15', kmPerL: economy },
  source: `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4/200809/${number}/`,
  sourceCondition: 'トヨタ認定中古車2008年9月発売型スタイルの当該駆動方式別情報。燃費は個別ページの10モード／10・15モード欄の値であり、WLTC値ではない。',
})

export const phase58ToyotaRav42008StyleSpecs = {
  'rav4:4': [
    style('10050287', 'DBA-ACA36W', 1460, 13.4),
    style('10050282', 'DBA-ACA31W', 1520, 12.6),
  ],
}
