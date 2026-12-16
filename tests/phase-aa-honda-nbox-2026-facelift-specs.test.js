import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseAAHondaNbox2026FaceliftSpecs } from '../src/phase-aa-honda-nbox-2026-facelift-specs.js'

const rows = phaseAAHondaNbox2026FaceliftSpecs['n-box:2']

test('2026 Honda release has ten non-slope grades in two official drive columns', () => {
  assert.equal(rows.length, 20)
  assert.equal(new Set(rows.map(row => row.id)).size, rows.length)
  assert.equal(new Set(rows.map(row => row.sourceTableColumn)).size, rows.length)
  assert.ok(rows.every(row => !row.grade.includes('スロープ')))
  const registered = availableComparisonSpecs('n-box', 2)
  for (const row of rows) {
    const matches = registered.filter(existing => existing.sourceTableColumn === row.sourceTableColumn || existing.id === row.id)
    assert.ok(matches.length <= 1, row.sourceTableColumn)
    if (matches.length) assert.equal(matches[0].id, row.id)
    assert.equal(row.code, row.drive === '4WD' ? '5BA-JF6' : '5BA-JF5')
    assert.equal(row.height, row.drive === '4WD' ? 1815 : 1790)
    assert.equal(row.seats, 4)
    assert.ok(row.priceAtReleaseYen > 1700000)
    assert.equal(row.source, 'https://www.honda.co.jp/Nbox/common/pdf/nbox_spec_list.pdf#page=1')
    assert.equal(row.releaseSource, 'https://global.honda/jp/news/2026/4260716-n-box.html')
    if (!row.grade.startsWith('2026年7月 N-BOX・')) {
      assert.equal(row.weight, undefined)
      assert.equal(row.fuelEconomy, undefined)
    }
  }
})

test('2026 special trims and turbo transmission remain distinct', () => {
  const black = rows.filter(row => row.grade.includes('BLACK STYLE'))
  assert.equal(black.length, 4)
  assert.ok(black.every(row => row.sourceCondition.includes('黒加飾')))
  const turbo = rows.filter(row => row.grade.includes('ターボ'))
  assert.equal(turbo.length, 8)
  assert.ok(turbo.every(row => row.powertrain.includes('パドルシフト付')))
  assert.ok(rows.filter(row => !row.grade.includes('ターボ')).every(row => !row.powertrain.includes('パドルシフト付')))
  assert.ok(rows.filter(row => !row.grade.startsWith('2026年7月 N-BOX・')).every(row => row.sourceCondition.includes('未登録')))
})

test('2026 standard N-BOX has individually cross-checked FF and 4WD weight/WLTC', () => {
  const standard = rows.filter(row => row.grade.startsWith('2026年7月 N-BOX・'))
  assert.deepEqual(standard.map(row => [row.drive, row.code, row.weight, row.fuelEconomy]), [
    ['FF', '5BA-JF5', 910, { cycle: 'WLTC', kmPerL: 21.6 }],
    ['4WD', '5BA-JF6', 970, { cycle: 'WLTC', kmPerL: 19.5 }],
  ])
  assert.deepEqual(standard.map(row => row.sourceCatalog), [
    'https://toyota.jp/ucar/catalog/brand-HONDA/car-NBOX/202607/10164249/',
    'https://toyota.jp/ucar/catalog/brand-HONDA/car-NBOX/202607/10164250/',
  ])
  assert.ok(standard.every(row => row.sourceTableColumn.includes('先頭N-BOX標準車列')))
  assert.ok(standard.every(row => row.sourceCondition.includes('9インチナビ装着時の括弧内燃費と混同しない')))
})
