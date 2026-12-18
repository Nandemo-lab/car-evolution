import {test} from 'node:test'
import assert from 'node:assert/strict'
import crv from '../src/cars/cr-v.js'
test('CR-V RS5 and RS6 answer early with exact grade, official launch price and comparison links',()=>{
  assert.equal(crv.quickGuide.items.length,3);assert.equal(crv.quickGuide.links.length,2)
  assert.match(crv.quickGuide.intro,/6AA-RS5.*FF.*6AA-RS6.*4WD.*通常のRSとBLACK EDITION.*5人/)
  assert.match(crv.quickGuide.items[0].text,/5,122,700円.*5,392,200円.*269,500円差/)
  assert.match(crv.quickGuide.items[1].text,/5,779,400円.*387,200円.*Honda SENSING 360/)
  assert.match(crv.quickGuide.items[2].text,/現在の実際の支払額ではなく/)
  assert(crv.references.items.some(r=>r.url.includes('4260226-cr-v.html')))
  assert.equal(crv.quickGuide.links[0].href,'/crv-rs-harrier80-2026-family-choice.html')
  assert.equal(crv.seo.title,'CR-V歴代・型式｜初代RDから2026年新型RS5・RS6まで | CarVista')
})
