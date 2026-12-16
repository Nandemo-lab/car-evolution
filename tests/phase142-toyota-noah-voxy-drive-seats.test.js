import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase142Toyota2014NoahVoxyGvXDriveSeats } from '../src/phase142-toyota-2014-noah-voxy-gv-x-drive-seats.js'

const rows = Object.values(phase142Toyota2014NoahVoxyGvXDriveSeats).flat()

test('2014 Noah/Voxy official rows keep grade, drive and seating on ten individual sources', () => {
  assert.equal(rows.length, 10)
  assert.equal(new Set(rows.map(row => row.id)).size, 10)
  assert.equal(new Set(rows.map(row => row.source)).size, 10)
  assert.ok(rows.every(row => row.source.startsWith('https://toyota.jp/ucar/catalog/brand-TOYOTA/')))
  assert.ok(rows.every(row => row.length === 4695 && row.width === 1695 && row.wheelbase === 2850))
  assert.ok(rows.every(row => row.seats === 7 || row.seats === 8))
})

test('2014 X and upper-grade rows do not mix the 4WD height, weight or JC08 conditions', () => {
  const x4wd = rows.filter(row => / X /.test(row.grade))
  const upper4wd = rows.filter(row => / (G|V) /.test(row.grade) && row.drive === '4WD')
  const ff = rows.filter(row => row.drive === 'FF')

  assert.equal(x4wd.length, 4)
  assert.ok(x4wd.every(row => row.code === 'DBA-ZRR85G' && row.height === 1865 && row.weight === 1650))
  assert.ok(x4wd.every(row => row.fuelEconomy.cycle === 'JC08' && row.fuelEconomy.kmPerL === 15))
  assert.ok(upper4wd.every(row => row.code === 'DBA-ZRR85G' && row.height === 1865 && row.weight === 1660))
  assert.ok(upper4wd.every(row => row.fuelEconomy.kmPerL === 14.8))
  assert.ok(ff.every(row => row.code === 'DBA-ZRR80G' && row.height === 1825 && row.weight === 1570))
  assert.ok(ff.every(row => row.fuelEconomy.kmPerL === 16))
})

test('new rows are exposed by the comparison selector without replacing established representatives', () => {
  const noah = availableComparisonSpecs('noah', 2)
  const voxy = availableComparisonSpecs('voxy', 2)
  assert.equal(noah[0].id, 'representative')
  assert.equal(voxy[0].id, 'representative')
  for (const row of phase142Toyota2014NoahVoxyGvXDriveSeats['noah:2'])
    assert.equal(noah.filter(item => item.id === row.id).length, 1)
  for (const row of phase142Toyota2014NoahVoxyGvXDriveSeats['voxy:2'])
    assert.equal(voxy.filter(item => item.id === row.id).length, 1)
})

test('model-code guides explain the fixed 2014 seating and drive comparison boundary', async () => {
  for (const file of ['noah-80-90-model-codes.html', 'voxy-80-90-model-codes.html']) {
    const html = await readFile(new URL(`../${file}`, import.meta.url), 'utf8')
    assert.match(html, /data-2014-drive-seat-boundary/)
    assert.match(html, /DBA-ZRR80G/)
    assert.match(html, /DBA-ZRR85G/)
    assert.match(html, /JC08/)
    assert.match(html, /2014年1月/)
    assert.match(html, /7人/)
    assert.match(html, /8人/)
  }
})
