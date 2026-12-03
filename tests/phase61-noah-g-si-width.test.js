import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs, comparableFuelEconomy } from '../src/compare-selection.js'

test('2010 Noah G 4WD differs physically from G FF and Si 4WD', async () => {
  const rows = availableComparisonSpecs('noah', 1)
  const bySource = id => rows.find(row => row.source?.endsWith(`/201004/${id}/`))
  const gFf = bySource('10061857')
  const g4wd = bySource('10061860')
  const si4wd = bySource('10061842')
  assert.equal(rows.filter(row => row.source === g4wd.source).length, 1)
  assert.deepEqual([gFf.weight, g4wd.weight, si4wd.weight], [1590, 1670, 1680])
  assert.deepEqual([gFf.width, g4wd.width, si4wd.width], [1695, 1695, 1720])
  assert.deepEqual([gFf.length, g4wd.length, si4wd.length], [4595, 4595, 4635])
  assert.deepEqual([gFf.height, g4wd.height, si4wd.height], [1850, 1875, 1875])
  assert.equal(comparableFuelEconomy(gFf, g4wd).difference, 1.2)
  assert.equal(comparableFuelEconomy(g4wd, si4wd).difference, 0)
  const html = await readFile(new URL('../noah-70-2010-g-vs-si-4wd-garage-width.html', import.meta.url), 'utf8')
  for (const row of [gFf, g4wd, si4wd]) assert.ok(html.includes(row.source))
  assert.ok(html.includes('25mm') && html.includes('5mm下回'))
})
