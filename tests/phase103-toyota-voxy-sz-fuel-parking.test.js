import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { phase30Pages } from '../scripts/phase30-page-source.mjs'

test('2022 Voxy S-Z comparison retains exact grade WLTC and labels hypothetical costs', async () => {
  const guide = phase30Pages.find(page => page.slug === 'voxy-90-2022-hybrid-sz-ff-efour-1900-garage')
  assert.ok(guide)
  assert.ok(guide.answer.includes('FF 23.0km/L、E-Four 22.0km/L'))
  assert.ok(!guide.answer.includes('21.9'))
  assert.ok(guide.sources.some(([, url]) => url.endsWith('/voxy_main_s_202201_202504.pdf')))

  const annual = fuel => 10000 / fuel * 170
  assert.equal(Math.round(annual(23)), 73913)
  assert.equal(Math.round(annual(22)), 77273)
  assert.equal(Math.round(annual(22) - annual(23)), 3360)

  const html = await readFile(new URL('../voxy-90-2022-hybrid-sz-ff-efour-1900-garage.html', import.meta.url), 'utf8')
  for (const phrase of ['FF 23.0km/L、E-Four 22.0km/L', '約3360円', '月5000円', '年6万円', '実際の燃料代ではありません']) {
    assert.ok(html.includes(phrase), phrase)
  }
})
