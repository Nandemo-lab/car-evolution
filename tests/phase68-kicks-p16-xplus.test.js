import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs, comparableFuelEconomy } from '../src/compare-selection.js'

test('2026 P16 X+ distinct weight and tires are compared with G within each drive', async () => {
  const rows = availableComparisonSpecs('kicks', 1)
  const xFf = rows.find(row => row.id === 'nissan-202606-kicks-xplus-ff')
  const x4wd = rows.find(row => row.id === 'nissan-202606-kicks-xplus-4wd')
  const gFf = rows.find(row => row.id === 'nissan-202606-kicks-g-ff')
  const g4wd = rows.find(row => row.id === 'nissan-202606-kicks-g-e4orce-awd')
  const simple = rows.find(row => row.id === 'nissan-202606-kicks-x-simple-ff')
  for (const row of [xFf, x4wd, gFf, g4wd, simple]) assert.ok(row)
  assert.equal(rows.filter(row => row.id.startsWith('nissan-202606-kicks-xplus-')).length, 2)
  assert.deepEqual([xFf.code, xFf.drive, xFf.height, xFf.weight, xFf.fuelEconomy.kmPerL], ['6AA-P16', 'FF', 1615, 1450, 25.7])
  assert.deepEqual([x4wd.code, x4wd.drive, x4wd.height, x4wd.weight, x4wd.fuelEconomy.kmPerL], ['6AA-SNP16', '4WD', 1610, 1550, 21.5])
  assert.equal(xFf.weight - simple.weight, 20)
  assert.equal(gFf.weight - xFf.weight, 30)
  assert.equal(g4wd.weight - x4wd.weight, 40)
  assert.equal(comparableFuelEconomy(xFf, gFf).difference, 2.3)
  assert.equal(comparableFuelEconomy(x4wd, g4wd).difference, 1.4)
  assert.match(xFf.sourceCondition, /215\/60R17/)
  assert.match(xFf.sourceCondition, /25.4km\/L/)
  const html = await readFile(new URL('../kicks-p16-2026-xplus-vs-g-tire-fuel-ff-4wd.html', import.meta.url), 'utf8')
  assert.match(html, /225\/45R19/)
  assert.match(html, /215\/60R17/)
  assert.ok(html.includes(xFf.source))
  const prior = await readFile(new URL('../kicks-p16-x-vs-g-grade.html', import.meta.url), 'utf8')
  assert.ok(prior.includes('/kicks-p16-2026-xplus-vs-g-tire-fuel-ff-4wd.html'))
})
