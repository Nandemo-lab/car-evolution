import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import nbox from '../src/cars/n-box.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase115HondaNbox2015ModuloSlideSpecs } from '../src/phase115-honda-nbox-2015-modulox-slide-specs.js'
import { phase20BuyerGuides } from '../src/data/phase20-buyer-guides.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

test('Honda 2015 Modulo X angle-bracket weights belong only to sliding rear seat cars', async () => {
  const rows = phase115HondaNbox2015ModuloSlideSpecs['n-box:0']
  const selection = availableComparisonSpecs('n-box', 0)
  const expected = [['natural', 'G', 980, 4.5, 970], ['turbo', 'ターボパッケージ', 1000, 4.7, 980]]
  assert.equal(rows.length, 2)
  for (const [engine, trim, weight, radius, standardWeight] of expected) {
    const row = rows.find(spec => spec.id === `honda-201502-nbox-modulox-${engine}-ff-slide-phase115`)
    const original = selection.find(spec => spec.id === `honda-201502-nbox-modulox-${engine}-ff`)
    assert.equal(selection.filter(spec => spec.id === row.id).length, 1)
    assert.deepEqual([row.code, row.length, row.width, row.height, row.wheelbase, row.seats, row.weight, row.turningRadius, row.drive],
      ['DBA-JF1', 3395, 1475, 1765, 2520, 4, weight, radius, 'FF'])
    assert.equal(original.weight, standardWeight)
    assert.match(row.grade, new RegExp(`Modulo X ${trim}.*スライドリアシート装着.*設計参考値`))
    assert.match(row.sourceColumn, new RegExp(`Modulo X ${trim} / FF / DBA-JF1 / 4 / sliding rear seat bracket weight ${weight}kg`))
    assert.match(row.sourceCondition, /〈〉内のスライドリアシート装着車重量のみ.*持ち込み検査は実測値を適用.*JC08燃費値なし/)
    assert.equal(row.fuelEconomy, undefined)
    assert.deepEqual(validateExactSpec(row, nbox.generations[0], `n-box:0:${row.id}`), [])
  }
  assert.equal(new Set(selection.map(spec => spec.id)).size, selection.length)
  const guide = phase20BuyerGuides.find(item => item.slug === 'nbox-jf1-2015-modulox-vs-regular-parking-height')
  assert.match(guide.facts.find(([label]) => label === '車重と後席スライド')?.[1] ?? '', /標準後席は970kg.*装着時.*980kg.*標準980kg／同装着時1,000kg/)
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  assert.ok(html.includes('同装着時1,000kg'))
})
