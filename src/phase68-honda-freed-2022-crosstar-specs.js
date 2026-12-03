// 2022 June FREED, archived in Honda's May 2024 final catalog.
// Option-dependent weights remain unpopulated; only exact grade/drivetrain
// and shared published dimensions and WLTC rows are recorded.
const source = 'https://www.honda.co.jp/auto-archive/freed/2024/common/pdf/freed_spec_list.pdf#page=1'
const gradeSource = 'https://www.honda.co.jp/auto-archive/freed/2024/webcatalog/type/compare/'
const releaseSource = 'https://global.honda/jp/news/2022/4220623-freed.html'
export const phase68HondaFreed2022CrosstarSpecs = {
  'freed:1': [
    {
      id: 'honda-202206-freed-crosstar-gas-4wd-six-phase68',
      grade: '2022年6月 CROSSTAR・ガソリン・4WD・6人乗り（2024年5月終売時掲載諸元）',
      code: '5BA-GB6', length: 4265, width: 1695, height: 1735,
      wheelbase: 2740, turningRadius: 5.2, seats: 6, drive: '4WD',
      powertrain: 'L15B 1.496L ガソリン・CVT',
      fuelEconomy: { cycle: 'WLTC', kmPerL: 15.6 }, source, gradeSource, releaseSource,
      sourceTableColumn: 'CROSSTAR / 4WD / 5BA-GB6 / 6 / 2024-05 archive / WLTC 15.6',
    },
    {
      id: 'honda-202206-freed-hybrid-crosstar-ff-six-phase68',
      grade: '2022年6月 HYBRID CROSSTAR・FF・6人乗り（2024年5月終売時掲載諸元）',
      code: '6AA-GB7', length: 4265, width: 1695, height: 1710,
      wheelbase: 2740, turningRadius: 5.2, seats: 6, drive: 'FF',
      powertrain: 'LEB 1.496L ガソリン＋H1モーター・i-DCD パラレル式・7速DCT',
      fuelEconomy: { cycle: 'WLTC', kmPerL: 20.9 }, source, gradeSource, releaseSource,
      sourceTableColumn: 'HYBRID CROSSTAR / 2WD / 6AA-GB7 / 6 / 2024-05 archive / WLTC 20.9',
    },
  ],
}
