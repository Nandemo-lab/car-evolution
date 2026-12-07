// Mazda 2025年12月の同一諸元表を列ごとに照合。Black Selection と
// Sports Appearance と Drive Edition も独立した装備列で照合する。
const pdf = 'https://www.mazda.co.jp/content/dam/mazda/official/mazda-co-jp/cars/passenger/cx-5/grade/pdf/cx-5_specification_202510.pdf'

const row = (trim, engine, drive, weight, economy, page) => {
  const diesel = engine === 'XD'
  return {
    id: `mazda-202512-cx5-${engine.toLowerCase()}-${trim.toLowerCase().replaceAll(' ', '-')}-${drive.toLowerCase()}`,
    grade: `2025年12月 ${engine} ${trim}・${drive}・6EC-AT・19インチ・5人乗り（標準ルーフ）`,
    code: diesel ? '3DA-KF2P' : '6BA-KFEP',
    length: 4575, width: 1845, height: 1690, wheelbase: 2700,
    turningRadius: 5.5, seats: 5, weight, drive,
    powertrain: diesel
      ? 'SH-VPTS 2.188L SKYACTIV-D 2.2 ディーゼルターボ・6EC-AT'
      : 'PE-VPS 1.997L SKYACTIV-G 2.0 ガソリン・6EC-AT',
    fuelEconomy: { cycle: 'WLTC', kmPerL: economy },
    source: `${pdf}#page=${page}`,
    sourceTableColumn: `${engine} ${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / ${diesel ? '3DA-KF2P' : '6BA-KFEP'} / 5 / 19インチ / ${weight}kg / WLTC ${economy.toFixed(1)}`,
    sourceCondition: '2025年12月現在のメーカー主要諸元。標準ルーフの車両重量。XD Drive Editionのサンルーフ装着時は+10kgで室内高も異なるため、別条件を標準値へ混ぜない。',
  }
}

export const phaseQMazdaCx52025BlackDriveSpecs = {
  'cx-5:0': [
    row('Black Selection', '20S', 'FF', 1550, 14.6, 2),
    row('Black Selection', '20S', '4WD', 1610, 14.0, 2),
    row('Black Selection', 'XD', 'FF', 1650, 17.4, 3),
    row('Black Selection', 'XD', '4WD', 1710, 16.6, 3),
    row('Sports Appearance', 'XD', 'FF', 1650, 17.4, 3),
    row('Sports Appearance', 'XD', '4WD', 1710, 16.6, 3),
    row('Drive Edition', 'XD', 'FF', 1650, 17.4, 3),
    row('Drive Edition', 'XD', '4WD', 1710, 16.6, 3),
  ],
}
