// Nissan's November 2021 XV Aero special edition has a separate page-2
// three-column matrix. These are the unoptioned values; the e-POWER
// 16-inch option changes turning radius and WLTC, and is not mixed here.
const source = 'https://history.nissan.co.jp/ARCHIVES/PDF/SERENA/C27/20211124/serena_xv_aero_specsheet.pdf#page=2'
const row = ({ id, grade, code, drive, height, weight, seats, radius, economy, powertrain, tyre }) => ({
  id: `nissan-202111-serena-c27-xv-aero-${id}`,
  grade: `2021年11月 ${grade}・${drive === 'FF' ? '2WD' : '4WD'}・${seats}人乗り（XV エアロ特別仕様、標準タイヤ）`,
  code, length: 4745, width: 1740, height, wheelbase: 2860,
  turningRadius: radius, seats, weight, drive, powertrain,
  fuelEconomy: { cycle: 'WLTC', kmPerL: economy }, source,
  sourceTableColumn: `${grade} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / ${seats} / 2021-11 page-2 ${tyre}`,
  sourceCondition: `2021年11月24日XV エアロ専用諸元表。${tyre}標準、メーカーオプション非装着。e-POWERの16インチ選択時は5.7m/17.2km/Lに変わるため別扱い。`,
})

export const phase72NissanSerenaC27XvAeroSpecs = {
  'serena:4': [
    row({ id: 'epower-ff', grade: 'e-POWER XV エアロ', code: '6AA-HFC27', drive: 'FF', height: 1865, weight: 1770, seats: 7, radius: 5.5, economy: 18.0, tyre: '195/65R15', powertrain: 'HR12DE 1.198L 発電用レギュラーガソリン＋EM57駆動モーター・e-POWER' }),
    row({ id: 'gas-ff', grade: 'XV エアロ S-HYBRID', code: '5AA-GFC27', drive: 'FF', height: 1865, weight: 1710, seats: 8, radius: 5.7, economy: 13.2, tyre: '195/60R16', powertrain: 'MR20DD 1.997L レギュラーガソリン＋SM24モーター・S-HYBRID CVT' }),
    row({ id: 'gas-4wd', grade: 'XV エアロ S-HYBRID', code: '5AA-GFNC27', drive: '4WD', height: 1875, weight: 1790, seats: 8, radius: 5.5, economy: 11.8, tyre: '195/65R15', powertrain: 'MR20DD 1.997L レギュラーガソリン＋SM24モーター・S-HYBRID CVT' }),
  ],
}
