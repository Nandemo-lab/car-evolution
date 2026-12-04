import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs, parseComparisonQuery } from '../src/compare-selection.js'
import voxy from '../src/cars/voxy.js'

test('2022 Voxy S-G seat decision separates launch MSRP from used-car cost', async () => {
  const html = await readFile(new URL('../voxy-90-grade-seats-check.html', import.meta.url), 'utf8')
  const section = html.match(/<section data-voxy-2022-sg-seat-price>([\s\S]*?)<\/section>/)?.[1]
  assert.ok(section)
  assert.match(section, /7人乗りと8人乗りを固定/)
  assert.match(section, /当時の税込メーカー希望小売価格はいずれも3,090,000円/)
  assert.match(section, /中古車の支払総額が同じことは別/)
  assert.match(section, /archive\/voxy\/2022-01\/pdf\/voxy_main_s_202201_202504\.pdf#page=3/)
  const href = section.match(/href="(\/choose-two-vehicles\.html\?[^\"]+)"/)?.[1]
  assert.ok(href)
  const params = new URL(href.replaceAll('&amp;', '&'), 'https://carvista.jp').searchParams
  const restored = parseComparisonQuery(params, [{ ...voxy, slug: 'voxy' }])
  assert.deepEqual(restored?.map(item => item.specId), ['representative', '2022-gas-sg-8-ff'])
  const rows = availableComparisonSpecs('voxy', 3)
  assert.deepEqual(restored.map(item => rows.find(row => row.id === item.specId)?.seats), [7, 8])
})
