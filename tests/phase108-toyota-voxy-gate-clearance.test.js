import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { phase30Pages } from '../scripts/phase30-page-source.mjs'

test('Voxy gate guide keeps outer roof clearance separate from inner trim and rear swing', async () => {
  const page = phase30Pages.find(item => item.slug === 'voxy-90-rear-gate-1045-wall-2100-roof')
  assert.ok(page.sources.some(([, url]) => url === 'https://toyota.jp/faq/show/7058.html'))
  assert.ok(page.sources.some(([, url]) => url === 'https://toyota.jp/faq/show/7056.html'))
  const html = await readFile(new URL('../voxy-90-rear-gate-1045-wall-2100-roof.html', import.meta.url), 'utf8')
  for (const phrase of ['約1045mm', '約2100mm', '約2130mm', '約1830/1860mm', 'リヤスポイラーを測った値', '天井に必要な高さを後者で代用できません']) {
    assert.ok(html.includes(phrase), phrase)
  }
})
