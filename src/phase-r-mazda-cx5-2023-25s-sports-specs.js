// 2023年5月仕様の25S Sports Appearance。25S 2.5Lの専用装備グレードで、
// 2019年25Tターボや2025年12月版と発売時点を混同しない。
const source = 'https://www.mazda.co.jp/globalassets/assets/cars/cx-5/common/pdf/cx-5_specification_202210.pdf#page=1'
const equipmentSource = 'https://www.mazda.co.jp/globalassets/assets/cars/cx-5/common/pdf/cx-5_specification_202210.pdf#page=6'
const row = (drive, weight, economy) => ({
  id: `mazda-phase-r-202305-cx5-25s-sports-${drive.toLowerCase()}`,
  grade: `2023年5月 25S Sports Appearance・${drive}・6EC-AT・19インチ・5人乗り（標準仕様）`,
  code: '6BA-KF5P', length: 4575, width: 1845, height: 1690, wheelbase: 2700,
  turningRadius: 5.5, seats: 5, weight, drive,
  powertrain: 'PY-RPS 2.488L SKYACTIV-G 2.5 レギュラーガソリン・6EC-AT',
  fuelEconomy: { cycle: 'WLTC', kmPerL: economy }, source, equipmentSource,
  sourceTableColumn: `25S Sports Appearance / ${drive === 'FF' ? '2WD' : '4WD'} / 6BA-KF5P / 5 / 19インチ / 2023年5月`,
  sourceCondition: 'マツダ2023年5月主要諸元と装備表。L Package／Sports Appearance／Exclusive Mode共通の車体諸元列とSports Appearance専用装備列を区別。ガソリン25SでありディーゼルXDや25Tターボではない。',
})

export const phaseRMazdaCx5202325sSportsSpecs = {
  'cx-5:0': [row('FF', 1590, 13.8), row('4WD', 1650, 13.0)],
}
