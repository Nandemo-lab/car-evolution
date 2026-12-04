import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase141Toyota2014NoahVoxyXSeats } from '../src/phase141-toyota-2014-noah-voxy-x-seats.js'

test('2014 X sibling comparison keeps body and JC08 conditions fixed while separating 7/8-seat rows', () => {
  const rows = [
    availableComparisonSpecs('noah', 2).find(row => row.id === 'representative'),
    ...phase141Toyota2014NoahVoxyXSeats['noah:2'],
    ...phase141Toyota2014NoahVoxyXSeats['voxy:2'],
  ]
  assert.deepEqual(rows.map(row => row.seats), [8, 7, 7, 8])
  assert.equal(new Set(rows.map(row => row.source)).size, 4)
  assert.ok(rows.every(row => row.code === 'DBA-ZRR80G' && row.drive === 'FF' && row.weight === 1570))
  assert.ok(rows.every(row => row.length === 4695 && row.width === 1695 && row.height === 1825))
  assert.ok(rows.every(row => row.fuelEconomy.cycle === 'JC08' && row.fuelEconomy.kmPerL === 16))
  assert.ok(rows.slice(1).every(row => !('tireSize' in row)))
  assert.ok(availableComparisonSpecs('voxy', 2).some(row => row.id === 'toyota-201401-voxy-x-ff-8'))
})

test('existing purchase guide separates cross-grade 23万円 from matched X siblings and current used cost', async () => {
  const html = await readFile(new URL('../noah-voxy-80-used-compare.html', import.meta.url), 'utf8')
  const matched = html.match(/<section data-matched-x-seats>([\s\S]*?)<\/section>/)?.[1]
  assert.ok(matched)
  for (const catalogId of ['10086707', '10086710', '10086697', '10086699'])
    assert.ok(matched.includes(`/${catalogId}/`), catalogId)
  assert.match(matched, /23万円差には、グレードと座席構成の違い/)
  assert.match(matched, /中古車の売価ではありません/)
  assert.match(matched, /現在の支払総額・整備費・下取り/)
  assert.match(matched, /rightGrade=toyota-201401-voxy-x-ff-8/)
  assert.match(matched, /JC08 16\.0km\/L/)
})
