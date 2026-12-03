// Eight seats were a launch option on these 2022 types. Honda's May 2022
// release identifies the precise trim/drive/seat combinations; dimensions
// and type codes are checked against the matching archived specifications.
const source = 'https://www.honda.co.jp/factbook/auto/STEPWGN/220526/4220526-stepwgn.pdf#page=35'
const releaseSource = 'https://global.honda/jp/news/2022/4220526-stepwgn.html'
const row = (id, trim, code, length, height, drive, kind) => ({
  id: `honda-202205-stepwgn-eight-${id}`,
  grade: `2022年5月 ${trim} ${kind === 'ehev' ? '2.0L e:HEV' : '1.5Lガソリンターボ'}・${drive}・8人乗り（2列目6:4分割ベンチシート）`,
  code, length, width: 1750, height, wheelbase: 2890, seats: 8, drive,
  powertrain: kind === 'ehev' ? 'LFA 1.993L ガソリン＋H4駆動モーター・e:HEV・電気式無段変速機' : 'L15C 1.496L ガソリンターボ・CVT',
  source, releaseSource,
  sourceTableColumn: `${trim} / ${drive === 'FF' ? '2WD' : drive} / ${code} / 8 / 2列目ベンチシート`,
  sourceCondition: '2022年5月発売時のメーカーオプション2列目ベンチシート装着車。標準7人乗りと区別',
})

export const phase66HondaStepwgn2022EightSeatSpecs = {
  'stepwgn:5': [
    row('ehev-air-ff', 'e:HEV AIR', '6AA-RP8', 4800, 1840, 'FF', 'ehev'),
    row('ehev-spada-ff', 'e:HEV SPADA', '6AA-RP8', 4830, 1840, 'FF', 'ehev'),
    row('gas-air-ff', 'AIR', '5BA-RP6', 4800, 1840, 'FF', 'gas'),
    row('gas-air-4wd', 'AIR', '5BA-RP7', 4800, 1855, '4WD', 'gas'),
    row('gas-spada-ff', 'SPADA', '5BA-RP6', 4830, 1840, 'FF', 'gas'),
    row('gas-spada-4wd', 'SPADA', '5BA-RP7', 4830, 1855, '4WD', 'gas'),
  ],
}
