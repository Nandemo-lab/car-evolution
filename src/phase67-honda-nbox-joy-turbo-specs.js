// Honda September 2024 JOY launch factbook, full table page 12.
// JOY turbo has its own weight and WLTC values; do not copy CUSTOM turbo.
const source = 'https://www.honda.co.jp/factbook/auto/nbox/202409/4240926-n-box.pdf#page=12'
export const phase67HondaNboxJoyTurboSpecs = {
  'n-box:2': [
    {
      id: 'honda-202409-nbox-joy-turbo-ff-phase67',
      grade: '2024年9月 N-BOX JOY ターボ・FF・CVT・4人乗り（発売時標準仕様）',
      code: '6BA-JF5', length: 3395, width: 1475, height: 1790,
      wheelbase: 2520, turningRadius: 4.7, seats: 4, weight: 930, drive: 'FF',
      powertrain: 'S07B 0.658L ガソリンターボ・CVT＋パドルシフト',
      fuelEconomy: { cycle: 'WLTC', kmPerL: 20.2 }, source,
      sourceTableColumn: 'N-BOX JOY ターボ / 2WD / 6BA-JF5 / 4 / 930kg / WLTC 20.2',
    },
    {
      id: 'honda-202409-nbox-joy-turbo-4wd-phase67',
      grade: '2024年9月 N-BOX JOY ターボ・4WD・CVT・4人乗り（発売時標準仕様）',
      code: '6BA-JF6', length: 3395, width: 1475, height: 1815,
      wheelbase: 2520, turningRadius: 4.8, seats: 4, weight: 990, drive: '4WD',
      powertrain: 'S07B 0.658L ガソリンターボ・CVT＋パドルシフト',
      fuelEconomy: { cycle: 'WLTC', kmPerL: 18.4 }, source,
      sourceTableColumn: 'N-BOX JOY ターボ / 4WD / 6BA-JF6 / 4 / 990kg / WLTC 18.4',
    },
  ],
}
