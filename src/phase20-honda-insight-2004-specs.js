// Honda's archived October 2004 ZE1 model certifies 36.0 km/L for 5MT,
// versus 35.0 km/L and HN-ZE1 for the 1999 launch configuration.
export const phase20HondaInsight2004Specs = {
  'insight:0': [{
    id: 'honda-200410-insight-5mt-ff',
    grade: '2004年10月 1.0L IMA 5MT FF・2人乗り（標準仕様）',
    code: 'AAA-ZE1', length: 3940, width: 1695, height: 1355,
    wheelbase: 2400, turningRadius: 4.8, seats: 2, weight: 820,
    drive: 'FF', powertrain: 'ECA 0.995L ガソリン＋MF2モーター・5MT',
    fuelEconomy: { cycle: '10・15', kmPerL: 36.0 },
    source: 'https://www.honda.co.jp/auto-archive/insight/2006/grade-data/index.html',
    sourceColumn: 'IMA 5MT / FF / AAA-ZE1 / 2 / standard',
    sourceCondition: '2004年10月発表・2006年8月終了モデル。ナビ非装着820kg、10・15モード',
  }],
}
