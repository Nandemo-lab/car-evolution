// One manufacturer dated grade per distinct, previously uncovered model.
// EV range and electricity consumption are not fuel economy in km/L; never populate fuelEconomy for Super-ONE.
export const phase10MoreCatalogSpecs = {
  'land-cruiser-fj:0': [
    { id: 'toyota-202606-land-cruiser-fj-vx-4wd', grade: '2026年6月 VX 2.7L ガソリン・4WD・5人乗り', code: '3BA-TRJ240W-GGTPK', length: 4575, width: 1855, height: 1960, wheelbase: 2580, turningRadius: 5.5, seats: 5, weight: 1960, drive: '4WD', powertrain: '2TR-FE 2.693L ガソリン＋6速AT', fuelEconomy: { cycle: 'WLTC', kmPerL: 8.7 }, source: 'https://toyota.jp/pages/contents/landcruiserfj/001_p_001/pdf/landcruiserfj_spec_202606.pdf#page=1' },
  ],
  'super-one:0': [
    { id: 'honda-202605-super-one-ff', grade: '2026年5月 Super-ONE EV・FF・4人乗り', code: 'ZAA-JG6', length: 3580, width: 1575, height: 1615, wheelbase: 2520, turningRadius: 5.2, seats: 4, weight: 1090, drive: 'FF', powertrain: 'MCF7 電気モーター（BEV）', source: 'https://www.honda.co.jp/factbook/auto/Super-ONE/202605/4260521-super-one.pdf#page=34' },
  ],
}
