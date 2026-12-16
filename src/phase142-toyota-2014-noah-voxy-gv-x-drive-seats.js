// Toyota U-Car catalog entries for the January 2014 Noah/Voxy launch.
// Each row fixes model, grade, drive and seating to its individual official
// catalog page. Values must not be carried to later model years.
const gas = ({ model, grade, seats, drive, catalogId }) => {
  const fourWheelDrive = drive === '4WD'
  const upperGrade = grade === 'G' || grade === 'V'
  return {
    id: `toyota-201401-${model}-${grade.toLowerCase()}-${fourWheelDrive ? '4wd' : 'ff'}-${seats}`,
    grade: `2014年1月 ${grade} ガソリン ${fourWheelDrive ? '4WD' : 'FF'}・${seats}人乗り（発売時仕様）`,
    code: fourWheelDrive ? 'DBA-ZRR85G' : 'DBA-ZRR80G',
    length: 4695,
    width: 1695,
    height: fourWheelDrive ? 1865 : 1825,
    wheelbase: 2850,
    turningRadius: 5.5,
    seats,
    weight: fourWheelDrive ? (upperGrade ? 1660 : 1650) : 1570,
    drive: fourWheelDrive ? '4WD' : 'FF',
    powertrain: '3ZR-FAE 1.986L レギュラーガソリン・Super CVT-i',
    fuelEconomy: { cycle: 'JC08', kmPerL: fourWheelDrive ? (upperGrade ? 14.8 : 15.0) : 16.0 },
    source: `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-${model.toUpperCase()}/201401/${catalogId}/`,
    sourceCondition: '2014年1月発売の指定グレード・駆動方式・定員。後年の改良、用品、実燃費、中古車価格は対象外。',
  }
}

export const phase142Toyota2014NoahVoxyGvXDriveSeats = {
  'noah:2': [
    gas({ model: 'noah', grade: 'G', seats: 7, drive: 'FF', catalogId: '10086692' }),
    gas({ model: 'noah', grade: 'G', seats: 7, drive: '4WD', catalogId: '10086701' }),
    gas({ model: 'noah', grade: 'G', seats: 8, drive: 'FF', catalogId: '10086702' }),
    gas({ model: 'noah', grade: 'G', seats: 8, drive: '4WD', catalogId: '10086703' }),
    gas({ model: 'noah', grade: 'X', seats: 7, drive: '4WD', catalogId: '10086709' }),
    gas({ model: 'noah', grade: 'X', seats: 8, drive: '4WD', catalogId: '10086711' }),
  ],
  'voxy:2': [
    gas({ model: 'voxy', grade: 'V', seats: 8, drive: 'FF', catalogId: '10086695' }),
    gas({ model: 'voxy', grade: 'V', seats: 8, drive: '4WD', catalogId: '10086696' }),
    gas({ model: 'voxy', grade: 'X', seats: 7, drive: '4WD', catalogId: '10086698' }),
    gas({ model: 'voxy', grade: 'X', seats: 8, drive: '4WD', catalogId: '10086700' }),
  ],
}
