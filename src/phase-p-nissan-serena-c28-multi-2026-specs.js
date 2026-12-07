// Nissan's March 2026 special-purpose specification sheet lists each
// Multi-bed (12) and Multi-box (9) column separately. Values are Nissan's
// in-house measurements; these vehicles receive carry-in registration.
const source = 'https://www3.nissan.co.jp/content/dam/Nissan/jp/vehicles/serena/2603/pdf/serena_2603_multibed_specsheet.pdf#page=2'
const releaseSource = 'https://www.autech.co.jp/release/20251218_01.html'

const trims = [
  { name: 'AUTECH', length: 4825, width: 1725, code: ['FC28', 'FNC28', 'GFC28', 'SFNC28'] },
  { name: 'XVパッケージ', length: 4690, width: 1695, code: ['C28', 'NC28', 'GFC28', 'SNC28'] },
  { name: 'ハイウェイスターV', length: 4765, width: 1715, code: ['FC28', 'FNC28', 'GFC28', 'SFNC28'] },
]

const groups = [
  { name: 'ガソリン2WD', drive: 'FF', height: 1870, seats: 5,
    weights: { bed: [1660, 1650, 1660], box: [1720, 1710, 1720] },
    powertrain: 'MR20DD 1.997L ガソリン・エクストロニックCVT' },
  { name: 'ガソリン4WD', drive: '4WD', height: 1895, seats: 5,
    weights: { bed: [1760, 1760, 1760], box: [1820, 1820, 1820] },
    powertrain: 'MR20DD 1.997L ガソリン・エクストロニックCVT' },
  { name: 'e-POWER 2WD', drive: 'FF', height: 1870, seats: 4,
    weights: { bed: [1770, 1780, 1780], box: [1830, 1840, 1840] },
    powertrain: 'HR14DDe 1.433L 発電用ガソリン＋駆動モーター・e-POWER' },
  { name: 'e-4ORCE 4WD', drive: '4WD', height: 1885, seats: 4,
    weights: { bed: [1900, 1890, 1900] },
    powertrain: 'HR14DDe 1.433L 発電用ガソリン＋前後駆動モーター・e-POWER e-4ORCE' },
]

const variants = []
for (const [groupIndex, group] of groups.entries()) {
  for (const [trimIndex, trim] of trims.entries()) {
    for (const kind of groupIndex === 3 ? ['bed'] : ['bed', 'box']) {
      const code = `${groupIndex < 2 ? '5BA' : '6AA'}-${trim.code[groupIndex]}`
      const kindName = kind === 'bed' ? 'マルチベッド' : 'マルチボックス'
      const weight = group.weights[kind][trimIndex]
      variants.push({
        id: `nissan-phase-p-202603-serena-c28-${kind}-${groupIndex}-${trimIndex}`,
        grade: `2026年3月 ${kindName} ${trim.name} ${group.name}・${group.seats}人乗り（3月版）`,
        code, length: trim.length, width: trim.width, height: group.height,
        wheelbase: 2870, turningRadius: 5.7, seats: group.seats, weight,
        drive: group.drive, powertrain: group.powertrain,
        source, releaseSource,
        sourceTableColumn: `${kindName} ${trim.name} ${group.name} / ${group.drive === 'FF' ? '2WD' : '4WD'} / ${code} / ${group.seats} / ${weight}kg`,
        sourceCondition: '2026年3月版の専用主要諸元表に記載された社内測定値。持込み登録のため実車の登録値を確認。ベッドとボックスは別の架装仕様。',
      })
    }
  }
}

export const phasePNissanSerenaC28Multi2026Specs = { 'serena:5': variants }
