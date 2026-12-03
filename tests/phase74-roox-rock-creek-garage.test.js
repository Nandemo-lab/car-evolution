import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'

test('NMC ROCK CREEK physical variants keep design weight and unpublished WLTC out of comparison', async () => {
  const rows = availableComparisonSpecs('roox', 1)
  const added = rows.filter(row => row.id.startsWith('nissan-202611-roox-rock-creek-'))
  assert.equal(added.length, 2)
  assert.deepEqual(added.map(row => [row.code, row.height, row.turningRadius, row.drive]), [
    ['5BA-BB1A', 1800, 4.5, '2WD'], ['5BA-BB5A', 1830, 4.9, '4WD'],
  ])
  for (const row of added) {
    assert.equal(row.weight, undefined)
    assert.equal(row.fuelEconomy, undefined)
    assert.match(row.sourceCondition, /登録時の重量は実測値/)
    assert.match(row.source, /roox_2611_rock_creek_specsheet\.pdf#page=2$/)
  }
  const guide = await readFile(new URL('../roox-bb-2026-rock-creek-4wd-height-turning-garage.html', import.meta.url), 'utf8')
  assert.ok(guide.includes(added[0].source))
  assert.match(guide, /4WDは大径165\/60R15、全高1830mm/)
  const prior = await readFile(new URL('../roox-bb-2026-rock-creek-turbo-price.html', import.meta.url), 'utf8')
  assert.ok(prior.includes('/roox-bb-2026-rock-creek-4wd-height-turning-garage.html'))
})
