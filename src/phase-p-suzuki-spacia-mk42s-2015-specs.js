// 2015 switch from MK32S to MK42S: grade, drive and JC08 values follow
// Suzuki's May/August launch tables. 2016 environmental data confirms the
// MK42S engine/drive matrix; absent 2015 dimensions/weights are left unset.
const sourceByTrim = {
  X: ['https://www.suzuki.co.jp/release/a/2015/0519/pdf/0519.pdf#page=2', 'https://www.suzuki.co.jp/release/a/2015/0519/'],
  T: ['https://www.suzuki.co.jp/release/a/2015/0818b/pdf/0818b.pdf#page=2', 'https://www.suzuki.co.jp/release/a/2015/0818b/index.html'],
}

const grade = (trim, month, drive, economy) => ({
  id: `suzuki-2015-spacia-mk42s-${trim.toLowerCase()}-${drive.toLowerCase()}`,
  grade: `2015年${month}月 スペーシア ${trim} S-エネチャージ・${drive}・CVT・4人乗り（標準仕様）`,
  code: 'DAA-MK42S', seats: 4, drive,
  powertrain: `R06A 0.658L ガソリン${trim === 'T' ? 'ターボ' : ''}＋WA04Aモーター・S-エネチャージ・CVT`,
  fuelEconomy: { cycle: 'JC08', kmPerL: economy },
  source: sourceByTrim[trim][drive === 'FF' ? 0 : 1],
  sourceSpecPdf: 'https://www.suzuki.co.jp/about/csr/report/2016/pdf/2016_envj_07_01.pdf#page=4',
  sourceCondition: `発売時の${trim}・${drive === 'FF' ? '2WD' : '4WD'}・CVTのメーカー標準車。Xの2WDに後席右側パワースライドドアを追加するとJC08 30.6 km/Lになるため除外。デュアルカメラブレーキサポート等はメーカーオプション。重量と外寸は発売時のこの列で直接確認できないため登録しない。`,
})

export const phasePSuzukiSpaciaMk42s2015Specs = {
  'spacia:0': [
    grade('X', 5, 'FF', 32.0),
    grade('X', 5, '4WD', 29.0),
    grade('T', 8, 'FF', 26.8),
    grade('T', 8, '4WD', 25.6),
  ],
}
