import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { findNamedVehiclePair, findModelDestinations } from '../src/model-finder.js'
import { verifiedSeatCandidates } from '../src/compare-selection.js'

const cars = await Promise.all(readdirSync(new URL('../src/cars/', import.meta.url))
  .filter(file => file.endsWith('.js'))
  .map(async file => ({ ...((await import(`../src/cars/${file}`)).default), slug: file.slice(0, -3) })))

test('two exact vehicle names offer a useful comparison without inventing a generation', () => {
  for (const query of ['フリード シエンタ', 'NBOX vs スペーシア', 'ノア／セレナ']) {
    const pair = findNamedVehiclePair(cars, query)
    assert.equal(pair?.length, 2, query)
    const choices = findModelDestinations(cars, query)
    assert.ok(choices.some(choice => choice.href.startsWith('/choose-two-vehicles.html?')), query)
    assert.ok(choices.every(choice => !choice.href.includes('undefined')))
  }
  const pair = findModelDestinations(cars, 'フリード シエンタ')
    .find(choice => choice.kind === '任意比較')
  const params = new URL(pair.href, 'https://carvista.jp').searchParams
  assert.deepEqual([params.get('leftCar'), params.get('rightCar')], ['freed', 'sienta'])
  assert.equal(params.has('left'), false, 'a named vehicle does not imply a generation')
})

test('unknown codes and ambiguous or extra names cannot create a fabricated pair', () => {
  for (const query of ['M900B シエンタ', 'フリード フリード', '架空車 シエンタ', 'ノア シエンタ フリード', 'VOXY 90系 ノア']) {
    assert.equal(findNamedVehiclePair(cars, query), null, query)
  }
  assert.ok(findModelDestinations(cars, 'M900B シエンタ').every(item => item.kind !== '任意比較'))
})

test('seating filter includes only verified exact catalog grades', () => {
  const five = verifiedSeatCandidates(cars, 5)
  const seven = verifiedSeatCandidates(cars, '7')
  const eight = verifiedSeatCandidates(cars, 8)
  assert.ok(five.length > 0 && seven.length > 0 && eight.length > 0)
  for (const [count, candidates] of [[5, five], [7, seven], [8, eight]]) {
    for (const candidate of candidates) {
      assert.equal(candidate.spec.seats, count)
      assert.match(candidate.spec.grade, /20\d\d年\d{1,2}月/)
      assert.match(candidate.spec.source, /^https:\/\/toyota\.jp\/ucar\/catalog\//)
      assert.equal(candidate.generation, candidate.car.generations[candidate.index])
    }
  }
  assert.deepEqual(verifiedSeatCandidates(cars, 6), [])
  assert.deepEqual(verifiedSeatCandidates(cars, ''), [])
})

test('eleven manufacturer catalog grades belong to the selected generations only', async () => {
  const { compareSelection } = await import('../src/compare-selection.js')
  const official = [
    ['aqua', 0, 'DAA-NHP10', 3995, 1695, 1445, 2550, 4.8, 5],
    ['aqua', 1, '6AA-MXPK11', 4050, 1695, 1485, 2600, 5.2, 5],
    ['yaris', 2, 'DBA-NSP130', 3885, 1695, 1500, 2510, 4.5, 5],
    ['yaris', 3, '6AA-MXPH10', 3940, 1695, 1500, 2550, 4.8, 5],
    ['prius', 2, 'DAA-ZVW30', 4460, 1745, 1490, 2700, 5.2, 5],
    ['prius', 3, 'DAA-ZVW50', 4540, 1760, 1470, 2700, 5.1, 5],
    ['prius', 4, '6AA-MXWH60', 4600, 1780, 1430, 2750, 5.4, 5],
    ['harrier', 2, 'DBA-ZSU60W', 4720, 1835, 1690, 2660, 5.3, 5],
    ['roomy', 0, 'DBA-M900A', 3700, 1670, 1735, 2490, 4.6, 5],
    ['esquire', 0, 'DBA-ZRR80G', 4695, 1695, 1825, 2850, 5.5, 7],
    ['raize', 0, '5BA-A210A', 3995, 1695, 1620, 2525, 5.0, 5],
  ]
  const other = { car: cars.find(item => item.slug === 'voxy'), generation: cars.find(item => item.slug === 'voxy').generations[3], index: 3 }
  for (const [slug, index, ...values] of official) {
    const car = cars.find(item => item.slug === slug)
    const selection = { car, generation: car.generations[index], index }
    const spec = compareSelection(selection, other)[0].spec
    assert.deepEqual([spec.code, spec.length, spec.width, spec.height, spec.wheelbase, spec.turningRadius, spec.seats], values)
    assert.match(spec.source, new RegExp(`/car-(?:${slug === 'yaris' && index === 2 ? 'VITZ' : slug.toUpperCase()})/`))
    assert.equal(spec.slidingDoors, undefined, 'the catalog record alone does not prove the door type')
  }
})
