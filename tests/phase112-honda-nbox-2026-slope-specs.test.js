import test from 'node:test'
import assert from 'node:assert/strict'
import nbox from '../src/cars/n-box.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase112HondaNbox2026SlopeSpecs } from '../src/phase112-honda-nbox-2026-slope-specs.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

const rows = phase112HondaNbox2026SlopeSpecs['n-box:2']
const expected = [
  ['normal', 'ff', 'N-BOX スロープ', 'FF', '5BA-JF5', 1790, 960, 21.1, 4.5],
  ['normal', '4wd', 'N-BOX スロープ', '4WD', '5BA-JF6', 1815, 1020, 19.1, 4.8],
  ['custom', 'ff', 'N-BOX CUSTOM スロープ', 'FF', '5BA-JF5', 1790, 980, 20.7, 4.5],
  ['custom', '4wd', 'N-BOX CUSTOM スロープ', '4WD', '5BA-JF6', 1815, 1030, 18.8, 4.8],
]

test('2026 N-BOX welfare PDF four standard columns retain body, drive, weight and WLTC pairing', () => {
  assert.equal(rows.length, 4)
  const selection = availableComparisonSpecs('n-box', 2)
  const current = selection.filter(spec => spec.id?.startsWith('honda-202607-nbox-') && spec.id.includes('-slope-'))
  assert.equal(current.length, 4)
  assert.equal(new Set(selection.map(spec => spec.id)).size, selection.length)
  for (const [index, [body, driveSlug, name, drive, code, height, weight, economy, turning]] of expected.entries()) {
    const row = rows[index]
    assert.equal(row.id, `honda-202607-nbox-${body}-slope-${driveSlug}-phase112`)
    assert.equal(selection.filter(spec => spec.id === row.id).length, 1)
    assert.equal(row.grade, `2026年7月 ${name}・${drive}・CVT・4人乗り（標準重量、車いす乗車時3人）`)
    assert.deepEqual([row.code, row.length, row.width, row.height, row.turningRadius, row.seats, row.weight, row.drive],
      [code, 3395, 1475, height, turning, 4, weight, drive])
    assert.deepEqual(row.fuelEconomy, { cycle: 'WLTC', kmPerL: economy })
    assert.equal(row.source, 'https://www.honda.co.jp/welfare/nbox/pdf/NBOX_welfare_spec.pdf#page=1')
    assert.equal(row.releaseSource, 'https://global.honda/jp/news/2026/4260716-n-box.html')
    assert.match(row.sourceTableColumn, new RegExp(`${code}.*標準${weight}kg.*WLTC ${economy.toFixed(1)}.*${height}mm`))
    assert.deepEqual(validateExactSpec(row, nbox.generations[2], `n-box:2:${row.id}`), [])
  }
  // The PDF puts optional 9-inch navigation figures in angle brackets.
  // They do not create another grade, weight, or comparison entry.
  assert.equal(selection.filter(spec => /honda-202607-nbox-/.test(spec.id) && spec.id.includes('-slope-')).length, 4)
  assert.ok(rows.every(spec => !/ナビ装着/.test(spec.grade) && /9インチナビ装着車の括弧注記は別仕様として追加しない/.test(spec.sourceCondition)))
  assert.equal(new Set(rows.map(spec => `${spec.grade}|${spec.code}|${spec.weight}|${spec.fuelEconomy.kmPerL}`)).size, 4)
})
