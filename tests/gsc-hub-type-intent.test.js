import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import nbox from '../src/cars/n-box.js'
import vezel from '../src/cars/vezel.js'
import sienta from '../src/cars/sienta.js'
const obs=JSON.parse(readFileSync(new URL('../docs/operations/gsc-hub-intent-20261218.json',import.meta.url)))
test('exact page-filter query evidence remains a partial observation, not a claimed uplift',()=>{
  assert.equal(obs.from,'2026-11-19');assert.equal(obs.through,'2026-12-16')
  assert.deepEqual(obs.pages.map(p=>[p.path,p.clicks,p.impressions]),[['/cars/n-box.html',5,541],['/cars/vezel.html',10,545],['/cars/sienta.html',8,455]])
  assert(obs.pages.every(p=>p.examples.length===10&&p.examples.every(q=>q.clicks>=0&&q.impressions>=q.clicks)))
  assert.match(obs.note,/No uplift claim/)
})
test('N-BOX real JF1/JF3 demand preserves the generation decision and cost path',()=>{
  assert.match(nbox.seo.title,/JF1とJF3の違い/)
  assert.match(nbox.quickGuide.intro,/JF1とJF2の違いは同じ初代のFF／4WD/)
  assert.deepEqual(nbox.quickGuide.links.slice(0,4).map(x=>x.href),['/n-box-jf1-vs-jf3.html','/n-box-jf1-zenki-kouki.html','/n-box-model-code-years.html','/used-car-estimate-repair-warranty-total.html'])
  assert.deepEqual(nbox.comparisonFollowups.map(x=>x.href),['/n-box-model-code-years.html','/used-car-estimate-repair-warranty-total.html'])
})
test('VEZEL prioritizes RV3/RV4 gasoline and RV5/RV6 HEV without changing purchase-guidance links',()=>{
  assert.match(vezel.seo.title,/RV3\/RV4・RV5\/RV6/)
  assert.match(vezel.quickGuide.items[0].text,/RV3＝2代目ガソリンFF、RV4＝同4WD。RV5＝2代目e:HEV FF、RV6＝同4WD/)
  assert.deepEqual(vezel.comparisonFollowups.map(x=>x.href),['/vezel-rv-2021-ehev-x-ff-vs-4wd.html','/vezel-2026-ehev-x-vs-z-grade.html'])
})
test('SIENTA type answer separates powertrain, drive and seat count; prior two purchase links stay first',()=>{
  assert.match(sienta.quickGuide.intro,/MXPC10Gはガソリン2WD、MXPL10Gはハイブリッド2WD、MXPL15GはハイブリッドE-Four/)
  assert.match(sienta.quickGuide.intro,/型式だけでは5人・7人乗りやグレードは確定しません/)
  assert.deepEqual(sienta.quickGuide.links.slice(0,2).map(x=>x.href),['/sienta-2025-z-efour-five-vs-seven-cargo.html','/sienta-10-gas-vs-hybrid-choice.html'])
  assert.deepEqual(sienta.comparisonFollowups.map(x=>x.href),['/sienta-10-model-codes.html','/sienta-gen1-vs-gen2.html'])
})
