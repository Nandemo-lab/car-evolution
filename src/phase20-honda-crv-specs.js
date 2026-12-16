// Honda 2026 launch specification sheet: the standard RS AWD is a separate
// physical column from RS FF and BLACK EDITION AWD (which is 30kg heavier).
export const phase20HondaCrvSpecs = {
  'cr-v:5': [{
    id: 'honda-202602-crv-ehev-rs-awd',
    grade: '2026年2月 e:HEV RS 4WD・5人乗り（標準仕様）',
    code: '6AA-RS6', length: 4700, width: 1865, height: 1680,
    wheelbase: 2700, turningRadius: 5.5, seats: 5, weight: 1800,
    drive: '4WD', powertrain: 'LFC2 1.993L ガソリン＋H6モーター・e:HEV・電気式無段変速機',
    fuelEconomy: { cycle: 'WLTC', kmPerL: 18.2 },
    source: 'https://www.honda.co.jp/CR-V/common/pdf/cr-v_spec_list.pdf#page=1',
    sourceColumn: 'e:HEV RS / 4WD / 6AA-RS6 / 5 / standard',
    sourceCondition: '2026年2月発売時のHonda主要諸元。BLACK EDITIONではない標準RS AWD列',
  }],
}
