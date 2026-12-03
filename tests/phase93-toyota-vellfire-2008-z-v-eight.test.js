import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase30Pages } from '../scripts/phase30-page-source.mjs'
import { phase75VellfireXEngineFuelGuide } from '../src/data/phase75-vellfire-x-engine-fuel-guide.js'

test('four existing Vellfire rows retain exact 2008 fuel, seats and body distinctions', () => {
  const all = availableComparisonSpecs('vellfire', 0)
  const cases = [
    ['200805/10047819', 'FF', 8, 1940, 5.9, 9.5, 'プレミアム'],
    ['200805/10047811', 'FF', 8, 1950, 5.7, 9.5, 'プレミアム'],
    ['200805/10047837', '4WD', 8, 2010, 5.9, 9.4, 'プレミアム'],
    ['200808/10047799', '4WD', 7, 1960, 5.9, 11.4, 'ガソリン'],
  ]
  for (const [suffix, drive, seats, weight, turning, fuel, type] of cases) {
    const rows = all.filter(row => row.source?.endsWith(`/${suffix}/`))
    assert.equal(rows.length, 1, suffix)
    const [row] = rows
    assert.deepEqual([row.drive, row.seats, row.weight, row.turningRadius, row.fuelEconomy],
      [drive, seats, weight, turning, { cycle: '10・15', kmPerL: fuel }])
    assert.match(row.powertrain, new RegExp(type))
  }
})

test('Vellfire V6 grade guide gives parking and equipment decision with a linked entry', async () => {
  const page = phase30Pages.find(item => item.slug === 'vellfire-20-2008-35z-vs-35v-ff-eight')
  const html = await readFile(new URL('../vellfire-20-2008-35z-vs-35v-ff-eight.html', import.meta.url), 'utf8')
  const old = await readFile(new URL('../vellfire-20-2008-x-24-vs-35-gas-fuel.html', import.meta.url), 'utf8')
  assert.equal(phase75VellfireXEngineFuelGuide.nextGuide.href, '/vellfire-20-2008-35z-vs-35v-ff-eight.html')
  assert.ok(old.includes(phase75VellfireXEngineFuelGuide.nextGuide.href))
  for (const phrase of ['1840mm', '1830mm', '1900mm', '1890mm', '5.9m', '5.7m', '9.5km/L', '26万円', '運転席パワーシート']) assert.ok(html.includes(phrase), phrase)
  for (const [, source] of page.sources) assert.ok(html.includes(source), source)
})
