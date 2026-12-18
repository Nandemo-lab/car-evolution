import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const html=readFileSync(new URL('../voxy-90-gas-vs-hybrid-choice.html',import.meta.url),'utf8')
const e=JSON.parse(readFileSync(new URL('../docs/operations/gsc-voxy-90-fuel-choice-20261219.json',import.meta.url),'utf8'))
test('one early user-visible link reaches the existing unique calculator heading without adding an ad',()=>{
  const answer=html.match(/<section class="guide-answer">[\s\S]*?<\/section>/)?.[0]
  assert.match(answer,/href="#voxy-fuel-title">自分の見積額・保有年数で購入・維持・売却費を比較する/)
  assert.equal((html.match(/id="voxy-fuel-title"/g)||[]).length,1)
  assert.equal((html.match(/data-ownership-calculator/g)||[]).length,1)
  assert.match(html,/<section class="voxy-fuel-choice" data-ownership-section aria-labelledby="voxy-fuel-title"><h2 id="voxy-fuel-title">/)
  assert.equal(e.pageTotals.impressions,107);assert.equal(e.pageTotals.clicks,0)
})
