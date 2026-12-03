import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs, comparableFuelEconomy } from '../src/compare-selection.js'

test('NMC ROCK CREEK variants do not import base-car mass or unprinted WLTC', async () => {
  const rows = availableComparisonSpecs('kicks', 1)
  const rock = rows.filter(row => row.id.startsWith('nissan-202608-kicks-p16-rock-creek-'))
  assert.equal(rock.length, 2)
  const ff = rock.find(row => row.drive === 'FF')
  const awd = rock.find(row => row.drive === '4WD')
  assert.deepEqual([ff.code, awd.code, ff.height, awd.height], ['6AA-P16', '6AA-SNP16', 1615, 1610])
  for (const row of rock) {
    assert.deepEqual([row.length, row.width, row.turningRadius, row.seats], [4365, 1800, 5.3, 5])
    assert.equal(row.weight, undefined)
    assert.equal(row.fuelEconomy, undefined)
    assert.match(row.sourceCondition, /実測値/)
  }
  const base = rows.find(row => row.id === 'nissan-202606-kicks-x-simple-ff')
  assert.ok(base && base.fuelEconomy)
  assert.equal(comparableFuelEconomy(base, ff), null)
  const guide = await readFile(new URL('../kicks-p16-2026-rock-creek-garage-approach-roof.html', import.meta.url), 'utf8')
  assert.ok(guide.includes(ff.source))
  assert.match(guide, /約16度/)
  assert.match(guide, /約2090mm/)
  const prior = await readFile(new URL('../kicks-p16-rock-creek-vs-x.html', import.meta.url), 'utf8')
  assert.ok(prior.includes('/kicks-p16-2026-rock-creek-garage-approach-roof.html'))
})
