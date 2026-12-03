// Honda September 2024 launch factbook, series specification table page 12.
// JOY turbo has separate 2024 measurements in phase67; the source tables differ.
const source = 'https://www.honda.co.jp/factbook/auto/nbox/202409/4240926-n-box.pdf#page=12'
export const phase42HondaNboxJoySpecs = {
  'n-box:2': [
    {
      id: 'honda-202409-nbox-joy-ff-phase42',
      grade: '2024年9月 N-BOX JOY・FF・CVT・4人乗り（発売時標準仕様）',
      code: '6BA-JF5', length: 3395, width: 1475, height: 1790,
      wheelbase: 2520, turningRadius: 4.5, seats: 4, weight: 920, drive: 'FF',
      powertrain: 'S07B 0.658L ガソリン・CVT',
      fuelEconomy: { cycle: 'WLTC', kmPerL: 21.3 }, source,
      sourceTableColumn: 'N-BOX JOY / 2WD / 6BA-JF5 / 4 / 920kg / WLTC 21.3',
    },
    {
      id: 'honda-202409-nbox-joy-4wd-phase42',
      grade: '2024年9月 N-BOX JOY・4WD・CVT・4人乗り（発売時標準仕様）',
      code: '6BA-JF6', length: 3395, width: 1475, height: 1815,
      wheelbase: 2520, turningRadius: 4.8, seats: 4, weight: 980, drive: '4WD',
      powertrain: 'S07B 0.658L ガソリン・CVT',
      fuelEconomy: { cycle: 'WLTC', kmPerL: 19.3 }, source,
      sourceTableColumn: 'N-BOX JOY / 4WD / 6BA-JF6 / 4 / 980kg / WLTC 19.3',
    },
  ],
}
