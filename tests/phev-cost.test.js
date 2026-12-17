import assert from 'node:assert/strict'
import {test} from 'node:test'
import {comparePhevCost as estimate} from '../src/phev-cost-math.js'
import {phevCalculatorFor} from '../src/data/phev-cost-guides.js'
import {powertrainGuides} from '../src/data/powertrain-guides.js'
const base={distance:10000,gasPrice:180,electricPrice:35,evShare:60,hevEconomy:25,phevGasEconomy:20,wallKwh100km:18,hevPrice:3000000,phevPrice:3500000,chargerCost:100000,holdingYears:5}
test('separate electricity from gasoline and count charger once across horizons',()=>{
 const r=estimate(base)
 assert.equal(r.annualHev,72000);assert.equal(r.annualPhevGas,36000);assert.equal(r.annualPhevElectric,37800);assert.equal(r.annualPhev,73800)
 assert.equal(r.selected.hev,3360000);assert.equal(r.selected.phev,3969000)
 assert.equal(r.noCharge.phev,4050000);assert.equal(r.allElectric.phev,3915000)
 assert.equal(r.boundary,null);assert.equal(r.net,null);assert.deepEqual(r.horizons.map(x=>x.years),[3,5,7,10])
 assert.equal(r.horizons.at(-1).phev,4338000)
})
test('equal cost boundary accounts for price and installation; supports opposite direction',()=>{
 const r=estimate({...base,phevPrice:3000000,chargerCost:0})
 assert.ok(Math.abs(r.boundary.sharePercent-66.6666667)<0.00001);assert.equal(r.boundary.phevCheaper,'above')
 const reverse=estimate({...base,phevPrice:3000000,chargerCost:0,phevGasEconomy:30,electricPrice:50})
 assert.equal(reverse.boundary.phevCheaper,'below');assert.equal(reverse.boundary.sharePercent,40)
 const zero=estimate({...base,distance:0,phevPrice:3000000,chargerCost:0})
 assert.equal(zero.equalAtAllShares,true);assert.equal(zero.boundary,null)
})
test('optional costs and resale are included only when all four values are supplied',()=>{
 const r=estimate({...base,hevOther:80000,phevOther:90000,hevResale:1500000,phevResale:1700000})
 assert.deepEqual(r.net,{hev:2260000,phev:2719000});assert.equal(r.optionalIncomplete,false)
 assert.equal(estimate({...base,hevOther:0}).optionalIncomplete,true)
 assert.equal(estimate({...base,hevOther:0}).net,null)
 assert.equal(estimate({...base,hevOther:0,phevOther:0,hevResale:0,phevResale:0}).net.phev,3969000)
})
test('reject missing and invalid inputs; explicit zero is not blank',()=>{
 for(const patch of [{electricPrice:''},{distance:-1},{wallKwh100km:0},{evShare:101},{evShare:-1},{hevEconomy:0},{chargerCost:''},{holdingYears:1.5},{phevOther:-1},{distance:[100]},{hevOther:[]},{gasPrice:true}])assert.throws(()=>estimate({...base,...patch}),RangeError)
 assert.equal(estimate({...base,evShare:0}).annualPhevElectric,0)
 assert.equal(estimate({...base,electricPrice:0,evShare:100}).annualPhev,0)
})
test('only three exact already-sourced HEV/PHEV guide combinations render and no unverified cost defaults',()=>{
 const active=powertrainGuides.filter(g=>phevCalculatorFor(g))
 assert.deepEqual(active.map(g=>g.slug).sort(),['harrier-80-hev-vs-phev-2022','prius-60-hev-vs-phev-choice','rav4-50-hybrid-vs-phv-choice'])
 for(const g of active){
  const r=phevCalculatorFor(g)
  assert.match(r.html,/充電ロス込み/);assert.doesNotMatch(r.html,/<input[^>]*\bvalue=/)
  assert.throws(()=>phevCalculatorFor({...g,sources:[]}),/does not match/)
  assert.match(r.html,/data-phev-cost/)
 }
})
