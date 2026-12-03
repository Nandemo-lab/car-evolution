// Manufacturer launch/archived grade tables, with only previously absent
// measured configurations. Optional weights in parentheses are excluded.
const nOneSource = 'https://www.honda.co.jp/factbook/auto/n-one/201211/20121101_N-ONE.pdf#page=20'
const nOne = (name, drive, weight, economy, turbo) => ({
  id: `honda-phase44-201211-none-${name.toLowerCase().replaceAll(' ', '-')}-${drive.toLowerCase()}`,
  grade: `2012年11月 ${name}・${drive}・CVT・4人乗り（標準仕様）`,
  code: drive === 'FF' ? 'DBA-JG1' : 'DBA-JG2',
  length: 3395, width: 1475, height: drive === 'FF' ? 1610 : 1630,
  wheelbase: 2520, turningRadius: drive === 'FF' ? 4.5 : 4.7,
  seats: 4, weight, drive,
  powertrain: `S07A 0.658L ガソリン${turbo ? 'ターボ' : ''}・CVT`,
  fuelEconomy: { cycle: 'JC08', kmPerL: economy },
  source: nOneSource,
  sourceTableColumn: `${name} / ${drive === 'FF' ? '2WD' : '4WD'} / ${drive === 'FF' ? 'DBA-JG1' : 'DBA-JG2'} / 4 / ${weight}kg / JC08 ${economy.toFixed(1)}`,
  sourceCondition: 'メーカーオプション装着時の括弧内重量・燃費を除く諸元表の標準値。',
})

const freedSource = 'https://www.honda.co.jp/auto-archive/freed/2011/webcatalog/spec/pdf/freed-spec-list.pdf#page=1'
const freed = (name, drive, weight, economy) => ({
  id: `honda-phase44-201011-freed-${name.toLowerCase().replaceAll(' ', '-')}-${drive.toLowerCase()}`,
  grade: `2010年11月 ${name}・2列シート・5人乗り・${drive}・${drive === 'FF' ? 'CVT' : '5AT'}`,
  code: drive === 'FF' ? 'DBA-GB3' : 'DBA-GB4',
  length: 4215, width: 1695, height: drive === 'FF' ? 1715 : 1745,
  wheelbase: 2740, turningRadius: 5.2, seats: 5, weight, drive,
  powertrain: `L15A 1.496L ガソリン・${drive === 'FF' ? 'CVT' : '5AT'}`,
  fuelEconomy: { cycle: 'JC08', kmPerL: economy },
  source: freedSource,
  sourceTableColumn: `${name} / ${drive === 'FF' ? '2WD' : '4WD'} / ${drive === 'FF' ? 'DBA-GB3' : 'DBA-GB4'} / 5 / ${weight}kg / JC08 ${economy.toFixed(1)}`,
  releaseSource: 'https://www.honda.co.jp/auto-archive/freed/2011/',
})

export const phase44Honda20122010Specs = {
  'n-one:0': [
    nOne('Premium', 'FF', 850, 27.0, false),
    nOne('Premium', '4WD', 900, 25.0, false),
    nOne('Premium Tourer', '4WD', 910, 21.8, true),
  ],
  'freed:0': [
    freed('FLEX', 'FF', 1270, 16.6),
    freed('FLEX', '4WD', 1360, 13.2),
    freed('FLEXi Aero', 'FF', 1310, 16.6),
  ],
}
