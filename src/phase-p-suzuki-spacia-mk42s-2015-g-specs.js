// The 2015 S-Ene Charge launch sheet separates standard G and X grades.
// Earlier X rows are already registered; keep G's two source columns distinct.
const source = 'https://www.suzuki.co.jp/release/a/2015/0519/pdf/0519.pdf#page=2'

const grade = (drive, jc08) => ({
  id: `suzuki-201505-spacia-mk42s-g-${drive.toLowerCase()}`,
  grade: `2015年5月 スペーシア G S-エネチャージ・${drive}・CVT・4人乗り（標準仕様）`,
  code: 'DAA-MK42S', seats: 4, drive,
  powertrain: 'R06A 0.658L ガソリン＋WA04Aモーター・S-エネチャージ・CVT',
  fuelEconomy: { cycle: 'JC08', kmPerL: jc08 }, source,
  sourceTableColumn: `G / ${drive === 'FF' ? '2WD' : '4WD'} / DAA-MK42S / 4 / 2015年5月 JC08 ${jc08}`,
  sourceSpecPdf: 'https://www.suzuki.co.jp/about/csr/report/2016/pdf/2016_envj_07_01.pdf#page=4',
  sourceCondition: `2015年5月改良時のG・${drive === 'FF' ? '2WD' : '4WD'}・CVTの標準車。安全支援は当時メーカーオプション。初代2013年MK32Sと2020年MK53Sの燃費を流用せず、発売時列で特定できない外寸・重量は未登録。`,
})

export const phasePSuzukiSpaciaMk42s2015GSpecs = {
  'spacia:0': [grade('FF', 32.0), grade('4WD', 29.0)],
}
