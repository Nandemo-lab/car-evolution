// The 2018 Honda press specification fixes a distinct hybrid powertrain and
// November launch. It must not inherit the August gasoline EX figures.
export const phase10ContinuationCatalogSpecs = {
  'cr-v:4': [
    {
      id: 'honda-201811-crv-hybrid-ex-ff-five',
      grade: '2018年11月 HYBRID EX 2.0L FF・5人乗り',
      code: '6AA-RT5',
      length: 4605, width: 1855, height: 1680, wheelbase: 2660,
      turningRadius: 5.5, seats: 5, weight: 1610, drive: 'FF',
      powertrain: '2.0L SPORT HYBRID i-MMD・電気式無段変速機',
      fuelEconomy: { cycle: 'WLTC', kmPerL: 21.2 },
      source: 'https://www.honda.co.jp/factbook/auto/CR-V/201808/P33.pdf#page=1',
    },
  ],
}
