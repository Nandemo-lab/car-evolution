import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs, comparableFuelEconomy } from '../src/compare-selection.js'

test('2010 E52 XG and Highway STAR preserve grade, seat, fuel and option boundaries', async () => {
  const rows = availableComparisonSpecs('elgrand', 2)
  const byGrade = id => rows.find(row => row.gradeSource?.includes(`gradeID=G${id}&model=ELGRAND`))
  const xg = rows.find(row => row.code === 'DBA-TE52' && row.weight === 1900 && row.height === 1805)
  const [ffEight, awdSeven, v6Eight] = ['05', '10', '09'].map(byGrade)
  assert.ok(xg && ffEight && awdSeven && v6Eight)
  for (const row of [ffEight, awdSeven, v6Eight]) {
    assert.equal(rows.filter(candidate => candidate.gradeSource === row.gradeSource).length, 1)
    assert.equal(row.fuelEconomy.cycle, 'JC08')
    assert.equal(row.width, 1850)
    assert.equal(row.turningRadius, 5.7)
  }
  assert.match(awdSeven.sourceCondition, /2000kg以上/)
  assert.match(v6Eight.sourceCondition, /2110kg以上/)
  assert.deepEqual([xg.height, ffEight.height, awdSeven.height], [1805, 1815, 1815])
  assert.deepEqual([xg.weight, ffEight.weight, awdSeven.weight, v6Eight.weight], [1900, 1920, 1980, 2060])
  assert.deepEqual([xg.seats, ffEight.seats, awdSeven.seats, v6Eight.seats], [8, 8, 7, 8])
  assert.equal(ffEight.code, xg.code)
  assert.equal(comparableFuelEconomy(xg, ffEight).difference, 0)
  assert.match(v6Eight.powertrain, /プレミアム/)
  const html = await readFile(new URL('../elgrand-e52-2010-250xg-vs-highwaystar-turning-height.html', import.meta.url), 'utf8')
  assert.ok(html.includes('gradeID=G06&'))
  for (const row of [ffEight, awdSeven, v6Eight]) assert.ok(html.includes(row.gradeSource.replaceAll('&', '&amp;')))
  assert.match(html, /1810mm/)
  assert.match(html, /2000kg以上/)
  assert.match(html, /2110kg以上/)
  const related = await readFile(new URL('../elgrand-e52-2010-vs-2014-third-row-face.html', import.meta.url), 'utf8')
  assert.ok(related.includes('/elgrand-e52-2010-250xg-vs-highwaystar-turning-height.html'))
})
