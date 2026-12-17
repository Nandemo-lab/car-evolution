import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {fundingGuideSection,fundingGuideScript} from '../src/funding-decision-guide-html.js'
test('generated funding components are scoped to two existing guides and present exactly once',async()=>{
 for(const [slug,form,script] of [
  ['car-loan-three-five-ten-year-ownership','data-balloon-loan-form','balloon-loan-compare-page'],
  ['car-tax-insurance-maintenance-budget','data-lease-ownership-form','lease-ownership-compare-page']
 ]){
  const html=await readFile(new URL('../'+slug+'.html',import.meta.url),'utf8')
  const section=fundingGuideSection(slug)
  assert.ok(section.includes(form))
  assert.equal(html.split(section).length,2)
  assert.ok(fundingGuideScript(slug).includes('/src/'+script+'.js'))
  assert.equal(html.split(fundingGuideScript(slug)).length,2)
 }
 for(const slug of ['hybrid-purchase-gap-total-ownership','constructor','__proto__','unknown']){
  assert.equal(fundingGuideSection(slug),'')
  assert.equal(fundingGuideScript(slug),'')
 }
})
