import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { phase30Pages } from '../scripts/phase30-page-source.mjs'

test('Sienta 10 garage guide distinguishes body, normal antenna, folded antenna, gate roof and rear wall', async () => {
  const page = phase30Pages.find(item => item.slug === 'sienta-10-pole-antenna-1750-garage')
  assert.deepEqual(page.sources.map(([, url]) => url), [
    'https://toyota.jp/faq/show/8427.html',
    'https://toyota.jp/faq/show/8425.html',
  ])
  const html = await readFile(new URL('../sienta-10-pole-antenna-1750-garage.html', import.meta.url), 'utf8')
  for (const phrase of ['1695/1715mm', '1785/1805mm', '1705mm', '1725mm', '1960/1975mm', '1815mm', '1830mm', '約880mm', '入庫可能と保証できません']) {
    assert.ok(html.includes(phrase), phrase)
  }
  const prior = phase30Pages.find(item => item.slug === 'sienta-10-five-seven-505-565-loading-floor')
  assert.ok(prior.links.some(([, href]) => href === '/sienta-10-pole-antenna-1750-garage.html'))
})
