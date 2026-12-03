import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { phase30Pages } from '../scripts/phase30-page-source.mjs'

test('Raize and Aqua LN0 advice keeps each manufacturer replacement condition separate', async () => {
  const raize = phase30Pages.find(page => page.slug === 'raize-a202-hybrid-gas-aux-battery-epb')
  const aqua = phase30Pages.find(page => page.slug === 'aqua-mxpk-auxiliary-battery-ln0-used-check')
  assert.ok(raize.answer.includes('LN0・35Ah'))
  assert.ok(raize.answer.includes('①規格、②容量、④排気の3条件'))
  assert.ok(aqua.answer.includes('LN0、20時間率39Ah'))
  assert.ok(aqua.answer.includes('四つの条件'))
  assert.ok(raize.sources.some(([, url]) => url === 'https://toyota.jp/faq/show/1154.html'))
  assert.ok(raize.sources.some(([, url]) => url === 'https://toyota.jp/faq/show/6346.html'))
  const html = await readFile(new URL('../raize-a202-hybrid-gas-aux-battery-epb.html', import.meta.url), 'utf8')
  for (const phrase of ['③CCA240Aは参考値', 'LN0・39Ah', 'aqua-mxpk-auxiliary-battery-ln0-used-check.html']) assert.ok(html.includes(phrase), phrase)
})
