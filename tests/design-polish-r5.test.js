import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {applyDesignPolish} from '../scripts/design-polish-r5.mjs'
import {comparisonSplitForKey} from '../src/car-detail-design-r5.js'
import {compareBalloonLoan} from '../src/balloon-loan-compare.js'
const read = p => readFileSync(new URL('../'+p,import.meta.url),'utf8')
const links=html=>[...html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>/g)].map(m=>m[1])
const figures=html=>[...html.matchAll(/<figure class="guide-visual">[\s\S]*?<\/figure>/g)].map(m=>m[0])
for(const path of ['voxy90-serena-c28-family-compare.html','car-loan-three-five-ten-year-ownership.html']){
 test(path+' retains every original image, caption, link and form',()=>{
  const before=read(path),r=applyDesignPolish(before,'/'+path)
  assert.equal(r.changed,true)
  assert.deepEqual(figures(r.html),figures(before))
  let last=-1
  for(const link of links(before)){last=links(r.html).indexOf(link,last+1);assert.notEqual(last,-1,link)}
  assert.deepEqual(r.html.match(/<form\b[\s\S]*?<\/form>/g),before.match(/<form\b[\s\S]*?<\/form>/g))
  assert.equal(applyDesignPolish(r.html,'/'+path).html,r.html)
 })
}
test('exact 27 protected paths and all unrelated routes are untouched by the editorial transform',()=>{
 const html=read('voxy90-serena-c28-family-compare.html')
 const locks=JSON.parse(read('docs/operations/ux-20261222/locked-preview-manifest.json'))
 assert.equal(locks.length,27)
 for(const {path} of locks)assert.equal(applyDesignPolish(html,path).html,html)
 assert.equal(applyDesignPolish(html,'/').html,html)
})
test('comparison slider supports all arrow keys, bounds, Home/End and ignores unrelated keys',()=>{
 for(const [k,v,out] of [['ArrowRight',98,100],['ArrowLeft',3,0],['ArrowUp',50,55],['ArrowDown',50,45],['Home',50,0],['End',50,100],['Tab',50,null]])assert.equal(comparisonSplitForKey(k,v),out)
})
test('example conditions use the existing unchanged calculation engine',()=>{
 const r=compareBalloonLoan({price:3500000,down:500000,months:60,ordinaryRate:3,balloonRate:4,balloon:1200000,ordinaryFees:0,balloonFees:0,salePrice:1500000,returnSettlement:0})
 assert.equal(r.principal,3000000)
 assert.equal(r.months,60)
 assert.equal(r.balloon.finalPayment,1200000)
 assert.equal(r.paymentDifference,r.ordinary.regularPayment-r.balloon.regularPayment)
 assert.throws(()=>compareBalloonLoan({price:100,down:0,months:60,ordinaryRate:3,balloonRate:4,balloon:100,ordinaryFees:0,balloonFees:0,salePrice:0,returnSettlement:0}))
})
