import test from 'node:test'
import assert from 'node:assert/strict'
import { compareBalloonLoan } from '../src/balloon-loan-compare.js'
const base={price:3500000,down:500000,months:60,ordinaryRate:0,balloonRate:0,balloon:1200000,ordinaryFees:10000,balloonFees:20000,salePrice:1300000,returnSettlement:50000}
test('zero rate isolates the final balloon and separate return vs sale',()=>{
  const r=compareBalloonLoan(base)
  assert.equal(r.principal,3000000)
  assert.equal(r.ordinary.regularPayment,50000)
  assert.equal(r.ordinary.netAfterSale,2210000)
  assert.equal(r.balloon.regularPayment,30508)
  assert.equal(r.balloon.finalPayment,1200000)
  assert.equal(r.balloon.outflowIfBought,3520000)
  assert.equal(r.balloon.netIfBoughtAndSold,2220000)
  assert.equal(r.balloon.outflowIfReturned,2370000)
})
test('interest is charged on outstanding balloon as well as amortizing principal',()=>{
  const r=compareBalloonLoan({...base,ordinaryRate:3,balloonRate:3})
  assert.ok(r.balloon.regularPayment<r.ordinary.regularPayment)
  assert.ok(r.balloon.interest>r.ordinary.interest)
  assert.ok(r.balloon.outflowIfBought>r.ordinary.outflow)
})
test('strict unknown, impossible, or fractional-yen inputs do not turn into zero',()=>{
  for(const patch of [{price:0},{down:3500000},{months:1},{months:60.5},{balloon:3000000},{balloon:0},{salePrice:2000.5},{returnSettlement:NaN},{balloonRate:-0.1},{ordinaryRate:'0'},{ordinaryRate:Infinity}]) assert.throws(()=>compareBalloonLoan({...base,...patch}),RangeError)
})

test('rounded zero yen monthly balloon payment cannot represent a yen-based schedule',()=>{
  assert.throws(()=>compareBalloonLoan({...base,price:17901,down:0,months:180,balloon:17900}),RangeError)
})
