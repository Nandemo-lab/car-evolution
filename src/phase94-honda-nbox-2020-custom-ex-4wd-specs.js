// 2020-12 N-BOX Custom EX naturally aspirated, 4WD, standard mass.
// FF 930kg/21.2 WLTC duplicates the already verified ordinary EX FF condition.
const source = 'https://www.honda.co.jp/auto-archive/nbox/2021/common/pdf/nbox_spec_list.pdf#page=1'
const releaseSource = 'https://global.honda/jp/news/2020/4201224-n-box.html'
export const phase94HondaNbox2020CustomEx4wdSpecs = {
  'n-box:1': [{
    id: 'honda-202012-nbox-custom-ex-4wd-phase94',
    grade: '2020年12月 N-BOX Custom EX・4WD・CVT・4人乗り（助手席スーパースライド、Honda SENSING標準）',
    code: '6BA-JF4', length: 3395, width: 1475, height: 1815, wheelbase: 2520,
    seats: 4, weight: 1000, drive: '4WD',
    powertrain: 'S07B 0.658L ガソリン・CVT',
    fuelEconomy: { cycle: 'WLTC', kmPerL: 19.8 }, source, releaseSource,
    sourceTableColumn: 'N-BOX Custom EX / 4WD / 6BA-JF4 / 4 / super-slide / 1000kg / WLTC 19.8',
  }],
}
