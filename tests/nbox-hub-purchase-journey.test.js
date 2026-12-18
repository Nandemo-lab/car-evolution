import {test} from 'node:test'
import assert from 'node:assert/strict'
import nbox from '../src/cars/n-box.js'
test('N-BOX hub preserves three generations and official references while explaining the purchase order',()=>{
  assert.deepEqual(nbox.generations.map(row=>row.code),['JF1/JF2','JF3/JF4','JF5/JF6'])
  assert.equal(nbox.defaultIndex,2)
  assert(nbox.references.items.length===10)
  assert.match(nbox.seo.title,/歴代比較.*中古車選び/)
  assert.match(nbox.seo.description,/JF1\/JF2.*JF3\/JF4.*JF5\/JF6/)
  assert.match(nbox.quickGuide.intro,/車検証で世代・FF／4WDを確定.*現車|車検証で世代・FF／4WDを確定.*実車/)
  assert.match(nbox.quickGuide.intro,/支払総額にまだ含まれていない整備・保証費だけを加算/)
  assert.deepEqual(nbox.quickGuide.links.slice(0,4).map(row=>row.href),['/n-box-jf1-vs-jf3.html','/n-box-jf1-zenki-kouki.html','/n-box-model-code-years.html','/used-car-estimate-repair-warranty-total.html'])
  assert.deepEqual(nbox.comparisonFollowups.map(x=>x.href),['/n-box-model-code-years.html','/used-car-estimate-repair-warranty-total.html'])
  assert(nbox.guides.some(row=>row.href==='/n-box-jf1-vs-jf3.html'))
  assert(nbox.guides.some(row=>row.href==='/n-box-jf1-zenki-kouki.html'))
  assert(nbox.quickGuide.items.some(row=>/タイプ別メーカーオプション/.test(row.text)))
})
