// Suzuki Digital Library's August 2005 1.3WELL has a different catalog roof
// height than 1.3E. The 1,705 mm figure excludes the roof antenna.
const source = 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/wagonrsolio/170.pdf'

const row = (drive, weight, machine, economy) => ({
  id: `suzuki-200508-solio-13well-${drive.toLowerCase()}`,
  grade: `2005年8月 1.3WELL・${drive === 'FF' ? '2WD' : '4WD'}・コラム4AT・5人乗り（ルーフアンテナ取り外し時）`,
  code: drive === 'FF' ? 'DBA-MA34S' : 'ABA-MA34S',
  length: 3545, width: 1620, height: 1705, wheelbase: 2360,
  turningRadius: 5.0, seats: 5, weight, drive,
  powertrain: 'M13A 1.328L レギュラーガソリン・コラム4AT',
  fuelEconomy: { cycle: '10・15', kmPerL: economy }, source,
  sourceColumn: `1.3WELL / ${drive === 'FF' ? '2WD' : '4WD'} / ${machine} / 2005年8月`,
  sourceCondition: 'スズキ公式歴代諸元。全高1,705mmはルーフアンテナ取り外し時。2005年10・15モード燃費を現行WLTCと直接比較しない。',
})

export const phaseQSuzukiSolio2005WellSpecs = {
  'solio:0': [
    row('FF', 970, 'FXXD-5', 18.0),
    row('4WD', 1010, 'FXXY-Y5', 16.4),
  ],
}
