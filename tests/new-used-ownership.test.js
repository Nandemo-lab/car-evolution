import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { compareNewUsedOwnership } from '../src/new-used-ownership.js'

const example = {
  years: '5', newPurchaseYen: '3000000', newExtraYen: '0', newAnnualYen: '150000',
  newFinanceYen: '100000', newResaleYen: '1800000', newSaleFeesYen: '0', usedPurchaseYen: '2000000',
  usedExtraYen: '200000', usedAnnualYen: '200000', usedFinanceYen: '80000', usedResaleYen: '800000', usedSaleFeesYen: '0',
}

test('same term, separate interest and one resale subtraction can reverse the purchase-only ranking', () => {
  const result = compareNewUsedOwnership(example)
  assert.equal(result.purchaseDifferenceYen, 1000000)
  assert.equal(result.newer.purchaseLessResaleYen, 1200000)
  assert.equal(result.newer.runningForTermYen, 750000)
  assert.equal(result.newer.totalYen, 2050000)
  assert.equal(result.used.totalYen, 2480000)
  assert.equal(result.differenceYen, -430000)
  assert.equal(result.resaleDifferenceYen, 1000000)
})

test('one-yen changes to a quote or resale survive, no integer rounding or extra principal', () => {
  const oneYen = compareNewUsedOwnership({ ...example, newFinanceYen: '100001', usedResaleYen: '800001' })
  assert.equal(oneYen.newer.totalYen, 2050001)
  assert.equal(oneYen.used.totalYen, 2479999)
  assert.equal(oneYen.differenceYen, -429998)
})

test('sale cost is added once after gross resale, while a net proceeds input needs a zero sale fee', () => {
  const gross = compareNewUsedOwnership({ ...example, newSaleFeesYen: '50000', usedSaleFeesYen: '100000' })
  const net = compareNewUsedOwnership({ ...example, newResaleYen: '1750000', newSaleFeesYen: '0',
    usedResaleYen: '700000', usedSaleFeesYen: '0' })
  assert.equal(gross.newer.resaleNetYen, 1750000)
  assert.equal(gross.used.resaleNetYen, 700000)
  assert.equal(gross.newer.totalYen, net.newer.totalYen)
  assert.equal(gross.used.totalYen, net.used.totalYen)
  assert.equal(gross.differenceYen, net.differenceYen)
  assert.throws(() => compareNewUsedOwnership({ ...example, newSaleFeesYen: '' }), /売却時/)
})

test('unknown fields, invalid duration, and oversized amounts cannot silently become zero', () => {
  for (const years of ['', '0', '11', '3.5', '-1', 'NaN']) {
    assert.throws(() => compareNewUsedOwnership({ ...example, years }), RangeError)
  }
  for (const value of ['', '-1', '1.5', 'Infinity', '100000001']) {
    assert.throws(() => compareNewUsedOwnership({ ...example, usedFinanceYen: value }), RangeError)
  }
  assert.throws(() => compareNewUsedOwnership({ ...example, newResaleYen: undefined }), RangeError)
})

test('page requires matching ownership horizon and no double counting before showing a result', () => {
  const html = readFileSync(new URL('../new-vs-used-ownership-cost.html', import.meta.url), 'utf8')
  for (const field of ['years', 'newPurchaseYen', 'newExtraYen', 'newAnnualYen', 'newFinanceYen',
    'newResaleYen', 'newSaleFeesYen', 'usedPurchaseYen', 'usedExtraYen', 'usedAnnualYen', 'usedFinanceYen', 'usedResaleYen', 'usedSaleFeesYen']) {
    assert.match(html, new RegExp(`name="${field}"[^>]*required`))
  }
  assert.match(html, /name="noDuplicates"[^>]*required/)
  assert.match(html, /name="sameTerm"[^>]*required/)
  assert.match(html, /205万円/)
  assert.match(html, /248万円/)
  assert.match(html, /差引負担額/)
})

test('gross resale break-even is exact to the yen and no missing sale fee is assumed zero', () => {
 const r=compareNewUsedOwnership(example)
 assert.equal(r.newBreakEvenResaleYen,1370000)
 assert.equal(r.usedBreakEvenResaleYen,1230000)
 assert.equal(compareNewUsedOwnership({...example,newResaleYen:String(r.newBreakEvenResaleYen)}).differenceYen,0)
 assert.equal(compareNewUsedOwnership({...example,newResaleYen:String(r.newBreakEvenResaleYen-1)}).differenceYen,1)
 assert.equal(compareNewUsedOwnership({...example,usedResaleYen:String(r.usedBreakEvenResaleYen)}).differenceYen,0)
 const zero=compareNewUsedOwnership({...example,newPurchaseYen:'1000000'})
 assert.ok(zero.newBreakEvenResaleYen<0)
 assert.throws(()=>compareNewUsedOwnership({...example,newSaleFeesYen:undefined}),/売却時/)
 const fee=compareNewUsedOwnership({...example,newSaleFeesYen:'50000'})
 assert.equal(fee.newBreakEvenResaleYen,1420000)
})

test('annual cost boundaries fix other terms and handle integer thresholds without claiming a fractional tie',()=>{
  const result=compareNewUsedOwnership(example)
  assert.deepEqual(result.newAnnualBoundary,{status:'bounded',maxAnnualYen:236000,equalAnnualYen:236000})
  assert.deepEqual(result.usedAnnualBoundary,{status:'bounded',maxAnnualYen:114000,equalAnnualYen:114000})
  assert.equal(compareNewUsedOwnership({...example,newAnnualYen:'236000'}).differenceYen,0)
  assert.equal(compareNewUsedOwnership({...example,newAnnualYen:'236001'}).differenceYen,5)
  const fractional={...example,usedFinanceYen:'80001'}
  assert.deepEqual(compareNewUsedOwnership(fractional).newAnnualBoundary,{status:'bounded',maxAnnualYen:236000,equalAnnualYen:null})
  assert.equal(compareNewUsedOwnership({...fractional,newAnnualYen:'236000'}).differenceYen,-1)
  assert.equal(compareNewUsedOwnership({...fractional,newAnnualYen:'236001'}).differenceYen,4)
  assert.equal(compareNewUsedOwnership({...example,newPurchaseYen:'90000000'}).newAnnualBoundary.status,'costlier-even-at-zero')
  assert.equal(compareNewUsedOwnership({...example,usedAnnualYen:'100000000',usedPurchaseYen:'100000000'}).newAnnualBoundary.status,'within-entire-input-range')
  const html=readFileSync(new URL('../new-vs-used-ownership-cost.html',import.meta.url),'utf8')
  assert.match(html,/23万6,000円/)
  assert.match(html,/11万4,000円/)
})


test('one-off cost boundary uses the actual lower-cost candidate and never changes base totals', () => {
  const original = compareNewUsedOwnership(example)
  assert.deepEqual(original.oneOffBoundary, {lower:'new',tieYen:430000})
  const alternate = {...example, usedResaleYen:'1400000'}
  const result = compareNewUsedOwnership(alternate)
  assert.equal(result.newer.totalYen,2050000)
  assert.equal(result.used.totalYen,1880000)
  assert.deepEqual(result.oneOffBoundary,{lower:'used',tieYen:170000})
  assert.deepEqual(compareNewUsedOwnership({...alternate,usedExtraYen:'370000'}).oneOffBoundary,{lower:null,tieYen:0})
  assert.deepEqual(compareNewUsedOwnership({...alternate,usedExtraYen:'370001'}).oneOffBoundary,{lower:'new',tieYen:1})
})
