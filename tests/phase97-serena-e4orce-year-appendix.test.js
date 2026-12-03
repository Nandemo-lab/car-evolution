import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { availableComparisonSpecs } from '../src/compare-selection.js'

test('C28 e-4ORCE year appendix keeps X and XV values separated by official model year', () => {
  const all = availableComparisonSpecs('serena', 5)
  const ids = [
    'nissan-202411-serena-e4orce-x-awd-seven',
    'nissan-202411-serena-e4orce-xv-4wd-seven',
    'nissan-202602-serena-c28-xv-e4orce-x-4wd',
    'nissan-202602-serena-c28-xv-e4orce-4wd',
  ]
  const specs = ids.map(id => all.find(s => s.id === id))
  assert.ok(specs.every(Boolean))
  assert.deepEqual(specs.map(s => [s.code, s.seats, s.height, s.weight, s.fuelEconomy.kmPerL]), [
    ['6AA-SNC28', 7, 1885, 1900, 17.0],
    ['6AA-SNC28', 7, 1885, 1920, 16.2],
    ['6AA-SNC28', 7, 1885, 1900, 16.8],
    ['6AA-SNC28', 7, 1885, 1920, 16.0],
  ])
  assert.notEqual(specs[0].source, specs[2].source)
  const page = readFileSync(new URL('../serena-c28-2024-e4orce-x-vs-xv-weight-fuel.html', import.meta.url), 'utf8')
  const entry = readFileSync(new URL('../serena-c28-2024-x-awd-gas-vs-e4orce-seats.html', import.meta.url), 'utf8')
  assert.equal((page.match(/data-phase72-e4orce-year="x-xv"/g) ?? []).length, 1)
  assert.equal((entry.match(/data-phase72-e4orce-year="gas-x"/g) ?? []).length, 1)
  for (const [value, label] of [['17.0','2024年11月 e-4ORCE X'], ['16.2','2024年11月 e-4ORCE XV'], ['16.8','2026年3月 e-4ORCE X'], ['16.0','2026年3月 e-4ORCE X XVパッケージ']]) {
    assert.match(page, new RegExp(`${label}[\\s\\S]*?${value}km/L`))
  }
  assert.match(entry, /serena-c28-2024-e4orce-x-vs-xv-weight-fuel\.html/)
})
