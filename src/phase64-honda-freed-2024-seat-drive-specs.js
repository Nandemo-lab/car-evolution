// June 2024 launch: the seat/drive rows and dimensions are from Honda's
// FREED factbook p.46 and its dated launch price table. The same chassis
// code can have different seat layouts; each row names one configuration.
const source = 'https://www.honda.co.jp/factbook/auto/FREED/202406/4240627-freed.pdf#page=46'

const row = (id, grade, code, width, height, seats, drive, powertrain) => ({
  id: `honda-202406-freed-${id}`, grade: `2024年6月 ${grade}・${drive}・${seats}人乗り`,
  code, length: 4310, width, height, wheelbase: 2740, turningRadius: 5.2,
  seats, drive, powertrain, source,
  sourceTableColumn: `${grade} / ${drive === 'FF' ? '2WD' : drive} / ${code} / ${seats} / 2024年6月発売時`,
  sourceCondition: `2024年6月発売時 ${grade} / ${drive} / ${seats}人。2026年改良後の5人乗りAIR EXとは区別`,
})

export const phase64HondaFreed2024SeatDriveSpecs = {
  'freed:2': [
    row('ehev-air-ex-ff-six', 'e:HEV AIR EX', '6AA-GT5', 1695, 1755, 6, 'FF', '1.5L e:HEV'),
    row('ehev-air-ex-ff-seven', 'e:HEV AIR EX', '6AA-GT5', 1695, 1755, 7, 'FF', '1.5L e:HEV'),
    row('ehev-air-ex-4wd-six', 'e:HEV AIR EX', '6AA-GT7', 1695, 1780, 6, '4WD', '1.5L e:HEV'),
    row('ehev-crosstar-ff-five', 'e:HEV CROSSTAR', '6AA-GT6', 1720, 1755, 5, 'FF', '1.5L e:HEV'),
    row('ehev-crosstar-ff-six', 'e:HEV CROSSTAR', '6AA-GT6', 1720, 1755, 6, 'FF', '1.5L e:HEV'),
    row('ehev-crosstar-4wd-five', 'e:HEV CROSSTAR', '6AA-GT8', 1720, 1780, 5, '4WD', '1.5L e:HEV'),
    row('ehev-crosstar-4wd-six', 'e:HEV CROSSTAR', '6AA-GT8', 1720, 1780, 6, '4WD', '1.5L e:HEV'),
    row('gas-air-ex-ff-seven', 'AIR EX ガソリン', '5BA-GT1', 1695, 1755, 7, 'FF', '1.5L ガソリン・CVT'),
    row('gas-crosstar-ff-five', 'CROSSTAR ガソリン', '5BA-GT2', 1720, 1755, 5, 'FF', '1.5L ガソリン・CVT'),
    row('gas-crosstar-4wd-six', 'CROSSTAR ガソリン', '5BA-GT4', 1720, 1780, 6, '4WD', '1.5L ガソリン・CVT'),
  ],
}
