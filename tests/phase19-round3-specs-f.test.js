import test from 'node:test'
import assert from 'node:assert/strict'
import { phase19Round3SpecsF } from '../src/phase19-round3-specs-f.js'

test('2013 Sienta DICE-G keeps FF CVT and 4WD 4AT source rows apart', () => {
  const [ff, awd] = phase19Round3SpecsF['sienta:0']
  assert.equal(ff.code, 'DBA-NCP81G')
  assert.equal(awd.code, 'DBA-NCP85G')
  assert.equal(awd.height - ff.height, 10)
  assert.equal(awd.weight - ff.weight, 100)
  assert.equal(ff.fuelEconomy.kmPerL, 17.2)
  assert.equal(awd.fuelEconomy.kmPerL, 13.2)
  assert.match(ff.powertrain, /CVT/)
  assert.match(awd.powertrain, /4AT/)
})

test('2021 Sienta keeps five, six and seven seats with the matching engine and WLTC row', () => {
  const [funbase5, hybrid7, gas4wd6, gasff7] = phase19Round3SpecsF['sienta:1']
  assert.deepEqual([funbase5.seats, hybrid7.seats, gas4wd6.seats, gasff7.seats], [5, 7, 6, 7])
  assert.equal(funbase5.code, hybrid7.code)
  assert.notEqual(gas4wd6.code, gasff7.code)
  assert.equal(gas4wd6.height - gasff7.height, 20)
  assert.deepEqual([funbase5, hybrid7, gas4wd6, gasff7].map(row => row.fuelEconomy.kmPerL), [22.8, 22.8, 14.0, 17.0])
  assert.ok([funbase5, hybrid7, gas4wd6, gasff7].every(row => row.fuelEconomy.cycle === 'WLTC'))
})

test('2012 Noah X G Edition distinguishes FF seat count from 4WD height', () => {
  const [ff7, awd7, ff8] = phase19Round3SpecsF['noah:1']
  assert.equal(ff8.weight - ff7.weight, 10)
  assert.equal(ff8.code, ff7.code)
  assert.equal(ff8.seats, 8)
  assert.equal(awd7.height - ff7.height, 25)
  assert.equal(awd7.code, 'DBA-ZRR75G')
  assert.equal(awd7.fuelEconomy.kmPerL, 12.4)
})

test('2013 Voxy ZS Kirameki Z has its own width and drive-locked fuel economy', () => {
  const ff = phase19Round3SpecsF['voxy:1'].find(row => row.id.endsWith('kirameki-z-ff-seven'))
  const awd = phase19Round3SpecsF['voxy:1'].find(row => row.id.endsWith('kirameki-z-4wd-seven'))
  assert.equal(ff.width, 1720)
  assert.equal(awd.width, 1720)
  assert.equal(awd.height - ff.height, 25)
  assert.equal(awd.weight - ff.weight, 80)
  assert.equal(ff.fuelEconomy.kmPerL, 13.6)
  assert.equal(awd.fuelEconomy.kmPerL, 12.4)
})

test('2011 Alphard facelift keeps E-Four hybrid and premium 3.5L distinct from regular 2.4L', () => {
  const [hybrid, gas24ff, gas24awd, gas35awd, gas35ff] = phase19Round3SpecsF['alphard:1']
  assert.equal(hybrid.code, 'DAA-ATH20W')
  assert.equal(hybrid.width, 1830)
  assert.deepEqual([gas24ff.seats, gas24awd.seats, gas35awd.seats, gas35ff.seats], [7, 8, 7, 8])
  assert.equal(gas24awd.height - gas24ff.height, 15)
  assert.match(gas35awd.powertrain, /プレミアム/)
  assert.match(gas35ff.powertrain, /6AT/)
  assert.deepEqual([hybrid, gas24ff, gas24awd, gas35awd, gas35ff].map(row => row.fuelEconomy.kmPerL), [17.0, 10.8, 10.4, 9.1, 9.3])
})

test('2023 Alphard fills the missing hybrid Z FF and Executive Lounge E-Four cells', () => {
  const [zFF, executiveAWD] = phase19Round3SpecsF['alphard:3']
  assert.equal(zFF.code, '6AA-AAHH40W')
  assert.equal(executiveAWD.code, '6AA-AAHH45W')
  assert.equal(zFF.fuelEconomy.kmPerL, 17.7)
  assert.equal(executiveAWD.fuelEconomy.kmPerL, 16.5)
  assert.equal(executiveAWD.weight - zFF.weight, 130)
  assert.ok([zFF, executiveAWD].every(row => row.fuelEconomy.cycle === 'WLTC'))
})

test('2026 Noah new S-X and Voxy S-G retain their own grade, weight and WLTC', () => {
  const [noah8, sxFF, sxAWD, sx8] = ['sg-ff-eight', 'sx-ff-seven', 'sx-4wd-seven', 'sx-ff-eight']
    .map(suffix => phase19Round3SpecsF['noah:3'].find(row => row.id.endsWith(suffix)))
  const [voxyAWD] = phase19Round3SpecsF['voxy:3']
  assert.equal(noah8.seats, 8)
  assert.equal(noah8.fuelEconomy.kmPerL, 23.6)
  assert.equal(sxAWD.height - sxFF.height, 30)
  assert.equal(sxAWD.fuelEconomy.kmPerL, 22.1)
  assert.equal(sxFF.fuelEconomy.kmPerL, 23.8)
  assert.equal(sx8.seats, 8)
  assert.equal(sx8.code, sxFF.code)
  assert.equal(sx8.fuelEconomy.kmPerL, sxFF.fuelEconomy.kmPerL)
  assert.equal(voxyAWD.weight - sxAWD.weight, 20)
  assert.equal(voxyAWD.fuelEconomy.kmPerL, 21.9)
  assert.ok([noah8, sxFF, sxAWD, voxyAWD].every(row => row.releaseSource.includes('/44214006.html')))
})

test('2026 Noah seven-seat S-G and S-Z preserve distinct grade weight and WLTC', () => {
  const sg7 = phase19Round3SpecsF['noah:3'].find(row => row.id.endsWith('sg-ff-seven'))
  const sg8 = phase19Round3SpecsF['noah:3'].find(row => row.id.endsWith('sg-ff-eight'))
  const sz7 = phase19Round3SpecsF['noah:3'].find(row => row.id.endsWith('sz-ff-seven'))
  assert.equal(sg7.seats, 7)
  assert.equal(sg8.seats, 8)
  assert.equal(sg7.source.endsWith('/10162896/'), true)
  assert.equal(sz7.source.endsWith('/10162892/'), true)
  assert.equal(sz7.weight - sg7.weight, 40)
  assert.deepEqual([sg7, sz7].map(row => row.fuelEconomy.kmPerL), [23.6, 23.4])
})

test('2026 Voxy S-Z E-Four differs from S-G in mass and WLTC', () => {
  const [sg, sz] = phase19Round3SpecsF['voxy:3']
  assert.equal(sz.weight - sg.weight, 20)
  assert.deepEqual([sg, sz].map(row => row.fuelEconomy.kmPerL), [21.9, 21.8])
  assert.ok([sg, sz].every(row => row.code === '6AA-ZWR95W' && row.drive === '4WD'))
})

test('2011 Voxy ZS Kirameki II fixes drive, height, weight and JC08 to separate source rows', () => {
  const [ff, awd] = phase19Round3SpecsF['voxy:1']
  assert.equal(ff.source.endsWith('/10072261/'), true)
  assert.equal(awd.source.endsWith('/10072262/'), true)
  assert.equal(awd.height - ff.height, 25)
  assert.equal(awd.weight - ff.weight, 80)
  assert.deepEqual([ff, awd].map(row => row.fuelEconomy), [
    { cycle: 'JC08', kmPerL: 13.6 }, { cycle: 'JC08', kmPerL: 12.4 },
  ])
})
