// 2020 August MK53S partial change. Values are from Suzuki's launch price /
// fuel table; its same-year service notice confirms the 5AA-MK53S model code.
const release = 'https://www.suzuki.co.jp/release/a/2020/0820/pdf/0820.pdf#page=1'
const codeSource = 'https://www.suzuki.co.jp/recall/car/2020/1217/'

const grade = (trim, drive, wltc, jc08) => ({
  id: `suzuki-202008-spacia-mk53s-hybrid-${trim.toLowerCase()}-${drive.toLowerCase()}`,
  grade: `2020年8月 スペーシア HYBRID ${trim}・${drive}・CVT・4人乗り（セーフティ サポート装着の標準仕様）`,
  code: '5AA-MK53S', seats: 4, drive,
  powertrain: '0.66L DOHC 吸排気VVTガソリン＋マイルドハイブリッド・CVT',
  fuelEconomy: { cycle: 'WLTC', kmPerL: wltc },
  source: release,
  sourceTableColumn: `HYBRID ${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / 5AA-MK53S / 4 / WLTC ${wltc} / JC08 ${jc08}`,
  sourceCode: codeSource,
  sourceCondition: `2020年8月改良時のHYBRID ${trim}、${drive === 'FF' ? '2WD' : '4WD'}、CVT標準車。併記するJC08値は${jc08}km/LでWLTC値とは試験条件が異なる。HYBRID Gのセーフティ サポート非装着車は安全装備が異なり、HYBRID Xの全車速追従ACCはアップグレードパッケージ選択時のみ。発売資料に個別車両の寸法・重量がないため登録しない。`,
})

export const phasePSuzukiSpaciaMk53s2020Specs = {
  'spacia:1': [
    grade('G', 'FF', 22.2, 30.0),
    grade('G', '4WD', 20.2, 26.4),
    grade('X', 'FF', 21.2, 28.2),
    grade('X', '4WD', 20.2, 26.4),
  ],
}
