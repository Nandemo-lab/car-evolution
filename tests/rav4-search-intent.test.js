import test from 'node:test'
import assert from 'node:assert/strict'
import { newModelPages } from '../src/data/new-model-pages.js'
import comparison from '../src/data/comparisons/rav4-50-vs-60.js'

test('RAV4 search description identifies the compared grades and does not generalize their size to all variants', () => {
  const page = newModelPages['rav4-50-vs-60.html']
  assert.match(page.title, /50系と60系の違い.*サイズ/)
  assert.match(page.description, /HYBRID G（2019年）.*HEV Z（2025年）/)
  assert.match(page.description, /全長4,600mm・全幅1,855mmは同じ/)
  assert.match(page.description, /AdventureやPHEVは別仕様/)
  assert.match(comparison.answer.title, /回転半径も確認/)
  assert.ok(comparison.sources.some(source => source.href.includes('/car-RAV4/201904/')))
  assert.ok(comparison.sources.some(source => source.href.includes('/car-RAV4/202512/')))
})
