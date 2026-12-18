import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { affiliateDestinations } from '../src/affiliate.js'

const page = name => readFileSync(new URL(`../${name}.html`, import.meta.url), 'utf8')

test('public trust pages explain the actual ad state and link to a correction route', () => {
  const about = page('about')
  const privacy = page('privacy')
  const editorial = page('editorial-policy')
  const contact = page('contact')
  assert.equal(affiliateDestinations.valuation.enabled, true)
  assert.equal(affiliateDestinations.usedCarSearch.enabled, false)
  assert.match(privacy, /A8\.netを通じた中古車検索（ガリバー）、車の売却査定（カーネクスト）、自動車保険見積り（インズウェブ）/)
  assert.match(privacy, /忍者AdMaxの広告枠も停止/)
  assert.match(editorial, /正式広告コードが確認できない案件は表示しません/)
  assert.match(about, /href="\/contact\.html"/)
  assert.match(about, /href="\/editorial-policy\.html#corrections"/)
  assert.match(editorial, /id="corrections"/)
  assert.match(contact, /href="\/editorial-policy\.html#corrections"/)
})
