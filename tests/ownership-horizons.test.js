import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { compareOwnership } from '../src/ownership-comparison-math.js'
import { formatOwnershipResult } from '../src/ownership-calculator.js'
import { ownershipCalculatorFor } from '../src/data/ownership-calculator-guides.js'
import { powertrainGuides } from '../src/data/powertrain-guides.js'
const input={distance:10000,fuelPrice:200,gasTotal:2000000,hybridTotal:2400000,gasEconomy:20,hybridEconomy:25,holdingYears:5}
test('3/5/7/10-year comparisons exclude resale and retain the separate selected-period net',()=>{
  const base=compareOwnership(input)
  assert.equal(base.horizons.includeAnnualCosts,false)
  assert.equal(base.horizons.excludesResale,true)
  assert.deepEqual(base.horizons.rows,[
    {years:3,first:2300000,second:2640000,gap:340000},
    {years:5,first:2500000,second:2800000,gap:300000},
    {years:7,first:2700000,second:2960000,gap:260000},
    {years:10,first:3000000,second:3200000,gap:200000}
  ])
  const adjusted=compareOwnership({...input,gasNonFuelAnnual:50000,hybridNonFuelAnnual:65000,gasResale:300000,hybridResale:400000})
  assert.deepEqual(adjusted.horizons.rows[1],{years:5,first:2750000,second:3125000,gap:375000})
  assert.equal(adjusted.adjusted.gasOwnershipNet,2450000)
  assert.equal(adjusted.adjusted.hybridOwnershipNet,2725000)
  assert.deepEqual(adjusted.horizons,compareOwnership({...input,gasNonFuelAnnual:50000,hybridNonFuelAnnual:65000,gasResale:0,hybridResale:1000000}).horizons)
})
test('a single annual-cost estimate cannot bias the multi-year comparison',()=>{
  assert.deepEqual(compareOwnership({...input,gasNonFuelAnnual:60000}).horizons,compareOwnership(input).horizons)
  assert.match(formatOwnershipResult(input),/期間別の支出比較（3・5・7・10年、売却額は含めない）/)
  assert.match(formatOwnershipResult({...input,gasNonFuelAnnual:0,hybridNonFuelAnnual:0}),/入力した年額費用/)
  assert.match(formatOwnershipResult(input),/売却見込額は保有年数で異なる/)
})
test('2020 Yaris G 1.5L CVT FF and HYBRID G FF remain source- and grade-specific',()=>{
  const guide=powertrainGuides.find(g=>g.slug==='yaris-2020-gas-vs-hybrid-choice')
  const rendered=ownershipCalculatorFor(guide)
  assert.match(rendered.html,/name="gasEconomy"[^>]*value="21\.4"/)
  assert.match(rendered.html,/name="hybridEconomy"[^>]*value="35\.8"/)
  assert.deepEqual(guide.rows.find(r=>r[0]==='発売時本体価格（税込）').slice(1),['1,756,000円','2,130,000円'])
  assert.throws(()=>ownershipCalculatorFor({...guide,sources:guide.sources.filter(x=>!x.url.includes('10127862'))}),/do not match/)
  const scenario={...input,fuelPrice:170,gasTotal:1756000,hybridTotal:2130000}
  for(const [gasEconomy,hybridEconomy,gap] of [[21.4,35.8,214234],[15.7,36.9,62951],[24.1,33.5,275034]]) {
    assert.equal(Math.round(compareOwnership({...scenario,gasEconomy,hybridEconomy}).fuelIncludedGap),gap)
  }
  for(const key of ['gasTotal','hybridTotal','fuelPrice','gasNonFuelAnnual','hybridNonFuelAnnual','gasResale','hybridResale']) {
    const field=rendered.html.match(new RegExp('<input name="'+key+'"[^>]*>'))?.[0]
    assert.ok(field,key);assert.doesNotMatch(field,/\bvalue=/)
  }
  const hub=readFileSync(new URL('../cars/yaris.html',import.meta.url),'utf8')
  assert.match(hub,/<a class="back-home" href="\/yaris-2020-gas-vs-hybrid-choice.html">ヤリスの所有費シミュレーター/)
  const html=readFileSync(new URL('../yaris-2020-gas-vs-hybrid-choice.html',import.meta.url),'utf8')
  assert.ok(html.includes('data-ownership-calculator'))
  assert.match(html,/約21\.4万円.*約6\.3万円.*約27\.5万円/)
})
