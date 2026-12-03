import test from 'node:test'
import assert from 'node:assert/strict'
import voxy from '../src/cars/voxy.js'
import sienta from '../src/cars/sienta.js'
import noah from '../src/cars/noah.js'
import crv from '../src/cars/cr-v.js'
import superOne from '../src/cars/super-one.js'
import cx5 from '../src/cars/cx-5.js'
import legacy from '../src/cars/legacy.js'
import { verifiedVehicleRows, filterVerifiedVehicles, filterInputConflict, checkedVehicleQuestions, validGenerationPrefill, powertrainCategory, candidateComparisonFacts } from '../src/verified-vehicle-filter.js'

const rows = verifiedVehicleRows([{ ...voxy, slug: 'voxy' }, { ...sienta, slug: 'sienta' }])

test('filters exact grade records without filling unknown specs from the model', () => {
  assert.ok(rows.length > 2)
  assert.equal(new Set(rows.map(row => row.key)).size, rows.length)
  const short = filterVerifiedVehicles(rows, { seats: '7', lengthMax: '4300', yearMin: '2020' })
  assert.ok(short.some(row => row.car.slug === 'sienta' && row.spec.code === '5BA-MXPC10G'))
  assert.ok(short.every(row => row.spec.seats === 7 && row.spec.length <= 4300 && row.year >= 2020))
  assert.ok(filterVerifiedVehicles(rows, { drive: 'E-Four' }).every(row => row.spec.drive === 'E-Four'))
})

test('tight turning and measurement-cycle filters keep missing catalog facts unknown', () => {
  const narrow = filterVerifiedVehicles(rows, { turningRadiusMax: '5.0', fuelCycle: 'WLTC' })
  assert.ok(narrow.length > 0)
  assert.ok(narrow.every(({ spec }) => spec.turningRadius <= 5 && spec.fuelEconomy?.cycle === 'WLTC'))
  const missing = { ...rows[0], spec: { ...rows[0].spec, turningRadius: undefined, fuelEconomy: undefined } }
  assert.deepEqual(filterVerifiedVehicles([missing], { turningRadiusMax: '5.5' }), [])
  assert.deepEqual(filterVerifiedVehicles([missing], { fuelCycle: 'WLTC' }), [])
})

test('older 10・15 catalog grades remain searchable only under their stated cycle', () => {
  const older = verifiedVehicleRows([{ ...crv, slug: 'cr-v' }])
  const matched = filterVerifiedVehicles(older, { fuelCycle: '10・15' })
  assert.ok(matched.length > 0)
  assert.ok(matched.every(row => row.spec.fuelEconomy?.cycle === '10・15'))
  assert.deepEqual(filterVerifiedVehicles(matched, { fuelCycle: 'WLTC' }), [])
})

test('the year controls accept the earliest source-verified Legacy grades', () => {
  const legacyRows = verifiedVehicleRows([{ ...legacy, slug: 'legacy' }])
  assert.equal(filterInputConflict({ yearMin: '1989', yearMax: '1989' }), null)
  const matched = filterVerifiedVehicles(legacyRows, { yearMin: '1989', yearMax: '1989' })
  const ids = new Set(matched.map(row => row.spec.id))
  assert.ok(ids.has('subaru-198902-legacy-tz-awd-at'))
  assert.ok(ids.has('subaru-198910-legacy-gt-awd-4at'))
  assert.ok(ids.has('subaru-198902-legacy-wagon-4501599'))
  assert.ok(matched.every(row => row.year === 1989))
  assert.deepEqual(filterVerifiedVehicles(legacyRows, { yearMin: '1988', yearMax: '1988' }), [])
})

test('contradictory year bounds are explained instead of suggesting missing catalog data', () => {
  assert.match(filterInputConflict({ yearMin: '2026', yearMax: '2019' }), /下限が上限より後/)
  assert.equal(filterInputConflict({ yearMin: '2019', yearMax: '2026' }), null)
  assert.equal(filterInputConflict({ yearMin: '2026' }), null)
  assert.match(filterInputConflict({ yearMin: '1800' }), /発売年以降は1989〜2035/)
  assert.match(filterInputConflict({ yearMax: '2020.5' }), /整数/)
  assert.match(filterInputConflict({ widthMax: '900' }), /全幅の上限/)
  assert.match(filterInputConflict({ turningRadiusMax: '5.55' }), /0.1刻み/)
  assert.equal(filterInputConflict({ turningRadiusMax: '5.5', lengthMax: '4700' }), null)
})

test('three verified candidates expose only same-cycle fuel values as directly aligned', () => {
  const base = rows.find(row => row.spec.fuelEconomy?.cycle === 'WLTC')
  const same = { ...base, key: `${base.key}-second`, spec: { ...base.spec, id: 'second' } }
  const third = { ...base, key: `${base.key}-third`, spec: { ...base.spec, id: 'third', fuelEconomy: { cycle: 'JC08', kmPerL: 25 } } }
  assert.equal(candidateComparisonFacts([base.key, same.key], [base, same]).commonFuelCycle, 'WLTC')
  assert.equal(candidateComparisonFacts([base.key, same.key, third.key], [base, same, third]).commonFuelCycle, null)
  assert.equal(candidateComparisonFacts([base.key, 'missing'], [base]).commonFuelCycle, null)
})

test('Japanese car names resolve the same verified grades as the home search', () => {
  const noahRows = verifiedVehicleRows([{ ...noah, slug: 'noah' }])
  const filters = { vehicleQuery: 'ノア', seats: '7', yearMin: '2022' }
  const result = filterVerifiedVehicles(noahRows, filters)
  for (const grade of ['2022-10141632', '2022-10141633', '2022-10141635']) {
    assert.ok(result.some(row => row.key === `noah:3:${grade}`), grade)
  }
  assert.ok(filterVerifiedVehicles(rows, { vehicleQuery: 'ヴォクシー' }).some(row => row.car.slug === 'voxy'))
  assert.ok(filterVerifiedVehicles(noahRows, { vehicleQuery: '不明な車名' }).length === 0)
})

test('a single-letter grade is an exact token, combined with model and year bounds', () => {
  const matches = filterVerifiedVehicles(rows, { vehicleQuery: 'シエンタ Z', yearMin: '2022', yearMax: '2024' })
  assert.ok(matches.length > 0)
  assert.ok(matches.every(row => row.car.slug === 'sienta' && row.year >= 2022 && row.year <= 2024))
  assert.ok(matches.every(row => /(?:^|[\s・･,、（）()／/])Z(?:$|[\s・･,、（）()／/])/.test(row.spec.grade)))
  assert.deepEqual(filterVerifiedVehicles(rows, { vehicleQuery: 'シエンタ Q' }), [])
  assert.deepEqual(filterVerifiedVehicles(rows, { vehicleQuery: 'シエンタ ン' }), [])
})

test('a vehicle-page generation route narrows verified grades to that model and generation', () => {
  const noahRows = verifiedVehicleRows([{ ...noah, slug: 'noah' }])
  const matched = filterVerifiedVehicles(noahRows, { vehicleQuery: 'NOAH 80系' })
  assert.ok(matched.length > 0)
  assert.ok(matched.every(row => row.car.slug === 'noah' && row.index === 2))
})

test('door filter requires explicit positive evidence tied to the selected grade', () => {
  const result = filterVerifiedVehicles(rows, { slidingDoors: true })
  assert.ok(result.length > 0)
  assert.ok(result.every(row => row.spec.slidingDoors === true && row.spec.doorSource))
  assert.ok(result.length < rows.length)
})

test('powertrain filter separates pure gasoline, series hybrid, plug-in and battery EV', () => {
  assert.equal(powertrainCategory('1.2L ガソリン'), 'ガソリン')
  assert.equal(powertrainCategory('発電用ガソリンエンジン＋e-POWER'), 'ハイブリッド')
  assert.equal(powertrainCategory('1.2L シリーズ式ハイブリッド'), 'ハイブリッド')
  assert.equal(powertrainCategory('2.0L SPORT HYBRID i-MMD'), 'ハイブリッド')
  assert.equal(powertrainCategory('1.6L 直噴ターボ'), null)
  assert.equal(powertrainCategory('2.0L プラグインハイブリッド'), 'プラグインハイブリッド')
  assert.equal(powertrainCategory('MCF7 電気モーター（BEV）'), '電気自動車')
  assert.equal(powertrainCategory('1.8L 直噴ターボ'), null)
  const electric = verifiedVehicleRows([{ ...superOne, slug: 'super-one' }])
  assert.equal(filterVerifiedVehicles(electric, { powertrain: '電気自動車' }).length, 1)
  assert.equal(filterVerifiedVehicles(electric, { powertrain: 'ガソリン' }).length, 0)
  const hybrid = rows.find(row => row.spec.powertrain?.includes('ハイブリッド'))
  assert.ok(hybrid)
  assert.deepEqual(filterVerifiedVehicles([hybrid], { powertrain: 'ガソリン' }), [])
})

test('model questions distinguish source-backed grade fields from unknown fields', () => {
  const grade = rows.find(row => row.spec.drive === 'E-Four')
  assert.ok(grade)
  const questions = checkedVehicleQuestions(grade.spec)
  assert.ok(questions.some(question => question.includes(grade.spec.code)))
  assert.ok(questions.some(question => question.includes('E-Four')))
  assert.deepEqual(checkedVehicleQuestions({ grade: 'unknown' }), [])
  assert.ok(!questions.some(question => question.includes('故障')))
})

test('official CX-5 powertrains marked light oil are diesel in the verified filter', () => {
  const mazda = verifiedVehicleRows([{ ...cx5, slug: 'cx-5' }])
  const lightOil = mazda.filter(row => row.spec.powertrain?.includes('軽油'))
  assert.ok(lightOil.length >= 5)
  assert.ok(lightOil.every(row => powertrainCategory(row.spec.powertrain) === 'ディーゼル'))
  assert.ok(lightOil.every(row => filterVerifiedVehicles([row], { powertrain: 'ガソリン' }).length === 0))
  assert.equal(filterVerifiedVehicles(lightOil, { powertrain: 'ディーゼル' }).length, lightOil.length)
})

test('a search link only preselects an existing generation with a canonical index', () => {
  assert.equal(validGenerationPrefill('3', voxy), true)
  for (const value of ['03', '-1', '9', '3junk', 'undefined', '', null]) assert.equal(validGenerationPrefill(value, voxy), false, String(value))
})
