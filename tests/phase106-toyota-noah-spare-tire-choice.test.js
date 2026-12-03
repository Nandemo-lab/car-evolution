import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { phase30Pages } from '../scripts/phase30-page-source.mjs'

test('Noah 90 spare tire guide distinguishes kit exclusion from one-tire tread repair limits', async () => {
  const page = phase30Pages.find(item => item.slug === 'noah-90-2022-spare-tire-vs-repair-kit-option')
  assert.ok(page.answer.includes('パンク応急修理キットが付かず'))
  assert.ok(page.sources.some(([, url]) => url === 'https://toyota.jp/faq/show/4730.html'))
  const html = await readFile(new URL('../noah-90-2022-spare-tire-vs-repair-kit-option.html', import.meta.url), 'utf8')
  for (const phrase of ['トレッド部', 'タイヤ1本分だけ', '複数本のパンク', 'ロードサービスの搬送条件', 'faq/show/4730.html']) {
    assert.ok(html.includes(phrase), phrase)
  }
})
