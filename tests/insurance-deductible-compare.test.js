import test from 'node:test'
import assert from 'node:assert/strict'
import { compareInsuranceDeductibles, insuranceRepairThreshold } from '../src/insurance-deductible-compare.js'

test('two written quotes can reverse their first-year cash order under one covered repair', () => {
  const actual = compareInsuranceDeductibles({ premiumAYen: 70000, deductibleAYen: 50000,
    premiumBYen: 50000, deductibleBYen: 100000, repairYen: 200000 })
  assert.deepEqual(actual.a, { noClaimYen: 70000, ownRepairYen: 50000, firstCoveredRepairYen: 120000 })
  assert.deepEqual(actual.b, { noClaimYen: 50000, ownRepairYen: 100000, firstCoveredRepairYen: 150000 })
  assert.equal(actual.noClaimDifferenceYen, 20000)
  assert.equal(actual.firstCoveredRepairDifferenceYen, -30000)
})

test('repair below both deductibles is wholly self-funded, and a blank quote is not zero', () => {
  const actual = compareInsuranceDeductibles({ premiumAYen: 70000, deductibleAYen: 50000,
    premiumBYen: 50000, deductibleBYen: 100000, repairYen: 30000 })
  assert.equal(actual.a.ownRepairYen, 30000)
  assert.equal(actual.b.ownRepairYen, 30000)
  assert.throws(() => compareInsuranceDeductibles({ premiumAYen: '', deductibleAYen: 0,
    premiumBYen: 50000, deductibleBYen: 100000, repairYen: 30000 }), RangeError)
  assert.throws(() => compareInsuranceDeductibles({ premiumAYen: 70000, deductibleAYen: 0,
    premiumBYen: 50000, deductibleBYen: 100000, repairYen: 30000.5 }), RangeError)
})

test('cash available at repair is tested against deductible, without charging annual premium twice', () => {
  const quote = { premiumAYen: 70000, deductibleAYen: 50000, premiumBYen: 50000, deductibleBYen: 100000, repairYen: 200000 }
  const result = compareInsuranceDeductibles({ ...quote, repairCashYen: '60000' })
  assert.equal(result.aRepairCashGapYen, 0)
  assert.equal(result.bRepairCashGapYen, 40000)
  assert.equal(result.firstCoveredRepairDifferenceYen, -30000)
  assert.equal(compareInsuranceDeductibles({ ...quote, repairCashYen: '' }).repairCashYen, undefined)
  assert.throws(() => compareInsuranceDeductibles({ ...quote, repairCashYen: '-1' }), RangeError)
})

test('one covered repair break-even handles strict crossing, ties and no crossing without odds', () => {
  const f=(pa,da,pb,db)=>insuranceRepairThreshold({premiumAYen:pa,deductibleAYen:da,premiumBYen:pb,deductibleBYen:db})
  assert.deepEqual(f(70000,50000,50000,100000),{kind:'switch',repairYen:70000,lowerBefore:'B',lowerAfter:'A'})
  assert.deepEqual(f(50000,100000,70000,50000),{kind:'switch',repairYen:70000,lowerBefore:'A',lowerAfter:'B'})
  assert.deepEqual(f(70000,50000,70000,100000),{kind:'equal-through',repairYen:50000,lowerAfter:'A'})
  assert.deepEqual(f(100000,50000,50000,100000),{kind:'equal-from',repairYen:100000,lowerBefore:'B'})
  assert.deepEqual(f(110000,50000,50000,100000),{kind:'no-switch',lower:'B'})
  assert.deepEqual(f(50000,50000,70000,50000),{kind:'no-switch',lower:'A'})
  assert.deepEqual(f(0,0,0,0),{kind:'all-equal'})
  assert.throws(()=>f('',0,0,0),RangeError)
})
test('crossing is consistent with the existing exact first-repair comparison at boundary ±1 yen', () => {
  const q={premiumAYen:70000,deductibleAYen:50000,premiumBYen:50000,deductibleBYen:100000}
  const threshold=insuranceRepairThreshold(q)
  assert.equal(compareInsuranceDeductibles({...q,repairYen:threshold.repairYen-1}).firstCoveredRepairDifferenceYen,1)
  assert.equal(compareInsuranceDeductibles({...q,repairYen:threshold.repairYen}).firstCoveredRepairDifferenceYen,0)
  assert.equal(compareInsuranceDeductibles({...q,repairYen:threshold.repairYen+1}).firstCoveredRepairDifferenceYen,-1)
})

test('threshold classifications match exact cash arithmetic across bounded integer cases',()=>{
  for(let pa=0;pa<=5;pa++)for(let da=0;da<=5;da++)for(let pb=0;pb<=5;pb++)for(let db=0;db<=5;db++){
    const q={premiumAYen:pa,deductibleAYen:da,premiumBYen:pb,deductibleBYen:db}
    const x=insuranceRepairThreshold(q)
    const rank=plan=>plan==='A'?-1:1
    for(let r=0;r<=7;r++){
      const expected=x.kind==='all-equal'?0:x.kind==='no-switch'?rank(x.lower):x.kind==='switch'?(r===x.repairYen?0:r<x.repairYen?rank(x.lowerBefore):rank(x.lowerAfter)):x.kind==='equal-through'?(r<=x.repairYen?0:rank(x.lowerAfter)):(r>=x.repairYen?0:rank(x.lowerBefore))
      assert.equal(Math.sign(compareInsuranceDeductibles({...q,repairYen:r}).firstCoveredRepairDifferenceYen),expected)
    }
  }
})


test('self-funded repair is separate from no accident and first-year insured repair',()=>{
  const quote={premiumAYen:70000,deductibleAYen:50000,premiumBYen:50000,deductibleBYen:100000,repairYen:200000}
  const r=compareInsuranceDeductibles({...quote,repairCashYen:'60000'})
  assert.deepEqual(r.selfFunded,{aFirstYearYen:270000,bFirstYearYen:250000,aImmediateDifferenceYen:150000,bImmediateDifferenceYen:100000})
  assert.equal(r.selfFundedRepairCashGapYen,140000)
  assert.equal(r.a.noClaimYen,70000)
  assert.equal(compareInsuranceDeductibles({...quote,repairYen:30000}).selfFunded.aImmediateDifferenceYen,0)
  assert.equal(compareInsuranceDeductibles(quote).selfFundedRepairCashGapYen,undefined)
})
