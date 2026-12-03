import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs, comparableFuelEconomy } from '../src/compare-selection.js'

test('2013 Roox naturally aspirated Highway Star has distinct turning and weight from E and turbo', async () => {
  const rows = availableComparisonSpecs('roox', 2)
  const e = rows.find(row => row.id === 'nissan-201301-roox-e-ml21s-ff')
  const highway = rows.find(row => row.id === 'nissan-201301-roox-phase34-5')
  const turbo = rows.find(row => row.id === 'nissan-201301-roox-highwaystar-turbo-ml21s-ff')
  assert.ok(e && highway && turbo)
  assert.equal(rows.filter(row => row.gradeSource === highway.gradeSource).length, 1)
  assert.deepEqual([e.weight, highway.weight, turbo.weight], [920, 930, 960])
  assert.deepEqual([e.turningRadius, highway.turningRadius, turbo.turningRadius], [4.2, 4.5, 4.5])
  assert.deepEqual([e.fuelEconomy.kmPerL, highway.fuelEconomy.kmPerL, turbo.fuelEconomy.kmPerL], [20.8, 20.8, 18.8])
  assert.equal(comparableFuelEconomy(highway, turbo).difference, 2)
  const html = await readFile(new URL('../roox-ml21s-2013-e-highwaystar-turbo-turning-fuel.html', import.meta.url), 'utf8')
  for (const row of [e, highway, turbo]) assert.ok(html.includes(row.source))
  assert.ok(html.includes(highway.gradeSource.replaceAll('&', '&amp;')))
  assert.match(html, /4\.2m.*4\.5m/)
  const car = await readFile(new URL('../cars/roox.html', import.meta.url), 'utf8')
  assert.ok(car.includes('/roox-ml21s-2013-e-highwaystar-turbo-turning-fuel.html'))
})
