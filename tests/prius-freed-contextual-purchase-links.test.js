import test from 'node:test'
import assert from 'node:assert/strict'
import prius from '../src/data/comparisons/prius-30-vs-50.js'
import freed from '../src/data/comparisons/freed-gen1-vs-gen2.js'
import {purchaseDecisionLinks} from '../src/comparison-next-links.js'

test('Prius generation comparison retains used guide and adds distinct estimate and sale decisions',()=>{
  assert.equal(prius.heading,'プリウス 30系と50系<br />3代目・4代目の違い')
  assert.equal(prius.links[0].href,'/prius-30-50-used-check.html')
  assert.deepEqual(prius.purchaseLinks.map(x=>x.href),['/used-car-estimate-repair-warranty-total.html','/trade-in-vs-separate-sale.html'])
  const html=purchaseDecisionLinks(prius)
  assert.match(html,/保証や点検費用/)
  assert.match(html,/残債清算/)
  for(const link of prius.purchaseLinks)assert(html.includes('href="'+link.href+'"'))
})
test('Freed gasoline comparison offers a clearly separate hybrid and quote decision',()=>{
  assert.equal(freed.heading,'フリード 初代と2代目<br />違い・見分け方')
  assert.equal(freed.links[0].href,'/freed-gb5-used-check.html')
  assert.deepEqual(freed.purchaseLinks.map(x=>x.href),['/freed-gb7-2016-idcd-vs-gt-2024-ehev-used.html','/used-car-estimate-repair-warranty-total.html'])
  const html=purchaseDecisionLinks(freed)
  assert.match(html,/初代・2代目のガソリンFF代表値/)
  assert.match(html,/2代目i-DCDと3代目e:HEV/)
})
test('new purchase shortcuts render text only, no duplicate related card destination or advertising data',()=>{
  for(const data of [prius,freed]){
    const cardPaths=new Set(data.links.map(x=>x.href))
    assert(data.purchaseLinks.every(x=>!cardPaths.has(x.href)))
    const html=purchaseDecisionLinks(data)
    assert.equal((html.match(/<a href="/g)||[]).length,2)
    assert.doesNotMatch(html,/https?:|<img|<script|data-partner|data-referral|data-managed-program|target=/)
  }
})
