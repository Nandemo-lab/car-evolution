import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase134SubaruLegacy2006MatrixSpecs } from '../src/phase134-subaru-legacy-2006-matrix-specs.js'

const rows = phase134SubaruLegacy2006MatrixSpecs['legacy:3']

test('phase134 registers 25 new official Legacy 2006 grade rows', () => {
  assert.equal(rows.length, 25)
  assert.equal(new Set(rows.map(row => row.id)).size, 25)
  assert.equal(new Set(rows.map(row => row.source)).size, 25)
  for (const row of rows) {
    assert.match(row.source, /^https:\/\/ucar\.subaru\.jp\/php\/catalog\/grade\.php\?cat_id=\d+$/)
    assert.equal(row.releaseSource, 'https://www.subaru.co.jp/news/archives/06_04_06/06_05_24.html')
    assert.match(row.sourceCondition, /燃費欄は10モード／10・15モード/)
    assert.equal(row.fuelEconomy, undefined)
    assert.match(row.tireSize, /^\d{3}\/\d{2}R\d{2}$/)
  }
})

test('phase134 rows appear once without replacing the earlier 25 Legacy rows', () => {
  const all = availableComparisonSpecs('legacy', 3)
  assert.equal(all.length, 50)
  for (const expected of rows) assert.equal(all.filter(row => row.id === expected.id).length, 1)
})

test('phase134 keeps body, transmission and grade-specific measurements exact', () => {
  const bySource = id => rows.find(row => row.source.endsWith(`cat_id=${id}`))
  assert.deepEqual(
    (({ code, length, width, height, weight, tireSize }) => ({ code, length, width, height, weight, tireSize }))(bySource('10033919')),
    { code: 'CBA-BP5', length: 4680, width: 1730, height: 1470, weight: 1370, tireSize: '205/55R16' },
  )
  assert.match(bySource('10033929').powertrain, /260ps.*5AT/)
  assert.equal(bySource('10033929').tireSize, '215/45R18')
  assert.match(bySource('10033907').powertrain, /250ps.*6MT/)
  assert.equal(bySource('10033904').code, 'DBA-BP9')
})

test('phase134 does not re-register catalog ids already covered by earlier phases', () => {
  const excluded = new Set(['10033920', '10033926', '10033909', '10033912', '10033916', '10033924', '10033928', '10033902'])
  for (const row of rows) {
    const id = row.source.match(/cat_id=(\d+)/)?.[1]
    assert.equal(excluded.has(id), false, `duplicate earlier source ${id}`)
  }
})
