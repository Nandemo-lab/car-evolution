import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import tanto from '../src/data/comparisons/tanto-la600s-zenki-kouki.js'
import noah from '../src/data/comparisons/noah-80-vs-90.js'
import roomy from '../src/cars/roomy.js'
import elgrand from '../src/cars/elgrand.js'
import {selectQuickGuideContent,staticQuickGuide} from '../src/static-quick-guide.js'
import {purchaseDecisionLinks} from '../src/comparison-next-links.js'
const read=p=>JSON.parse(readFileSync(new URL('../'+p,import.meta.url)))
const data=read('docs/operations/seo-growth-27-lock-review-20261220.json')
const held=new Set(read('docs/operations/phase-v-1018-night-fixed-selection.json').deferred)
test('27 recorded opportunities remain locked; 4 distinct measured expansion pages',()=>{
 assert.equal(data.lockReview.length,27);assert.equal(new Set(data.lockReview.map(x=>x.path)).size,27)
 assert(data.lockReview.every(x=>x.status==='observe-no-repeat-edit'&&x.lockBasis&&x.impressions>=100&&x.averagePosition>=4&&x.averagePosition<=20&&x.ctrPercent<2))
 assert.equal(data.relatedExpandedPages.length,4)
 for(const p of data.relatedExpandedPages)assert(!data.lockReview.some(x=>x.path===p.path)&&!held.has(p.path))
})
test('Tanto uses explicit hypothetical inclusive quotes and two editorial routes without ads',()=>{
 assert(tanto.used.some(x=>x.text.includes('58万円＋見積外の必要整備8万円＝66万円')&&x.text.includes('64万円＋見積外の必要整備1万円＝65万円')&&x.text.includes('実勢相場・故障予測ではありません')))
 assert.deepEqual(tanto.purchaseLinks.map(x=>x.href),['/used-car-estimate-repair-warranty-total.html','/inspection-before-replacement-repair-or-sell.html'])
 const html=purchaseDecisionLinks(tanto);assert.equal((html.match(/<a /g)||[]).length,2);assert.doesNotMatch(html,/px\.a8\.net|<img|data-affiliate|onclick/)
})
test('Noah separates common trade-in from price and funding gap without losing current routes',()=>{
 assert(noah.used.some(x=>x.text.includes('140万円対220万円で差80万円')&&x.text.includes('売却入金が納車後')))
 assert.equal(noah.purchaseLinks.length,3);assert.equal((purchaseDecisionLinks(noah).match(/<a /g)||[]).length,3)
})
test('Roomy and Elgrand show example costs without presenting prices as official values; preserve unique internal routes',()=>{
 assert(roomy.quickGuide.items.some(x=>x.text.includes('117万円と116万円')&&x.text.includes('実売価格ではなく判断例')))
 assert(elgrand.quickGuide.items.some(x=>x.text.includes('125万円で同額')&&x.text.includes('実勢価格ではありません')))
 assert(roomy.quickGuide.links.some(x=>x.href==='/car-tax-insurance-maintenance-budget.html'))
 assert(elgrand.quickGuide.links.some(x=>x.href==='/trade-in-vs-separate-sale.html'))
 for (const car of [roomy,elgrand]) {const a=car.quickGuide.links.map(x=>x.href);assert.equal(new Set(a).size,a.length);assert(a.every(x=>!held.has(x)&&/^\/[a-z0-9/-]+\.html$/.test(x)))}
})

test('all three Elgrand routes survive both quick guide renderer limits; Roomy still shows both',()=>{
 for(const car of [roomy,elgrand]){
  const picked=selectQuickGuideContent(car.quickGuide)
  assert.deepEqual(picked.links,car.quickGuide.links)
  const html=staticQuickGuide(car)
  for(const row of car.quickGuide.links)assert(html.includes('href="'+row.href+'"'))
 }
 assert.equal(selectQuickGuideContent(elgrand.quickGuide).links.length,3)
})
