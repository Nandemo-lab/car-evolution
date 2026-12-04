// SUBARU official U-Car: September 1997 second-generation LEGACY Sedan.
// The grade pages distinguish body type, transmission, weight and engine
// output. The old combined 10-mode/10・15-mode label is not copied as fuel data.
const row = (catalogId, name, code, weight, gearbox, drive, engine, radius = 5.3) => ({
  id: `subaru-199709-legacy-sedan-${catalogId}`,
  grade: `1997年9月 Sedan ${name}・${engine}・${gearbox}・${drive}・5人乗り`,
  code, length: 4605, width: 1695, height: 1405, wheelbase: 2630,
  turningRadius: radius, seats: 5, weight,
  drive: drive === 'FF' ? 'FF' : '4WD',
  powertrain: `${engine}・${gearbox}`,
  source: `https://ucar.subaru.jp/php/catalog/grade.php?cat_id=${catalogId}`,
  sourceCondition: 'SUBARU公式中古車の1997年9月発売型個別グレード。寸法・型式・重量・出力・駆動・変速機・最小回転半径を照合。10モード／10・15モードの複合表示は燃費値に転記しない。',
})

const sohc = 'EJ20 1.994L SOHC 135ps レギュラーガソリン'
const dohc = 'EJ20 1.994L DOHC 155ps レギュラーガソリン'
const ej18 = 'EJ18 1.820L SOHC 120ps レギュラーガソリン'
const turbo260 = 'EJ20 1.994L ツインターボ 260ps プレミアムガソリン'
const turbo280 = 'EJ20 1.994L ツインターボ 280ps プレミアムガソリン'
const ej25 = 'EJ25 2.457L DOHC 175ps プレミアムガソリン'

export const phase126SubaruLegacy1997SedanSpecs = {
  'legacy:1': [
    row('4501075', 'ブライトンゴールド', 'E-BD4', 1220, '4AT', 'FF', sohc),
    row('4501035', 'TXタイプS', 'E-BD5', 1260, '5MT', 'フルタイム4WD', sohc),
    row('4501032', 'TSタイプR', 'E-BD5', 1280, '5MT', 'フルタイム4WD', dohc),
    row('4501086', 'TSタイプR', 'E-BD5', 1310, '4AT', 'フルタイム4WD', dohc),
    row('4501070', 'RS', 'E-BD5', 1380, '5MT', 'フルタイム4WD', turbo280, 5.6),
    row('4501080', 'RS', 'E-BD5', 1410, '4AT', 'フルタイム4WD', turbo260, 5.6),
    row('4501073', 'LX', 'E-BD3', 1270, '4AT', 'フルタイム4WD', ej18),
    row('4501074', 'LX', 'E-BD3', 1240, '5MT', 'フルタイム4WD', ej18),
    row('4501076', 'LX', 'E-BD2', 1200, '4AT', 'FF', ej18),
    row('4501072', '250T', 'E-BD9', 1350, '4AT', 'フルタイム4WD', ej25),
  ],
}
