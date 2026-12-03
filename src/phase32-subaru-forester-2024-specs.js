// April 2024 Subaru matrix. Bracketed masses in the source are maximum
// manufacturer-option combinations; these are standard-equipment columns only.
const source = 'https://www.subaru.jp/forester/forester/grade/docs/forester_specifications.pdf#page=1'
const row = (trim, code, height, weight, engine, economy) => ({
  id: `subaru-202404-forester-${trim.toLowerCase().replaceAll(/[^a-z]+/g, '-')}-standard`,
  grade: `2024年4月 ${trim}・AWD・CVT・5人乗り（標準装備値）`,
  code, length: 4640, width: 1815, height, wheelbase: 2670,
  turningRadius: 5.4, seats: 5, weight, drive: 'AWD',
  powertrain: engine === 'FB20'
    ? 'FB20 1.995L ガソリン＋モーター・e-BOXER（マイルドハイブリッド）・CVT'
    : 'CB18 1.795L 直噴ターボガソリン・CVT',
  fuelEconomy: { cycle: 'WLTC', kmPerL: economy },
  source,
  sourceColumn: `2024.04 / ${trim} / AWD / ${code} / 5 / standard`,
  sourceCondition: 'SUBARU 2024年4月版。メーカー装着オプションの最大車両重量（山括弧内）を除く標準装備値。',
})

export const phase32SubaruForester2024Specs = {
  'forester:4': [
    row('Touring', '5AA-SKE', 1715, 1620, 'FB20', 14.0),
    row('X-EDITION', '5AA-SKE', 1730, 1630, 'FB20', 14.0),
    row('X-BREAK', '5AA-SKE', 1715, 1640, 'FB20', 14.0),
    row('Advance', '5AA-SKE', 1730, 1640, 'FB20', 14.0),
    row('SPORT', '4BA-SK5', 1715, 1570, 'CB18', 13.6),
  ],
}
