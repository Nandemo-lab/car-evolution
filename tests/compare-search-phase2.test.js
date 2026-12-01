import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { findNamedVehiclePair, findModelDestinations } from '../src/model-finder.js'
import { availableComparisonSpecs, comparisonQuery, compareSelection, parseComparisonQuery, verifiedSeatCandidates } from '../src/compare-selection.js'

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
      assert.match(candidate.spec.grade, /(?:19|20)\d\d年\d{1,2}月/)
      assert.match(candidate.spec.source, /^https:\/\/(?:toyota\.jp\/(?:ucar\/catalog\/|pages\/contents\/)|www\.suzuki\.co\.jp\/suzuki_digital_library\/pdf\/1_auto\/|www\.autech\.co\.jp\/history\/sv\/|history\.nissan\.co\.jp\/(?:ARCHIVES\/PDF\/(?:SERENA\/C2[678]|KICKS\/P1[56]|ELGRAND\/E52|ROOX\/BA[12])\/|SERENA\/C26\/1011\/PDF\/|ELGRAND\/E52\/1008\/PDF\/)|www\.honda\.co\.jp\/(?:auto-archive\/(?:cr-v|stepwgn|nbox)\/|factbook\/auto\/(?:STEPWGN|VEZEL|INSIGHT|CR-V|FREED|nbox|Super-ONE)\/|(?:INSIGHT|CR-V)\/common\/pdf\/)|www-asia\.nissan-cdn\.net\/content\/dam\/Nissan\/jp\/vehicles\/elgrand\/2607\/pdf\/|www\.mazda\.co\.jp\/content\/dam\/mazda\/official\/mazda-co-jp\/cars\/(?:passenger\/)?cx-5\/|www\.mitsubishi-motors\.co\.jp\/lineup\/delica_d5\/spec\/pdf\/|u-catch\.daihatsu\.co\.jp\/catalog\/(?:TANTO|MOVE)\/|ucar\.subaru\.jp\/php\/catalog\/grade\.php\?(?:baitai=iphone&)?cat_id=\d+$)/)
      assert.equal(candidate.generation, candidate.car.generations[candidate.index])
    }
  }
  const six = verifiedSeatCandidates(cars, 6)
  assert.ok(six.some(item => item.spec.id === 'autech-199411-serena-c23-urban-resort-2wd'))
  assert.ok(six.every(item => item.spec.seats === 6))
  assert.deepEqual(verifiedSeatCandidates(cars, ''), [])
})

test('distinct catalog grade can be selected, swapped and shared without misidentifying a generation', () => {
  const sienta = cars.find(item => item.slug === 'sienta')
  const voxy = cars.find(item => item.slug === 'voxy')
  const left = { car: sienta, generation: sienta.generations[2], index: 2, specId: '2022-hybrid-z-5-ff' }
  const right = { car: voxy, generation: voxy.generations[3], index: 3, specId: '2022-hybrid-sz-ff' }
  assert.deepEqual(availableComparisonSpecs('sienta', 2).slice(0, 4).map(spec => spec.id),
    ['representative', '2022-hybrid-z-5-ff', '2022-hybrid-z-7-ff', '2022-hybrid-z-7-efour'])
  assert.equal(compareSelection(left, right)[0].spec.seats, 5)
  assert.equal(compareSelection(right, left)[0].spec.seats, 7)
  const query = comparisonQuery(left, right)
  assert.deepEqual(parseComparisonQuery(query, cars).map(item => item.specId), [left.specId, right.specId])
  const invalid = new URLSearchParams(query)
  invalid.set('leftGrade', 'unknown')
  assert.equal(parseComparisonQuery(`?${invalid}`, cars), null)
  const representative = { ...left, specId: 'representative' }
  assert.equal(compareSelection(representative, representative), null, 'same generation and identical grade is rejected')
  assert.equal(compareSelection(left, { ...left, specId: 'representative' })?.[0]?.spec?.seats, 5)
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

test('nine earlier generations retain period-specific dimensions and type codes', async () => {
  const { compareSelection } = await import('../src/compare-selection.js')
  const official = [
    ['noah', 0, 'TA-AZR60G', 4615, 1695, 1850, 2825, 5.5, 8],
    ['voxy', 0, 'TA-AZR60G', 4560, 1695, 1850, 2825, 5.5, 8],
    ['alphard', 0, 'DBA-ANH10W', 4840, 1805, 1935, 2900, 5.6, 8],
    ['harrier', 0, 'TA-MCU10W', 4575, 1815, 1650, 2615, 5.7, 5],
    ['harrier', 1, 'UA-MCU35W', 4730, 1845, 1680, 2715, 5.7, 5],
    ['prius', 0, 'HK-NHW10', 4275, 1695, 1490, 2550, 4.7, 5],
    ['prius', 1, 'ZA-NHW20', 4445, 1725, 1490, 2700, 5.1, 5],
    ['yaris', 0, 'GF-SCP10', 3610, 1660, 1500, 2370, 4.3, 5],
    ['yaris', 1, 'DBA-SCP90', 3750, 1695, 1520, 2460, 4.7, 5],
  ]
  const other = { car: cars.find(item => item.slug === 'sienta'), generation: cars.find(item => item.slug === 'sienta').generations[2], index: 2 }
  for (const [slug, index, ...values] of official) {
    const car = cars.find(item => item.slug === slug)
    const spec = compareSelection({ car, generation: car.generations[index], index }, other)[0].spec
    assert.deepEqual([spec.code, spec.length, spec.width, spec.height, spec.wheelbase, spec.turningRadius, spec.seats], values)
    assert.match(spec.source, /^https:\/\/toyota\.jp\/ucar\/catalog\//)
    assert.equal(spec.slidingDoors, undefined)
  }
})
