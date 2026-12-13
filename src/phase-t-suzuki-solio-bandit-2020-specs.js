// The fourth-generation Bandit MV was launched alongside the standard Solio
// in November 2020, with sales beginning in December. Keep its two physical
// drive grades separate from both the standard Solio and the 2025 facelift.
const launch = 'https://www.suzuki.co.jp/release/a/2020/1125/'
const specifications = 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/wagonrsolio/208.pdf#page=1'
const archive = 'https://www.suzuki.co.jp/suzuki_digital_library/1_auto/wagonrsolio.html'

const grade = (drive, machine, weight, wltc, jc08) => ({
  id: `suzuki-202012-solio-bandit-hybrid-mv-${drive.toLowerCase()}`,
  grade: `2020年12月 ソリオ バンディット HYBRID MV・${drive}・CVT・5人乗り`,
  code: '5AA-MA37S', length: 3790, width: 1645, height: 1745,
  wheelbase: 2480, seats: 5, weight, drive,
  powertrain: 'K12C 1.242Lガソリン＋マイルドハイブリッド・CVT',
  slidingDoors: true, doorSource: launch,
  fuelEconomy: { cycle: 'WLTC', kmPerL: wltc },
  source: specifications, releaseSource: launch, archiveSource: archive,
  sourceTableColumn: `HYBRID MV / ${drive === 'FF' ? '2WD' : '4WD'} / 5AA-MA37S / 5 / ${machine} / ${weight}kg / WLTC ${wltc} / JC08 ${jc08}`,
  sourceCondition: `2020年12月発売時のバンディットHYBRID MV、${drive === 'FF' ? '2WD' : '4WD'}・CVT。スズキの当時の主要諸元表で型式・車体寸法・重量・定員を、発売資料で駆動別燃費を照合。併記JC08 ${jc08}km/LとWLTCは異なる試験条件。機種記号${machine}。装備変更後の値や2025年型Z12Eとは混同しない。`,
})

export const phaseTSuzukiSolioBandit2020Specs = {
  'solio:3': [
    grade('FF', 'FSVB-J', 1000, 19.6, 22.4),
    grade('4WD', 'FSVP-J', 1040, 18.4, 21.8),
  ],
}
