// 2021-12 announced / 2023-09 ending N-BOX Custom L 4WD, naturally aspirated.
// Standard mass 980kg; do not substitute optional equipment maximum mass.
const source = 'https://www.honda.co.jp/auto-archive/nbox/2023/common/pdf/nbox_spec_list.pdf#page=1'
const releaseSource = 'https://global.honda/jp/news/2021/4211216-n-box.html'
export const phase97HondaNbox2023CustomL4wdSpecs = {
  'n-box:1': [{
    id: 'honda-202112-nbox-custom-l-4wd-phase97',
    grade: '2021年12月 N-BOX Custom L・4WD・CVT・4人乗り（改良系の2023年9月終了モデル諸元、ベンチシート）',
    code: '6BA-JF4', length: 3395, width: 1475, height: 1815, wheelbase: 2520,
    seats: 4, weight: 980, drive: '4WD',
    powertrain: 'S07B 0.658L ガソリン・CVT',
    fuelEconomy: { cycle: 'WLTC', kmPerL: 19.8 }, source, releaseSource,
    sourceTableColumn: 'N-BOX Custom L / 4WD / 6BA-JF4 / 4 / bench / standard 980kg / WLTC 19.8',
  }],
}
