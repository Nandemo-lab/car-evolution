import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseSHondaVezel2025GradeSpecs } from '../src/phase-s-honda-vezel-2025-grade-specs.js'

test('Honda 2025 VEZEL grade and drive columns do not duplicate registered comparisons', () => {
  const rows = phaseSHondaVezel2025GradeSpecs['vezel:1']
  assert.equal(rows.length, 7)
  assert.equal(new Set(rows.map(row => row.id)).size, rows.length)
  assert.equal(new Set(rows.map(row => row.sourceTableColumn)).size, rows.length)
  const registered = availableComparisonSpecs('vezel', 1)
  for (const row of rows) {
    const matches = registered.filter(item => item.id === row.id || (item.source === row.source && item.sourceTableColumn === row.sourceTableColumn))
    assert.ok(matches.length <= 1)
    assert.ok(matches.every(item => item.id === row.id))
    assert.equal(row.fuelEconomy.cycle, 'WLTC')
    assert.ok(row.source.includes('auto-archive/vezel/2026/common/pdf/vezel_spec_list.pdf'))
    assert.ok(row.sourceCondition.includes('メーカーオプション'))
  }
})

test('RS parking height and PLaY roof exception remain explicit', () => {
  const rows = phaseSHondaVezel2025GradeSpecs['vezel:1']
  const rs = rows.filter(row => row.grade.includes('e:HEV RS'))
  const play = rows.filter(row => row.grade.includes('PLaY'))
  assert.equal(rs.length, 2)
  assert.equal(play.length, 2)
  assert.ok(rs.every(row => row.length === 4385 && row.height === 1545 && row.releaseSource.endsWith('/4251023-vezel.html')))
  assert.ok(rs.every(row => row.sourceCondition.includes('立体駐車場')))
  assert.ok(play.every(row => row.length === 4340 && row.height === 1590 && row.sourceCondition.includes('パノラマルーフ')))
  assert.equal(play.find(row => row.drive === '4WD').fuelEconomy.kmPerL, 21.3)
  assert.equal(rows.find(row => row.grade.includes(' G・')).code, '5BA-RV4')
})
