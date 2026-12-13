import test from 'node:test'
import assert from 'node:assert/strict'
import { phase12ToyotaSpecs } from '../src/phase12-toyota-specs.js'
import { phase12ToyotaMoreSpecs } from '../src/phase12-toyota-more-specs.js'
import { phase12VitzSpecs } from '../src/phase12-vitz-specs.js'
import { phase12ToyotaFaceliftSpecs } from '../src/phase12-toyota-facelift-specs.js'
import { phase12ToyotaLegacySpecs } from '../src/phase12-toyota-legacy-specs.js'
import { phase12AlphardLaunchSpecs } from '../src/phase12-alphard-launch-specs.js'
import { availableComparisonSpecs, comparableFuelEconomy } from '../src/compare-selection.js'
import { fuelCostEligibility } from '../src/vehicle-running-cost.js'

const entries = Object.entries(phase12ToyotaSpecs).flatMap(([key, values]) => values.map(spec => ({ key, ...spec })))
const more = Object.entries(phase12ToyotaMoreSpecs).flatMap(([key, values]) => values.map(spec => ({ key, ...spec })))

test('each reviewed Toyota grade has its own model, release month and source page', () => {
  assert.equal(entries.length, 41)
  const urls = new Set()
  for (const spec of entries) {
    const [slug, index] = spec.key.split(':')
    const catalogName = slug.toUpperCase().replaceAll('-', '_')
    const match = /^https:\/\/toyota\.jp\/ucar\/catalog\/brand-TOYOTA\/car-([A-Z_]+)\/(\d{4})(\d{2})\/(\d+)\/$/.exec(spec.source)
    assert.ok(match, spec.source)
    assert.equal(match[1], catalogName)
    assert.ok(spec.grade.startsWith(`${match[2]}年${+match[3]}月 `), spec.grade)
    assert.ok(!urls.has(spec.source), `repeated official grade: ${spec.source}`)
    urls.add(spec.source)
    assert.ok(availableComparisonSpecs(slug, +index).some(row => row.id === spec.id))
    assert.ok(spec.fuelEconomy === undefined || ['JC08', 'WLTC'].includes(spec.fuelEconomy.cycle))
  }
})

test('new PHEV generations and five-seat utility cabins retain their distinct conditions', () => {
  assert.equal(more.length, 13)
  const byId = Object.fromEntries(more.map(spec => [spec.id, spec]))
  const four = byId['toyota-201702-prius-10108737']
  const five = byId['toyota-201905-prius-10121287']
  assert.deepEqual([four.code, four.seats, five.code, five.seats], ['DLA-ZVW52', 4, 'DLA-ZVW52', 5])
  assert.equal(four.fuelEconomy, undefined, 'PHV hybrid-mode mileage must not masquerade as petrol-only economy')
  const vellfirePhev = byId['toyota-202501-vellfire-phev-executive-lounge-10155726']
  assert.deepEqual([vellfirePhev.grade, vellfirePhev.code, vellfirePhev.seats, vellfirePhev.weight, vellfirePhev.drive], [
    '2025年1月 プラグインハイブリッド Executive Lounge E-Four・6人乗り', '6LA-AAHP45W', 6, 2470, 'E-Four',
  ])
  assert.deepEqual([vellfirePhev.length, vellfirePhev.width, vellfirePhev.height, vellfirePhev.wheelbase, vellfirePhev.turningRadius], [4995, 1850, 1945, 3000, 5.9])
  assert.equal(vellfirePhev.source, 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VELLFIRE_PHEV/202501/10155726/')
  assert.deepEqual(vellfirePhev.phevWltcFuelEconomy, { cycle: 'WLTC', kmPerL: 16.7 })
  assert.match(vellfirePhev.sourceCondition, /2025年1月PHEV.*6人乗り.*2023年ハイブリッド7人乗り/)
  assert.equal(vellfirePhev.fuelEconomy, undefined, 'PHEV data cannot enter HEV fuel-cost comparisons')
  const executiveHev = availableComparisonSpecs('vellfire', 2).find(row => row.id === 'toyota-202306-vellfire-executive-hev-4wd')
  assert.equal(executiveHev.seats, 7, 'the older HEV Executive Lounge is a distinct seven-seat grade')
  assert.equal(comparableFuelEconomy(vellfirePhev, executiveHev), null)
  assert.match(fuelCostEligibility([vellfirePhev, executiveHev]), /プラグイン車/)
  const rav4Phev = byId['toyota-202603-rav4-10162154']
  assert.equal(rav4Phev.fuelEconomy, undefined, 'PHEV WLTC must not enter generic HEV fuel arithmetic')
  assert.deepEqual(rav4Phev.phevWltcFuelEconomy, { cycle: 'WLTC', kmPerL: 21.5 })
  assert.deepEqual([rav4Phev.code, rav4Phev.drive, rav4Phev.source], [
    '6LA-AXAP64', '4WD', 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4/202603/10162154/',
  ])
  const hev = { powertrain: 'A25A-FXS ハイブリッド', fuelEconomy: { cycle: 'WLTC', kmPerL: 22.5 } }
  assert.equal(comparableFuelEconomy(rav4Phev, hev), null)
  assert.match(fuelCostEligibility([rav4Phev, hev]), /プラグイン車/)
  assert.deepEqual([byId['toyota-202605-noah-10163230'].seats, byId['toyota-202605-voxy-10163231'].seats], [5, 5])
  for (const spec of more) assert.ok(availableComparisonSpecs(...[spec.key.split(':')[0], +spec.key.split(':')[1]]).some(row => row.id === spec.id))
})

test('historical Vitz body and transmission variants cannot collapse into one grade', () => {
  const vitz = Object.values(phase12VitzSpecs).flat()
  assert.equal(vitz.length, 9)
  const byId = Object.fromEntries(vitz.map(spec => [spec.id, spec]))
  const manual = byId['toyota-200010-yaris-1008648']
  const cvt = byId['toyota-200502-yaris-10026149']
  assert.match(manual.grade, /5ドア・5MT/)
  assert.match(cvt.grade, /5ドア・CVT/)
  assert.equal(manual.code, 'TA-NCP13')
  assert.equal(cvt.code, 'DBA-NCP91')
  for (const spec of vitz) assert.ok(spec.source.includes('/car-VITZ/'))
})

test('2004 minivan facelift and side-lift seven-seater stay separate', () => {
  const grades = Object.values(phase12ToyotaFaceliftSpecs).flat()
  assert.equal(grades.length, 6)
  const byId = Object.fromEntries(grades.map(spec => [spec.id, spec]))
  assert.deepEqual([byId['toyota-200408-noah-10022792'].length, byId['toyota-200408-noah-10022789'].height], [4625, 1875])
  assert.deepEqual([byId['toyota-200408-noah-10022804'].seats, byId['toyota-200408-noah-10022804'].drive], [7, 'FF'])
  assert.equal(byId['toyota-200508-voxy-10029006'].code, 'DBA-AZR60G')
})

test('early Harrier air suspension and later Sienta seating are fixed to individual grades', () => {
  const grades = Object.values(phase12ToyotaLegacySpecs).flat()
  assert.equal(grades.length, 15)
  const byId = Object.fromEntries(grades.map(spec => [spec.id, spec]))
  assert.deepEqual([byId['toyota-200302-harrier-10003010'].code, byId['toyota-200302-harrier-10003010'].height], ['UA-MCU31W', 1670])
  assert.deepEqual([byId['toyota-200302-harrier-10003014'].code, byId['toyota-200302-harrier-10003014'].drive], ['UA-MCU36W', '4WD'])
  assert.deepEqual([byId['toyota-201404-sienta-10089316'].length, byId['toyota-201404-sienta-10089322'].height], [4120, 1680])
  assert.deepEqual([byId['toyota-201106-sienta-10069361'].fuelEconomy, byId['toyota-201106-sienta-10069383'].fuelEconomy], [{ cycle: 'JC08', kmPerL: 17.2 }, { cycle: 'JC08', kmPerL: 13.2 }])
})

test('Alphard launch standard and aero bodies retain their width and seat layouts', () => {
  const grades = phase12AlphardLaunchSpecs['alphard:0']
  assert.equal(grades.length, 9)
  const byId = Object.fromEntries(grades.map(spec => [spec.id, spec]))
  const standard = byId['toyota-200205-alphard-1011159']
  const aero = byId['toyota-200205-alphard-1011162']
  assert.deepEqual([standard.length, standard.width, standard.seats], [4800, 1805, 7])
  assert.deepEqual([aero.length, aero.width, aero.seats], [4845, 1830, 7])
  assert.deepEqual([byId['toyota-200205-alphard-1011160'].seats, byId['toyota-200205-alphard-1011190'].drive], [8, '4WD'])
  assert.match(byId['toyota-200205-alphard-1011210'].grade, /サイドリフトアップシート/)
})

test('early minivans and later hybrid seating use their correct body and drive', () => {
  const byId = Object.fromEntries(entries.map(spec => [spec.id, spec]))
  assert.deepEqual([byId['toyota-200111-noah-1010490'].code, byId['toyota-200111-noah-1010490'].height, byId['toyota-200111-noah-1010490'].drive], ['TA-AZR65G', 1875, '4WD'])
  assert.deepEqual([byId['toyota-200706-noah-10041837'].seats, byId['toyota-200706-noah-10041837'].code], [5, 'DBA-ZRR75G'])
  assert.deepEqual([byId['toyota-201809-sienta-10117744'].seats, byId['toyota-201809-sienta-10117744'].fuelEconomy], [5, { cycle: 'JC08', kmPerL: 28.8 }])
  assert.deepEqual([byId['toyota-201809-sienta-10117737'].code, byId['toyota-201809-sienta-10117737'].seats, byId['toyota-201809-sienta-10117737'].drive], ['DBA-NSP170G', 7, 'FF'])
  assert.deepEqual([byId['toyota-201501-vellfire-10095388'].drive, byId['toyota-201501-vellfire-10095388'].height], ['4WD', 1950])
})
