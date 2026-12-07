// Mazda's November 2021 matrix has shared *mechanical* columns for several
// distinct equipment grades. Keep the grade identity, transmission and tire
// condition explicit; optional sunroof/i-ELOOP weights are not substituted.
const source = 'https://www.mazda.co.jp/globalassets/assets/cars/cx-5/common/pdf/cx-5_specification_202110.pdf'
const releaseSource = 'https://newsroom.mazda.com/ja/publicity/release/2021/202111/211108a.html'

const row = ({ engine, trim, drive, transmission = '6EC-AT', weight, economy, tire = 19, note }) => ({
  id: `mazda-phase-r-202112-cx5-${engine.toLowerCase()}-${trim.toLowerCase().replace(/[^a-z]+/g, '-')}-${drive.toLowerCase()}-${transmission === '6MT' ? 'mt' : 'at'}`,
  grade: `2021年12月 CX-5 ${engine} ${trim}・${drive === 'FF' ? '2WD' : '4WD'}・${transmission}・${tire}インチ・5人乗り（標準仕様）`,
  code: engine === '20S' ? '6BA-KFEP' : engine === '25S' ? '6BA-KF5P' : '3DA-KF2P',
  length: 4575, width: 1845, height: 1690, wheelbase: 2700,
  turningRadius: 5.5, seats: 5, weight, drive,
  powertrain: engine === '20S'
    ? 'PE-VPS 1.997L SKYACTIV-G 2.0 レギュラーガソリン・6EC-AT'
    : engine === '25S'
      ? 'PY-RPS 2.488L SKYACTIV-G 2.5 レギュラーガソリン・6EC-AT'
      : `SH-VPTS 2.188L SKYACTIV-D 2.2 ディーゼルターボ（軽油）・${transmission}`,
  fuelEconomy: { cycle: 'WLTC', kmPerL: economy },
  tireSize: tire === 17 ? '225/65R17' : '225/55R19',
  source: `${source}#page=${engine === 'XD' ? 2 : 1}`,
  equipmentSource: `${source}#page=${engine === 'XD' ? 5 : 4}`,
  releaseSource,
  sourceTableColumn: `${engine} ${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / ${engine === '20S' ? '6BA-KFEP' : engine === '25S' ? '6BA-KF5P' : '3DA-KF2P'} / 5 / ${transmission} / ${tire}インチ / ${weight}kg / WLTC ${economy.toFixed(1)}`,
  sourceCondition: `2021年11月現在のマツダ主要諸元表とグレード別装備。${note}サンルーフ・i-ELOOP等の追加装着車の重量を転記しない。2021年12月発売の改良型に限定。`,
})

const gas = [
  // Proactive 17-inch matches the existing Smart Edition's measured row.
  // Black Tone's standard 19-inch columns differ by 10 kg.
  ['20S', 'Black Tone Edition', 'FF', 1550, 14.6, 19],
  ['20S', 'Black Tone Edition', '4WD', 1610, 14.0, 19],
  // 25S Sports/Exclusive share the existing L Package's measured row.
].map(([engine, trim, drive, weight, economy, tire]) => row({ engine, trim, drive, weight, economy, tire,
  note: trim === 'Black Tone Edition' ? 'Black Tone EditionはProactiveのオプション19インチ相当の機械諸元で装備列が異なる。' :
    trim === 'Sports Appearance' || trim === 'Exclusive Mode' ? `${trim}はL Packageと諸元を共有するが装備列が異なる。` : '' }))

const diesel = [
  // Proactive AT 17-inch matches the existing Smart Edition. MT differs.
  ['Proactive', 'FF', '6MT', 1620, 19.5, 17],
  ['Proactive', '4WD', '6MT', 1680, 18.7, 17],
  // Black Tone represents the 19-inch AT column shared by Sports/L Package/
  // Exclusive. L Package represents the distinct 19-inch MT column.
  ['Black Tone Edition', 'FF', '6EC-AT', 1650, 17.4, 19],
  ['Black Tone Edition', '4WD', '6EC-AT', 1710, 16.6, 19],
  ['L Package', 'FF', '6MT', 1640, 19.5, 19],
  ['L Package', '4WD', '6MT', 1700, 18.7, 19],
].map(([trim, drive, transmission, weight, economy, tire]) => row({ engine: 'XD', trim, drive, transmission, weight, economy, tire,
  note: `${trim}の${transmission}・${tire}インチ列。ATとMTの重量・燃費を混同しない。` }))

export const phaseRMazdaCx52021GradeMatrixSpecs = { 'cx-5:0': [...gas, ...diesel] }
