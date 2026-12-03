import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs, comparableFuelEconomy } from '../src/compare-selection.js'

test('2026 C28 X XV package keeps powertrain, seats and fuel cycles exact', async () => {
  const rows = availableComparisonSpecs('serena', 5)
  const byId = id => rows.find(row => row.id === `nissan-202602-serena-c28-xv-${id}`)
  const [gasX, gasFf, gas4wd, epowerFf, e4orceX, e4orceXv] = ['gas-x-ff', 'gas-ff', 'gas-4wd', 'epower-ff', 'e4orce-x-4wd', 'e4orce-4wd'].map(byId)
  for (const row of [gasX, gasFf, gas4wd, epowerFf, e4orceX, e4orceXv]) {
    assert.ok(row)
    assert.equal(rows.filter(other => other.id === row.id).length, 1)
    assert.deepEqual([row.length, row.width, row.turningRadius, row.fuelEconomy.cycle], [4690, 1695, 5.7, 'WLTC'])
  }
  assert.deepEqual([gasX.weight, gasFf.weight, gas4wd.weight, epowerFf.weight, e4orceX.weight, e4orceXv.weight], [1670, 1680, 1790, 1810, 1900, 1920])
  assert.deepEqual([gasX.seats, gasFf.seats, gas4wd.seats, epowerFf.seats, e4orceX.seats, e4orceXv.seats], [8, 8, 8, 8, 7, 7])
  assert.deepEqual([gasFf.height, gas4wd.height, epowerFf.height, e4orceXv.height], [1870, 1895, 1870, 1885])
  const epowerX = rows.find(row => row.grade.startsWith('2026年2月 e-POWER X 2WD'))
  assert.ok(epowerX)
  assert.equal(comparableFuelEconomy(gasX, gasFf).difference, 0)
  assert.equal(comparableFuelEconomy(epowerX, epowerFf).difference, 1.3)
  assert.equal(comparableFuelEconomy(e4orceX, e4orceXv).difference, 0.8)
  const html = await readFile(new URL('../serena-c28-2026-x-xv-package-weight-seat-fuel.html', import.meta.url), 'utf8')
  assert.ok(html.includes(gasX.source))
  assert.match(html, /1695mm/)
  assert.match(html, /1895mm/)
  const prior = await readFile(new URL('../serena-c28-x-vs-highwaystar.html', import.meta.url), 'utf8')
  assert.ok(prior.includes('/serena-c28-2026-x-xv-package-weight-seat-fuel.html'))
})
