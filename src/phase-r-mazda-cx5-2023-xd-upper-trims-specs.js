// The May 2023 manufacturer matrix separates Sports Appearance (AT only)
// from Exclusive Mode (AT and MT). Bracketed weights are optional sunroof
// configurations; only the standard 19-inch configuration is recorded here.
const source = 'https://www.mazda.co.jp/globalassets/assets/cars/cx-5/common/pdf/cx-5_specification_202210.pdf#page=2'
const equipmentSource = 'https://www.mazda.co.jp/globalassets/assets/cars/cx-5/common/pdf/cx-5_specification_202210.pdf#page=4'
const releaseSource = 'https://newsroom.mazda.com/ja/publicity/release/2022/202210/221014a.html'

const row = ({ trim, drive, transmission, weight, economy }) => ({
  id: `mazda-phase-r-202305-cx5-xd-${trim === 'Sports Appearance' ? 'sports' : 'exclusive'}-${drive.toLowerCase()}-${transmission === '6MT' ? 'mt' : 'at'}`,
  grade: `2023年5月 CX-5 XD ${trim}・${drive === 'FF' ? '2WD' : '4WD'}・${transmission}・19インチ・5人乗り（標準仕様）`,
  code: '3DA-KF2P', length: 4575, width: 1845, height: 1690,
  wheelbase: 2700, turningRadius: 5.5, seats: 5, weight, drive,
  powertrain: `SH-VPTS 2.188L SKYACTIV-D 2.2 ディーゼルターボ（軽油）・${transmission}`,
  fuelEconomy: { cycle: 'WLTC', kmPerL: economy }, tireSize: '225/55R19',
  source, equipmentSource, releaseSource,
  sourceTableColumn: `XD ${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / 3DA-KF2P / 5 / ${transmission} / 19インチ / ${weight}kg / WLTC ${economy.toFixed(1)}`,
  sourceCondition: `マツダ主要諸元（2023年5月現在）XD ${trim}列の標準装備車。角括弧内のサンルーフ装着時重量を含まない。軽油、ATとMT、2WDと4WDを個別に比較し、19インチタイヤ装着車の値とする。`,
})

export const phaseRMazdaCx52023XdUpperTrimsSpecs = {
  'cx-5:0': [
    row({ trim: 'Sports Appearance', drive: 'FF', transmission: '6EC-AT', weight: 1650, economy: 17.4 }),
    row({ trim: 'Sports Appearance', drive: '4WD', transmission: '6EC-AT', weight: 1710, economy: 16.6 }),
    row({ trim: 'Exclusive Mode', drive: 'FF', transmission: '6EC-AT', weight: 1650, economy: 17.4 }),
    row({ trim: 'Exclusive Mode', drive: '4WD', transmission: '6EC-AT', weight: 1710, economy: 16.6 }),
    row({ trim: 'Exclusive Mode', drive: 'FF', transmission: '6MT', weight: 1640, economy: 19.5 }),
    row({ trim: 'Exclusive Mode', drive: '4WD', transmission: '6MT', weight: 1700, economy: 18.7 }),
  ],
}

// Field Journey is 4WD only and wears the standard 17-inch all-season tire.
// Black Tone Edition uses 19-inch tires. The manufacturer separates their
// grade equipment columns even when a drivetrain shares the same WLTC value.
const practicalTrim = ({ trim, engine, drive, weight, economy, tire }) => ({
  id: `mazda-phase-r-202305-cx5-${engine === 'XD' ? 'xd' : '20s'}-${trim === 'Field Journey' ? 'field' : 'black'}-${drive.toLowerCase()}`,
  grade: `2023年5月 CX-5 ${engine} ${trim}・${drive === 'FF' ? '2WD' : '4WD'}・6EC-AT・${tire}インチ・5人乗り（標準仕様）`,
  code: engine === 'XD' ? '3DA-KF2P' : '6BA-KFEP',
  length: 4575, width: 1845, height: 1690, wheelbase: 2700,
  turningRadius: 5.5, seats: 5, weight, drive,
  powertrain: engine === 'XD'
    ? 'SH-VPTS 2.188L SKYACTIV-D 2.2 ディーゼルターボ（軽油）・6EC-AT'
    : 'PE-VPS 1.997L SKYACTIV-G 2.0 レギュラーガソリン・6EC-AT',
  fuelEconomy: { cycle: 'WLTC', kmPerL: economy },
  tireSize: tire === 17 ? '225/65R17' : '225/55R19',
  source: source.replace('#page=2', `#page=${engine === 'XD' ? '2' : '1'}`),
  equipmentSource, releaseSource,
  sourceTableColumn: `${engine} ${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / ${engine === 'XD' ? '3DA-KF2P' : '6BA-KFEP'} / 5 / 6EC-AT / ${tire}インチ / ${weight}kg / WLTC ${economy.toFixed(1)}`,
  sourceCondition: `マツダ2023年5月現在の諸元と装備表。${trim === 'Field Journey' ? 'Field Journeyは4WD・標準17インチのオールシーズンタイヤ' : 'Black Tone Editionは標準19インチタイヤ'}の列。オプション装着時重量は含めない。燃料と駆動方式は現車の型式で照合する。`,
})

export const phaseRMazdaCx52023PracticalTrimsSpecs = {
  'cx-5:0': [
    practicalTrim({ trim: 'Black Tone Edition', engine: '20S', drive: 'FF', weight: 1550, economy: 14.6, tire: 19 }),
    practicalTrim({ trim: 'Black Tone Edition', engine: '20S', drive: '4WD', weight: 1610, economy: 14.0, tire: 19 }),
    practicalTrim({ trim: 'Field Journey', engine: '20S', drive: '4WD', weight: 1600, economy: 14.0, tire: 17 }),
    practicalTrim({ trim: 'Black Tone Edition', engine: 'XD', drive: 'FF', weight: 1650, economy: 17.4, tire: 19 }),
    practicalTrim({ trim: 'Black Tone Edition', engine: 'XD', drive: '4WD', weight: 1710, economy: 16.6, tire: 19 }),
    practicalTrim({ trim: 'Field Journey', engine: 'XD', drive: '4WD', weight: 1690, economy: 16.6, tire: 17 }),
  ],
}
