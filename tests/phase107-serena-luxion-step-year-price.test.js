import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

test('LUXION step type keeps a same-period price comparison before and after November', () => {
  const html = readFileSync(new URL('../serena-c28-2026-luxion-step-type-boarding.html', import.meta.url), 'utf8')
  assert.equal(5_209_600 - 4_998_400, 211_200)
  assert.equal(5_008_300 - 4_797_100, 211_200)
  assert.equal(5_209_600 - 5_008_300, 201_300)
  assert.equal(4_998_400 - 4_797_100, 201_300)
  assert.equal((html.match(/data-phase82-luxion-step-year/g) ?? []).length, 1)
  assert.match(html, /2026年2月発売時<\/th><td>4,998,400円<\/td><td>5,209,600円<\/td><td>211,200円/)
  assert.match(html, /2026年11月改定後<\/th><td>4,797,100円<\/td><td>5,008,300円<\/td><td>211,200円/)
  assert.match(html, /価格差をステップ単体の工賃や諸費用とは読み替えません/)
})
