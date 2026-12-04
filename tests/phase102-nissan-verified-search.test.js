import test from 'node:test'
import assert from 'node:assert/strict'
import kicks from '../src/cars/kicks.js'
import elgrand from '../src/cars/elgrand.js'
import roox from '../src/cars/roox.js'
import { verifiedVehicleRows, filterVerifiedVehicles } from '../src/verified-vehicle-filter.js'
import { findModels } from '../src/model-finder.js'

test('Nissan chassis and grade queries return only source-backed rows of that generation and grade', () => {
  const cases = [
    [kicks, 'kicks', 'P16', row => row.index === 1 && /P16/.test(row.spec.code)],
    [kicks, 'kicks', 'ROCK CREEK', row => row.index === 1 && /ROCK CREEK/.test(row.spec.grade)],
    [elgrand, 'elgrand', 'E53', row => row.index === 3 && /E53/.test(row.generation.code)],
    [roox, 'roox', 'BB1A', row => row.index === 1 && /BB1A/.test(row.spec.code)],
  ]
  for (const [car, slug, query, expected] of cases) {
    const rows = verifiedVehicleRows([{ ...car, slug }])
    const matched = filterVerifiedVehicles(rows, { vehicleQuery: query })
    assert.ok(matched.length > 0, `${slug}: ${query} should find confirmed variants`)
    assert.ok(matched.length < rows.length, `${slug}: ${query} must not select all grades`)
    assert.ok(matched.every(expected), `${slug}: ${query} must not include a different chassis or grade`)
  }
})

test('model search retains grade keywords only on the generation with a matching official grade', () => {
  const models = [{ ...kicks, slug: 'kicks' }]
  for (const query of ['KICKS P16', 'KICKS ROCK CREEK', 'KICKS X+']) {
    const matched = findModels(models, query)
    assert.ok(matched.length > 0, query)
    assert.ok(matched.every(item => item.generation.title === 'P16型'), query)
  }
  assert.ok(findModels(models, 'KICKS P15').every(item => item.generation.title === 'P15型'))
})
