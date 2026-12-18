import {test} from 'node:test'
import assert from 'node:assert/strict'
import noah from '../src/data/comparisons/noah-80-vs-90.js'
import { comparisonNextLinks,purchaseDecisionLinks } from '../src/comparison-next-links.js'
import nbox from '../src/data/comparisons/n-box-jf1-zenki-kouki.js'

test('high-intent Noah and N-BOX comparison routes keep relevant next decisions separate from advertising',()=>{
 const cases=[[noah,['/parking-clearance.html','/noah-80-2019-x-gas-eight-vs-hybrid-x-seven-family-cash.html','/noah-voxy-90-used-check.html']], [nbox,['/nbox-jf1-2015-turbo-slide-rear-seat-used.html','/used-car-estimate-repair-warranty-total.html']]]
 for(const [data,targets] of cases){
   assert.equal(data.links.length,3)
   assert.equal((purchaseDecisionLinks(data).match(/<a /g)||[]).length,targets.length)
   assert.deepEqual(data.purchaseLinks.map(x=>x.href),targets)
   assert.doesNotMatch(purchaseDecisionLinks(data),/<img|onclick|https?:/)
   assert.ok(data.links.some(x=>x.href===data.historyHref))
   assert.equal(new Set(data.purchaseLinks.map(x=>x.href)).size,data.purchaseLinks.length)
   for(const target of targets){
     const link=data.purchaseLinks.find(x=>x.href===target)
     assert.ok(link&&link.title&&link.text,target)
     assert.ok(purchaseDecisionLinks(data).includes('href="'+target+'"'),target)
     assert.match(link.href,/^\/[a-z0-9-]+\.html$/)
     assert.doesNotMatch(link.href,/\?|#|https?:/)
   }
 }
 assert.match(noah.purchaseLinks.find(x=>x.href.includes('family-cash')).text,/8席が必要か/)
 assert.match(noah.purchaseLinks.find(x=>x.href==='/parking-clearance.html').text,/公式の車体全幅.*自分で測った.*ミラー.*ドア開閉.*実車/)
 assert.match(nbox.purchaseLinks.find(x=>x.href.includes('turbo-slide')).text,/別の条件/)
})

test('new plain text links cannot displace existing generation navigation or accept external URLs',()=>{
 assert.match(comparisonNextLinks(noah),/href="\/cars\/noah\.html"/)
 assert.throws(()=>purchaseDecisionLinks({...noah,purchaseLinks:[{href:'https://example.test',title:'x',text:'x'}]}),/Invalid/)
 assert.equal(purchaseDecisionLinks({...noah,purchaseLinks:[]}), '')
})
