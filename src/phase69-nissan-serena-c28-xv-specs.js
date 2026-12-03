// The March 2026 Nissan matrix separates X XV package from X in all four
// powertrain/drivetrain columns; retain the published post-facelift conditions.
const source = 'https://www3.nissan.co.jp/content/dam/Nissan/jp/vehicles/serena/2603/pdf/serena_2603_specsheet.pdf#page=3'
const row = ({ id, trim, code, drive, seats, length, width, height, weight, economy, powertrain, column }) => ({
  id: `nissan-202602-serena-c28-xv-${id}`,
  grade: `2026年2月 ${trim}・${drive === 'FF' ? '2WD' : '4WD'}・${seats}人乗り（マイナーチェンジ後、標準仕様）`,
  code, length, width, height, wheelbase: 2870, turningRadius: 5.7, seats, weight, drive,
  powertrain, fuelEconomy: { cycle: 'WLTC', kmPerL: economy }, source,
  sourceTableColumn: `${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / ${seats} / 2026年3月版 ${column}`,
  sourceCondition: '2026年2月改良後の日産2026年3月版表。メーカーオプション非装着、WLTC総合。205/65R16 95H。',
})

export const phase69NissanSerenaC28XvSpecs = {
  'serena:5': [
    row({ id: 'gas-x-ff', trim: 'X ガソリン', code: '5BA-C28', drive: 'FF', seats: 8, length: 4690, width: 1695, height: 1870, weight: 1670, economy: 13.0, powertrain: 'MR20DD 1.997L レギュラーガソリン・エクストロニックCVT', column: '2WD 1列目' }),
    row({ id: 'gas-ff', trim: 'X XVパッケージ ガソリン', code: '5BA-C28', drive: 'FF', seats: 8, length: 4690, width: 1695, height: 1870, weight: 1680, economy: 13.0, powertrain: 'MR20DD 1.997L レギュラーガソリン・エクストロニックCVT', column: '2WD 2列目' }),
    row({ id: 'gas-4wd', trim: 'X XVパッケージ ガソリン', code: '5BA-NC28', drive: '4WD', seats: 8, length: 4690, width: 1695, height: 1895, weight: 1790, economy: 11.6, powertrain: 'MR20DD 1.997L レギュラーガソリン・エクストロニックCVT', column: '4WD 2列目' }),
    row({ id: 'epower-ff', trim: 'e-POWER X XVパッケージ', code: '6AA-GC28', drive: 'FF', seats: 8, length: 4690, width: 1695, height: 1870, weight: 1810, economy: 19.0, powertrain: 'HR14DDe 1.433L 発電用レギュラーガソリン＋EM57モーター・e-POWER', column: '2WD 5列目' }),
    row({ id: 'e4orce-x-4wd', trim: 'e-4ORCE X', code: '6AA-SNC28', drive: '4WD', seats: 7, length: 4690, width: 1695, height: 1885, weight: 1900, economy: 16.8, powertrain: 'HR14DDe 1.433L 発電用レギュラーガソリン＋EM57前輪／MM48後輪モーター・e-4ORCE', column: '4WD e-4ORCE 4列目' }),
    row({ id: 'e4orce-4wd', trim: 'e-4ORCE X XVパッケージ', code: '6AA-SNC28', drive: '4WD', seats: 7, length: 4690, width: 1695, height: 1885, weight: 1920, economy: 16.0, powertrain: 'HR14DDe 1.433L 発電用レギュラーガソリン＋EM57前輪／MM48後輪モーター・e-4ORCE', column: '4WD e-4ORCE 5列目' }),
  ],
}
