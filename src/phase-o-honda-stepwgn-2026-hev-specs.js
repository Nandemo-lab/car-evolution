// Honda's current e:HEV FF table separates AIR EX from SPADA. The values
// here are the standard seven-seat columns; the 8-seat option is 10kg lighter.
const source = 'https://www.honda.co.jp/STEPWGN/common/pdf/stepwgn_spec_list.pdf#page=1'
const catalog = 'https://www.honda.co.jp/STEPWGN/catalog/'

export const phaseOHondaStepwgn2026HevSpecs = {
  'stepwgn:5': [
    {
      id: 'honda-202610-stepwgn-ehev-air-ex-ff-seven-phase-o',
      grade: '2026年10月 e:HEV AIR EX・FF・7人乗り（標準2列目独立シート）',
      code: '6AA-RP8', length: 4800, width: 1750, height: 1840,
      wheelbase: 2890, seats: 7, weight: 1830, drive: 'FF',
      powertrain: 'LFA 1.993L ガソリン＋H4モーター・e:HEV・電気式無段変速機',
      fuelEconomy: { cycle: 'WLTC', kmPerL: 19.8 }, source, releaseSource: catalog,
      sourceTableColumn: 'e:HEV AIR EX / 2WD / 6AA-RP8 / 7 / 1830kg / WLTC19.8',
      sourceCondition: 'Honda 2026年10月掲載の現行主要諸元。AIR EX FFの7人乗り標準列。8人乗りオプションの括弧内1820kgと混同しない',
    },
    {
      id: 'honda-202610-stepwgn-ehev-spada-ff-seven-phase-o',
      grade: '2026年10月 e:HEV SPADA・FF・7人乗り（標準2列目独立シート）',
      code: '6AA-RP8', length: 4830, width: 1750, height: 1840,
      wheelbase: 2890, seats: 7, weight: 1840, drive: 'FF',
      powertrain: 'LFA 1.993L ガソリン＋H4モーター・e:HEV・電気式無段変速機',
      fuelEconomy: { cycle: 'WLTC', kmPerL: 19.6 }, source, releaseSource: catalog,
      sourceTableColumn: 'e:HEV SPADA / 2WD / 6AA-RP8 / 7 / 1840kg / WLTC19.6',
      sourceCondition: 'Honda 2026年10月掲載の現行主要諸元。SPADA FFの7人乗り標準列。AIR EXとの全長30mm・重量10kg・WLTC0.2km/L差を保持',
    },
  ],
}
