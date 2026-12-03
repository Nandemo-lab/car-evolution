// Remaining June 2024 launch configurations, checked against the dated
// Honda launch grade list and the factbook's dimensions and type-code table.
const source = 'https://www.honda.co.jp/factbook/auto/FREED/202406/4240627-freed.pdf#page=46'
const row = (id, grade, code, width, seats, drive, powertrain) => ({
  id: `honda-202406-freed-${id}`, grade: `2024年6月 ${grade}・${drive}・${seats}人乗り`,
  code, length: 4310, width, height: drive === '4WD' ? 1780 : 1755,
  wheelbase: 2740, turningRadius: 5.2, seats, drive, powertrain, source,
  sourceTableColumn: `${grade} / ${drive === 'FF' ? '2WD' : drive} / ${code} / ${seats} / 2024年6月発売時`,
  sourceCondition: '2024年6月発売時の同グレード・駆動・席数。後年の改良グレード、燃費や車重は混在させない',
})

export const phase65HondaFreed2024CompletionSpecs = {
  'freed:2': [
    row('ehev-air-4wd-six', 'e:HEV AIR', '6AA-GT7', 1695, 6, '4WD', '1.5L e:HEV'),
    row('gas-air-4wd-six', 'AIR ガソリン', '5BA-GT3', 1695, 6, '4WD', '1.5L ガソリン・CVT'),
    row('gas-air-ex-ff-six', 'AIR EX ガソリン', '5BA-GT1', 1695, 6, 'FF', '1.5L ガソリン・CVT'),
    row('gas-air-ex-4wd-six', 'AIR EX ガソリン', '5BA-GT3', 1695, 6, '4WD', '1.5L ガソリン・CVT'),
    row('gas-crosstar-ff-six', 'CROSSTAR ガソリン', '5BA-GT2', 1720, 6, 'FF', '1.5L ガソリン・CVT'),
    row('gas-crosstar-4wd-five', 'CROSSTAR ガソリン', '5BA-GT4', 1720, 5, '4WD', '1.5L ガソリン・CVT'),
  ],
}
