// AUTECH's October 2007 Rider catalog separates 3.5/2.5L and rear/4WD
// type codes. It prints common dimensions for its three Rider packages;
// package-dependent vehicle mass and 10・15 economy are left unknown.
const source = 'https://www.autech.co.jp/history/sv/PDF/elgrand_rider_2007.pdf#page=3'
const releaseSource = 'https://www.autech.co.jp/release/20071023_02.html'

const row = (trim, engine, drive) => {
  const large = engine === 'VQ35DE'
  const code = `CBA-${large ? (drive === '4WD' ? 'NE51' : 'E51') : (drive === '4WD' ? 'MNE51' : 'ME51')}`
  return {
    id: `nissan-phase-p-200710-elgrand-rider-${trim === 'ハイパフォーマンススペック' ? 'high' : trim === 'パフォーマンススペック' ? 'performance' : 'standard'}-${large ? '35' : '25'}-${drive.toLowerCase()}`,
    grade: `2007年10月 ${trim === 'ライダー' ? trim : `ライダー ${trim}`}・${large ? '3.5L' : '2.5L'}・${drive}・5AT・8人乗り（オーテック仕様）`,
    code, length: 4880, width: 1795, height: 1900,
    wheelbase: 2950, turningRadius: 5.7, seats: 8, drive,
    powertrain: `${engine} ${large ? '3.498' : '2.495'}L ${large && trim === 'ハイパフォーマンススペック' ? '専用チューン' : ''}ガソリン・5M-ATx`,
    source, releaseSource,
    sourceTableColumn: `${trim} / ${drive === '4WD' ? '4WD' : '2WD'} / ${code} / 8 / ${engine} / 2007 Rider`,
    sourceCondition: '2007年10月31日発売のAUTECHライダー。型式はベース車型式。主要諸元表は複数の内装・性能仕様をまとめて示すため、個別仕様の重量と10・15モード燃費は転記しない。専用大型ルーフスポイラー装着車の全高は1960mmで、この標準値と区別する。',
  }
}

export const phasePNissanElgrand2007RiderSpecs = {
  'elgrand:1': [
    row('ハイパフォーマンススペック', 'VQ35DE', '2WD'),
    row('ハイパフォーマンススペック', 'VQ35DE', '4WD'),
    row('パフォーマンススペック', 'VQ25DE', '2WD'),
    row('パフォーマンススペック', 'VQ25DE', '4WD'),
    row('ライダー', 'VQ35DE', '2WD'),
    row('ライダー', 'VQ35DE', '4WD'),
    row('ライダー', 'VQ25DE', '2WD'),
    row('ライダー', 'VQ25DE', '4WD'),
  ],
}
