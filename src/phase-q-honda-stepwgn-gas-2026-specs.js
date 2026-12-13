// Honda's October 2026 current table: STEP WGN AIR gasoline FF, seven seats.
// The AIR EX, SPADA and 4WD columns have different weights and WLTC figures.
const source = 'https://www.honda.co.jp/STEPWGN/common/pdf/stepwgn_spec_list.pdf#page=1'

export const phaseQHondaStepwgnGas2026Specs = {
  'stepwgn:5': [{
    id: 'honda-202610-stepwgn-air-gas-ff-seven-phase-q',
    grade: '2026年10月 AIR・1.5Lガソリン・FF・7人乗り',
    code: '5BA-RP6', length: 4800, width: 1750, height: 1840,
    wheelbase: 2890, seats: 7, weight: 1710, drive: 'FF',
    powertrain: 'L15C 1.496L ガソリン・CVT',
    fuelEconomy: { cycle: 'WLTC', kmPerL: 13.2 },
    source,
    releaseSource: 'https://www.honda.co.jp/STEPWGN/catalog/',
    sourceTableColumn: 'AIR / 2WD / 5BA-RP6 / 7 / 1710kg / WLTC13.2',
    sourceCondition: 'Honda公式2026年10月発行カタログと現行主要諸元表のAIR・FF・7人乗り列。ガソリンのCVT値で、e:HEV・AIR EX・SPADA・4WDの列を混用しない',
  }],
}
