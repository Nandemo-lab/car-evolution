// SUBARU official U-Car: June 1996 second-generation LEGACY Touring Wagon.
// The facelift changed length, power, and in GT-B the transmission-specific output.
const row = (catalogId, name, code, weight, gearbox, drive, engine, radius = 5.3) => ({
  id: `subaru-199606-legacy-wagon-${catalogId}`,
  grade: `1996年6月 Touring Wagon ${name}・${engine}・${gearbox}・${drive}・5人乗り`,
  code, length: 4680, width: 1695, height: 1490, wheelbase: 2630,
  turningRadius: radius, seats: 5, weight,
  drive: drive === 'FF' ? 'FF' : '4WD',
  powertrain: `${engine}・${gearbox}`,
  source: `https://ucar.subaru.jp/php/catalog/grade.php?cat_id=${catalogId}`,
  sourceCondition: 'SUBARU公式中古車の1996年6月発売型個別グレード。改良後の寸法・型式・重量・出力・駆動・変速機・最小回転半径を照合。10モード／10・15モードの複合表示は燃費値に転記しない。',
})

const sohc = 'EJ20 1.994L SOHC 135ps レギュラーガソリン'
const lean = 'EJ20 1.994L SOHC リーンバーン 125ps レギュラーガソリン'
const dohc = 'EJ20 1.994L DOHC 155ps レギュラーガソリン'
const ej18 = 'EJ18 1.820L SOHC 120ps レギュラーガソリン'
const turbo260 = 'EJ20 1.994L ツインターボ 260ps プレミアムガソリン'
const turbo280 = 'EJ20 1.994L ツインターボ 280ps プレミアムガソリン'
const ej25 = 'EJ25 2.457L DOHC 175ps プレミアムガソリン'

export const phase125SubaruLegacy1996WagonSpecs = {
  'legacy:1': [
    row('4501568', 'ブライトン エアサス', 'E-BGA', 1340, '4AT', 'フルタイム4WD', sohc),
    row('4501537', 'ブライトン', 'E-BG5', 1330, '4AT', 'フルタイム4WD', sohc),
    row('4501600', 'ブライトン', 'E-BG4', 1260, '4AT', 'FF', sohc),
    row('4501588', 'TXタイプS リーンバーン', 'E-BG5', 1290, '5MT', 'フルタイム4WD', lean),
    row('4501584', 'TXタイプS', 'E-BG4', 1220, '5MT', 'FF', sohc),
    row('4501587', 'TXタイプS', 'E-BG5', 1300, '5MT', 'フルタイム4WD', sohc),
    row('4501577', 'TSタイプR', 'E-BG5', 1330, '5MT', 'フルタイム4WD', dohc),
    row('4501578', 'TSタイプR', 'E-BG5', 1360, '4AT', 'フルタイム4WD', dohc),
    row('4501589', 'LX', 'E-BG3', 1320, '4AT', 'フルタイム4WD', ej18),
    row('4501590', 'LX', 'E-BG3', 1290, '5MT', 'フルタイム4WD', ej18),
    row('4501594', 'LX', 'E-BG2', 1240, '4AT', 'FF', ej18),
    row('4501550', 'GT-B', 'E-BG5', 1460, '4AT', 'フルタイム4WD', turbo260, 5.6),
    row('4501551', 'GT-B', 'E-BG5', 1430, '5MT', 'フルタイム4WD', turbo280, 5.6),
    row('4501552', 'GT', 'E-BG5', 1460, '4AT', 'フルタイム4WD', turbo260, 5.4),
    row('4501565', 'GT', 'E-BG5', 1430, '5MT', 'フルタイム4WD', turbo260, 5.4),
    row('4501538', '250T エアサス', 'E-BGC', 1410, '4AT', 'フルタイム4WD', ej25),
  ],
}
