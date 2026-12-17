import test from 'node:test'
import assert from 'node:assert/strict'
import { access, readFile } from 'node:fs/promises'
import data from '../src/data/comparisons/n-box-jf3-vs-jf5.js'

test('JF3/JF5 comparison distinguishes standard FF examples from actual fit', () => {
  const facts = Object.fromEntries(data.dimensions.map(([label, left, right]) => [label, [left, right]]))
  assert.deepEqual(facts['全幅'], ['1,475 mm', '1,475 mm'])
  assert.deepEqual(facts['全高'], ['1,790 mm', '1,790 mm'])
  assert.equal(1800 - 1790, 10)
  assert.equal((1500 - 1475) / 2, 12.5)
  const note = data.used.find(item => item.title.includes('車庫の高さ'))
  assert.match(note.text, /高さ10mm、幅25mm（左右中央なら片側12\.5mm）/)
  assert.match(note.text, /適合とは判定しません/)
  assert.match(data.dimensionNote, /FF・標準車代表値/)
})

test('three-year purchase decision gives a labelled hypothetical worksheet, not a price prediction', () => {
  const note = data.used.find(item => item.title.includes('3年間'))
  assert.equal(30 - 8 - 2 * 3 - 15, 1)
  assert.match(note.text, /30－8－2×3－15＝1万円/)
  assert.match(note.text, /相場・公式値・予測ではなく計算例/)
  assert.match(note.text, /二重計上せず/)
  assert.match(note.text, /売却は複数の仮定/)
  assert.match(data.used.find(item => item.title.includes('中古の安全装備')).text, /非?装着|装備しない/)
  assert.equal(data.sources.length, 2)
  assert.ok(data.sources.every(source => source.href.startsWith('https://global.honda/jp/news/')))
})

test('decision guides link to existing independent used-car checks and estimate comparison', async () => {
  const paths = ['/n-box-jf3-used-check.html', '/n-box-jf5-used-check.html', '/used-car-estimate-compare.html']
  for (const path of paths) {
    assert.equal(data.links.filter(item => item.href === path).length, 1)
    await access(new URL('..' + path, import.meta.url))
  }
  assert.equal(new Set(data.links.map(x => x.href)).size, data.links.length)
  assert.ok(data.links.every(x => x.href.startsWith('/')))
})

test('search snippet matches the new used-purchase decision content', async () => {
  const config = await readFile(new URL('../vite.config.js', import.meta.url), 'utf8')
  const entry = config.split("'n-box-jf3-vs-jf5.html': {")[1].split('models:')[0]
  assert.match(entry, /見分け方・中古の選び方/)
  assert.match(entry, /代表FFの車幅は同じ1,475mm/)
  assert.match(entry, /3年間の総費用の計算例/)
})
