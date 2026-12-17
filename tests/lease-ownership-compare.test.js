import test from 'node:test'
import assert from 'node:assert/strict'
import {compareLeaseOwnership} from '../src/lease-ownership-compare.js'
const base={months:60,purchaseOutflow:3200000,purchaseSeparateCosts:500000,resaleYen:1400000,leaseUpfront:100000,leaseMonthly:40000,leaseBonusTotal:200000,leaseSeparateCosts:120000,leaseReturnSettlement:80000,annualKm:12000,leaseTotalKmLimit:50000}
test('same-term cost accounts for buyer sale but no lease resale',()=>{
 const r=compareLeaseOwnership(base)
 assert.equal(r.purchaseGross,3700000)
 assert.equal(r.purchaseNet,2300000)
 assert.equal(r.leaseBase,2700000)
 assert.equal(r.leaseNet,2900000)
 assert.equal(r.difference,600000)
 assert.equal(r.purchaseMonthlyEquivalent,38333)
 assert.equal(r.leaseMonthlyEquivalent,48333)
 assert.equal(r.distance,60000)
 assert.equal(r.excessKm,10000)
})
test('unknown limit stays unknown and partial years are proportionate',()=>{
 const r=compareLeaseOwnership({...base,months:18,annualKm:12001,leaseTotalKmLimit:null})
 assert.equal(r.distance,18001.5)
 assert.equal(r.excessKm,null)
 assert.equal(compareLeaseOwnership({...base,leaseTotalKmLimit:65000}).excessKm,0)
})
test('return amount and buyout price are not inferred; missing costs reject',()=>{
 for(const patch of [{purchaseOutflow:0},{months:0},{months:60.5},{resaleYen:NaN},{leaseReturnSettlement:undefined},{leaseMonthly:-1},{annualKm:1.5},{leaseTotalKmLimit:undefined}]) assert.throws(()=>compareLeaseOwnership({...base,...patch}),RangeError)
 const r=compareLeaseOwnership({...base,leaseReturnSettlement:0,leaseBonusTotal:0})
 assert.equal(r.leaseNet,2620000)
})
test('signed difference allows a cheaper lease instead of forcing purchase advice',()=>{
 const r=compareLeaseOwnership({...base,leaseMonthly:20000})
 assert.equal(r.difference,-600000)
})
