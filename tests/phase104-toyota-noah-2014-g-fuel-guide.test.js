import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase30Pages } from '../scripts/phase30-page-source.mjs'

test('2014 Noah G enriches its existing row and keeps 2019 matching physical values from becoming a duplicate', () => {
  const rows = availableComparisonSpecs('noah', 2)
  const g = rows.find(row => row.id === '2014-hybrid-g-ff')
  assert.equal(g.source, 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-NOAH/201402/10086720/')
  assert.deepEqual(g.fuelEconomy, { cycle: 'JC08', kmPerL: 23.8 })
  assert.equal(rows.filter(row => row.source === g.source).length, 1)
  assert.equal(rows.filter(row => row.source?.endsWith('/201402/10086721/')).length, 0)
})

test('2014 Noah X and G guide separates identical JC08 and body from equipment and garage risk', async () => {
  const page = phase30Pages.find(item => item.slug === 'noah-80-2014-hybrid-x-vs-g-seven-ff')
  assert.ok(page.sources.some(([, url]) => url.endsWith('/201402/10086721/')))
  assert.ok(page.sources.some(([, url]) => url.endsWith('/201402/10086720/')))
  const html = await readFile(new URL('../noah-80-2014-hybrid-x-vs-g-seven-ff.html', import.meta.url), 'utf8')
  for (const phrase of ['1610kg', '1620kg', 'JC08燃費23.8km/L', '4695×1695×1825mm', 'クルーズコントロール', 'フロントフォグランプ', '1850mm', '入庫を保証しません']) {
    assert.ok(html.includes(phrase), phrase)
  }
})
