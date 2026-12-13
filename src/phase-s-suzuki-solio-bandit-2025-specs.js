// January 2025 Bandit MV's two drive configurations were omitted from the
// existing six standard Solio facelift rows. Source only launch-grade facts.
const release = 'https://www.suzuki.co.jp/release/a/2025/0116/pdf/0116.pdf#page=2'
const datedType = 'https://www.suzuki.co.jp/dealer/sj-admin/sharefiles/2025.01.16%E3%82%BD%E3%83%AA%E3%82%AA%E3%83%90%E3%83%B3%E3%83%87%E3%82%A3%E3%83%83%E3%83%88_67888bf905d94.pdf#page=1'
const seatSource = 'https://www.suzuki.co.jp/car/solio/asset/pdf/detail/detail.pdf#page=1'

const grade = (drive, wltc, jc08, machine, monitorStandard) => ({
  id: `suzuki-202501-solio-bandit-hybrid-mv-${drive.toLowerCase()}`,
  grade: `2025年1月 ソリオ バンディット HYBRID MV・${drive}・CVT・5人乗り（${monitorStandard ? '全方位モニター付ナビ標準' : '全方位モニター付ナビ非装着の標準車'}）`,
  code: '5AA-MAD7S', seats: 5, drive,
  powertrain: 'Z12E 1.2Lガソリン＋マイルドハイブリッド・CVT',
  fuelEconomy: { cycle: 'WLTC', kmPerL: wltc }, source: release,
  sourceTableColumn: `HYBRID MV / ${drive === 'FF' ? '2WD' : '4WD'} / 5AA-MAD7S / 5 / ${machine} / WLTC ${wltc} / JC08 ${jc08}`,
  sourceCode: datedType, seatSource,
  sourceCondition: `2025年1月改良のソリオ バンディット HYBRID MV、${drive === 'FF' ? '2WD' : '4WD'}・CVT。機種記号${machine}は同日付スズキ販売会社価格表で照合。4WDは全方位モニター付メモリーナビゲーション・スズキコネクト対応通信機が標準、2WD標準車は非装着。併記JC08 ${jc08}km/LはWLTCと試験条件が異なる。メーカーの同時点個別諸元で固定できない寸法・重量・旋回半径は登録しない。`,
})

export const phaseSSuzukiSolioBandit2025Specs = {
  'solio:3': [
    grade('FF', 22.0, 25.6, 'FSVB-3', false),
    grade('4WD', 20.7, 24.9, 'FSVP-ZN3', true),
  ],
}
