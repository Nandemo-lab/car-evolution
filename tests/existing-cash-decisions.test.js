import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { compareRepairWarrantyQuotes, secondCarCashPaths, inspectionSaleCashPaths, compareKeepOrReplace } from '../src/existing-cash-decisions.js'
import { existingCashGuideSection } from '../src/existing-cash-guide-html.js'

test('repair and warranty bills already inside a dealer quote are never added again', () => {
  const input = { aTotalYen: '2500000', aOutsideRepairYen: '0', aOutsideWarrantyYen: '0',
    bTotalYen: '2350000', bOutsideRepairYen: '200000', bOutsideWarrantyYen: '30000' }
  const comparison = compareRepairWarrantyQuotes(input)
  assert.equal(comparison.a.dueYen, 2500000)
  assert.equal(comparison.b.dueYen, 2580000)
  assert.equal(comparison.differenceYen, -80000)
  for (const invalid of ['', '-1', '1.5', '100000001']) {
    assert.throws(() => compareRepairWarrantyQuotes({ ...input, bOutsideRepairYen: invalid }), RangeError)
  }
})

test('second-car cash charges old repayments only until sale and treats payoff as sale-date amount', () => {
  const input = { oldLoanMonthlyYen: '20000', oldLoanMonths: '6', newLoanMonthlyYen: '30000',
    oldRunningMonthlyYen: '10000', parkingMonthlyYen: '12000', saleAfterMonths: '4',
    payoffYen: '40000', saleProceedsYen: '150000' }
  const cash = secondCarCashPaths(input)
  assert.equal(cash.keepOutflowYen, 12 * (30000 + 10000 + 12000) + 6 * 20000)
  assert.equal(cash.sellBeforeSettlementYen, 12 * 30000 + 4 * (10000 + 12000 + 20000))
  assert.equal(cash.settlementCashYen, -110000)
  assert.equal(cash.sellNetCashYen, cash.sellBeforeSettlementYen - 110000)
  assert.equal(secondCarCashPaths({ ...input, saleAfterMonths: '0' }).sellBeforeSettlementYen, 360000)
  assert.throws(() => secondCarCashPaths({ ...input, saleAfterMonths: '13' }), RangeError)
  assert.throws(() => secondCarCashPaths({ ...input, payoffYen: '' }), RangeError)
})

test('inspection paths deduct different dated costs and never reuse purchase expenses', () => {
  const input = { earlySaleYen: '800000', transitMonthlyYen: '30000', transitMonths: '2',
    inspectionYen: '120000', oldRunningMonthlyYen: '10000', delayedMonths: '6', laterSaleYen: '820000' }
  const cash = inspectionSaleCashPaths(input)
  assert.equal(cash.earlyNetCashYen, 740000)
  assert.equal(cash.laterNetCashYen, 640000)
  assert.equal(cash.laterHoldingYen, 180000)
  assert.throws(() => inspectionSaleCashPaths({ ...input, delayedMonths: '1.5' }), RangeError)
})

test('only the three intended existing URLs contain their own accessible decision forms', () => {
  for (const slug of ['used-car-estimate-repair-warranty-total', 'second-car-household-first-year-overlapping-cost', 'inspection-before-replacement-repair-or-sell']) {
    const html = readFileSync(new URL(`../${slug}.html`, import.meta.url), 'utf8')
    assert.ok(existingCashGuideSection(slug).includes('aria-live="polite"'))
    assert.match(html, new RegExp(`data-existing-cash-decision="${slug}"`))
    assert.match(html, /src="\/src\/existing-cash-guide-page\.js"/)
  }
  assert.equal(existingCashGuideSection('car-loan-three-five-ten-year-ownership'), '')
})

const keepReplaceExample = { years: '3', currentValueNowYen: '1000000', keepEndValueYen: '600000',
  keepAnnualYen: '250000', keepOneOffYen: '200000', keepFinancingYen: '0',
  replacementPurchaseYen: '2500000', replaceEndValueYen: '1600000', replaceAnnualYen: '200000',
  replaceOneOffYen: '0', replaceFinancingYen: '0' }

test('same holding period compares opportunity cost, running expense and terminal values, without historical purchase or financing principal', () => {
  const result = compareKeepOrReplace({...keepReplaceExample, currentHistoricalPurchaseYen:'9999999', oldLoanPrincipalYen:'9999999'})
  assert.equal(result.keep.valueChangeYen,400000)
  assert.equal(result.keep.recurringYen,750000)
  assert.equal(result.keep.totalYen,1350000)
  assert.equal(result.replace.totalYen,1500000)
  assert.equal(result.differenceYen,150000)
  assert.equal(result.keepOneOffBreakEvenYen,350000)
  const equal = compareKeepOrReplace({...keepReplaceExample,keepOneOffYen:'350000'})
  assert.equal(equal.differenceYen,0)
  assert.equal(compareKeepOrReplace({...keepReplaceExample,keepOneOffYen:'400000'}).differenceYen,-50000)
})

test('both financing fees and one-off expenses counted once; horizon and negative threshold retained', () => {
  const result=compareKeepOrReplace({...keepReplaceExample,keepFinancingYen:'15000',replaceFinancingYen:'40000',replaceOneOffYen:'60000'})
  assert.equal(result.keep.totalYen,1365000)
  assert.equal(result.replace.totalYen,1600000)
  assert.equal(result.differenceYen,235000)
  assert.equal(result.keepOneOffBreakEvenYen,435000)
  assert.equal(compareKeepOrReplace({...keepReplaceExample, keepAnnualYen:'400000'}).keepOneOffBreakEvenYen,-100000)
  assert.equal(compareKeepOrReplace({...keepReplaceExample, years:'7'}).keep.recurringYen,1750000)
  assert.equal(compareKeepOrReplace({...keepReplaceExample,currentValueNowYen:'0',keepEndValueYen:'0',keepAnnualYen:'0',keepOneOffYen:'0'}).keep.totalYen,0)
  // A user's explicit uncertain sale assumption may produce a negative value change;
  // do not silently clamp it or pretend to forecast resale.
  assert.equal(compareKeepOrReplace({...keepReplaceExample,keepEndValueYen:'1100000'}).keep.valueChangeYen,-100000)
})

test('empty estimates, absurd values, fractional years, and missing replacement quote are rejected', () => {
  for (const key of Object.keys(keepReplaceExample)) {
    for (const invalid of ['',null,'-1','1.5','100000001','Infinity','1e5']) {
      assert.throws(() => compareKeepOrReplace({...keepReplaceExample,[key]:invalid}), RangeError, key+': '+invalid)
    }
    const missing={...keepReplaceExample}; delete missing[key]
    assert.throws(() => compareKeepOrReplace(missing), RangeError,key)
  }
  for (const patch of [{years:'0'},{years:'11'},{keepAnnualYen:'10000001'},{replaceAnnualYen:'10000001'},{replacementPurchaseYen:'0'}])
    assert.throws(() => compareKeepOrReplace({...keepReplaceExample,...patch}), RangeError)
})

test('same horizon form is generated on the single intended route, all 11 fields required and both result regions accessible', () => {
  const slug='inspection-before-replacement-repair-or-sell', generated=existingCashGuideSection(slug)
  const html=readFileSync(new URL('../'+slug+'.html',import.meta.url),'utf8')
  assert.ok(html.includes(generated))
  assert.equal((generated.match(/data-existing-cash-decision=/g)||[]).length,2)
  const section=generated.split('data-existing-cash-decision="inspection-before-replacement-repair-or-sell-horizon"')[1]
  assert.equal((section.match(/<input /g)||[]).length,11)
  for (const key of Object.keys(keepReplaceExample)) assert.match(section,new RegExp('name="'+key+'"[^>]*required'))
  assert.match(section,/aria-live="polite"/)
  assert.match(section,/現車の現在価値と各期間末の売却手取り/)
  assert.match(section,/入力値は保存・送信しません/)
  assert.match(section,/必要な整備を省略してよいという意味ではありません/)
  assert.doesNotMatch(existingCashGuideSection('used-car-estimate-repair-warranty-total'),/same horizon|id="keep-replace-horizon-title"/)
})


test('two-car budget adds common new-car insurance/running and upfront amount once, preserving unknown amounts',()=>{
 const base={oldLoanMonthlyYen:'20000',oldLoanMonths:'6',newLoanMonthlyYen:'30000',oldRunningMonthlyYen:'10000',parkingMonthlyYen:'12000',saleAfterMonths:'4',payoffYen:'40000',saleProceedsYen:'150000'}
 const prior=secondCarCashPaths(base)
 assert.equal(prior.commonCostsComplete,false)
 assert.equal(prior.newRunningMonthlyYen,null)
 const next=secondCarCashPaths({...base,newRunningMonthlyYen:'8000',newInitialCashYen:'120000'})
 assert.equal(next.keepOutflowYen,prior.keepOutflowYen+12*8000+120000)
 assert.equal(next.sellBeforeSettlementYen,prior.sellBeforeSettlementYen+12*8000+120000)
 assert.equal(next.sellNetCashYen,prior.sellNetCashYen+12*8000+120000)
 assert.equal(next.overlapMonthlyYen,8000+prior.overlapMonthlyYen)
 assert.equal(next.postSaleMonthlyYen,38000)
 assert.equal(next.commonCostsComplete,true)
 assert.equal(secondCarCashPaths({...base,saleAfterMonths:'0',newRunningMonthlyYen:'0',newInitialCashYen:'0'}).saleOverlapMonths,0)
 assert.equal(secondCarCashPaths({...base,saleAfterMonths:'12'}).postSaleMonthlyYen,null)
 assert.throws(()=>secondCarCashPaths({...base,newRunningMonthlyYen:'-1'}),RangeError)
})
test('two-car calculator markup keeps optional fields honest and rendering synchronized',()=>{
 const slug='second-car-household-first-year-overlapping-cost'
 const section=existingCashGuideSection(slug)
 const page=readFileSync(new URL('../'+slug+'.html',import.meta.url),'utf8')
 assert(page.includes(section))
 assert.match(section,/空欄は0円ではなく未計上/)
 for(const field of ['newRunningMonthlyYen','newInitialCashYen']){
   const tag=section.match(new RegExp('<input name="'+field+'"[^>]*>'))[0]
   assert.doesNotMatch(tag,/required|value=/)
 }
})


test('cash calendar has month zero and twelve monthly rows; catches temporary pre-sale outflow even when year-end net is smaller',()=>{
 const base={oldLoanMonthlyYen:'20000',oldLoanMonths:'6',newLoanMonthlyYen:'30000',oldRunningMonthlyYen:'10000',parkingMonthlyYen:'12000',saleAfterMonths:'4',payoffYen:'40000',saleProceedsYen:'550000',newRunningMonthlyYen:'8000',newInitialCashYen:'120000'}
 const cash=secondCarCashPaths(base),{keep,sell}=cash.cashCalendar
 assert.equal(keep.rows.length,13)
 assert.equal(sell.rows.length,13)
 assert.equal(sell.rows[0].newCashYen,120000)
 assert.equal(sell.rows[1].oldCashYen,42000)
 assert.equal(sell.rows[4].salePayoffYen,40000)
 assert.equal(sell.rows[4].saleReceiptYen,550000)
 assert.equal(sell.rows[5].oldCashYen,0)
 assert.equal(keep.rows[6].oldCashYen,42000)
 assert.equal(keep.rows[7].oldCashYen,22000)
 assert.equal(keep.rows[12].cumulativeNetOutflowYen,cash.keepOutflowYen)
 assert.equal(sell.rows[12].cumulativeNetOutflowYen,cash.sellNetCashYen)
 assert.equal(sell.highestMonth,3)
 assert.equal(sell.highestCumulativeNetOutflowYen,360000)
 assert.equal(keep.highestMonth,12)
 assert.equal(sell.rows.reduce((x,r)=>x+r.saleReceiptYen,0),550000)
})
test('immediate and year-end sale, unknown optional inputs and net cash inflow remain honest',()=>{
 const base={oldLoanMonthlyYen:'20000',oldLoanMonths:'0',newLoanMonthlyYen:'0',oldRunningMonthlyYen:'0',parkingMonthlyYen:'0',saleAfterMonths:'0',payoffYen:'0',saleProceedsYen:'500000'}
 const early=secondCarCashPaths(base)
 assert.equal(early.commonCostsComplete,false)
 assert.equal(early.cashCalendar.sell.rows[0].saleReceiptYen,500000)
 assert.equal(early.cashCalendar.sell.highestCumulativeNetOutflowYen,0)
 assert.equal(early.cashCalendar.sell.rows[12].cumulativeNetOutflowYen,-500000)
 const end=secondCarCashPaths({...base,saleAfterMonths:'12',oldRunningMonthlyYen:'1000',newRunningMonthlyYen:'0',newInitialCashYen:'0'})
 assert.equal(end.commonCostsComplete,true)
 assert.equal(end.cashCalendar.sell.rows[12].oldCashYen,1000)
 assert.equal(end.cashCalendar.sell.rows[12].saleReceiptYen,500000)
 assert.equal(end.cashCalendar.sell.highestMonth,11)
 assert.equal(end.cashCalendar.sell.highestCumulativeNetOutflowYen,11000)
})

const receiptFixture={oldLoanMonthlyYen:'20000',oldLoanMonths:'6',newLoanMonthlyYen:'30000',oldRunningMonthlyYen:'10000',parkingMonthlyYen:'12000',saleAfterMonths:'4',payoffYen:'40000',saleProceedsYen:'550000',newRunningMonthlyYen:'8000',newInitialCashYen:'120000'}
test('blank arrival date preserves historical totals but explicitly labels the same-month assumption',()=>{
  const implicit=secondCarCashPaths(receiptFixture)
  const explicit=secondCarCashPaths({...receiptFixture,saleReceiptAfterMonths:'4'})
  assert.equal(implicit.receiptMonthAssumed,true)
  assert.equal(explicit.receiptMonthAssumed,false)
  assert.equal(implicit.saleReceiptInYearYen,550000)
  assert.equal(implicit.sellNetCashYen,234000)
  assert.deepEqual(implicit.cashCalendar,explicit.cashCalendar)
})
test('delayed receipt increases interim monthly cash need without changing same-year net',()=>{
  const x=secondCarCashPaths({...receiptFixture,saleReceiptAfterMonths:'6'})
  assert.equal(x.cashCalendar.sell.rows[4].salePayoffYen,40000)
  assert.equal(x.cashCalendar.sell.rows[4].saleReceiptYen,0)
  assert.equal(x.cashCalendar.sell.rows[6].saleReceiptYen,550000)
  assert.equal(x.cashCalendar.sell.highestMonth,5)
  assert.equal(x.cashCalendar.sell.highestCumulativeNetOutflowYen,518000)
  assert.equal(x.sellNetCashYen,234000)
  assert.equal(x.cashCalendar.sell.rows[12].cumulativeNetOutflowYen,x.sellNetCashYen)
})
test('receipt after month twelve is not counted in the first year; transaction net stays distinct',()=>{
  const x=secondCarCashPaths({...receiptFixture,saleReceiptAfterMonths:'13'})
  assert.equal(x.saleReceiptInYearYen,0)
  assert.equal(x.deferredSaleReceiptYen,550000)
  assert.equal(x.settlementCashYen,-510000)
  assert.equal(x.sellNetCashYen,784000)
  assert.equal(x.cashCalendar.sell.rows[12].cumulativeNetOutflowYen,784000)
  assert.equal(x.cashCalendar.sell.rows.reduce((a,r)=>a+r.saleReceiptYen,0),0)
  assert.equal(x.cashCalendar.keep.rows.reduce((a,r)=>a+r.saleReceiptYen,0),0)
})
test('receipt bounds reject pre-sale, negative, fractional, or beyond modeled horizon',()=>{
  for(const value of ['3','-1','4.5','25'])assert.throws(()=>secondCarCashPaths({...receiptFixture,saleReceiptAfterMonths:value}),RangeError)
  assert.equal(secondCarCashPaths({...receiptFixture,saleReceiptAfterMonths:'24'}).deferredSaleReceiptYen,550000)
})
test('month zero immediate sale and later receipt keep settlement separated',()=>{
  const x=secondCarCashPaths({...receiptFixture,saleAfterMonths:'0',saleReceiptAfterMonths:'1'})
  assert.equal(x.cashCalendar.sell.rows[0].salePayoffYen,40000)
  assert.equal(x.cashCalendar.sell.rows[0].saleReceiptYen,0)
  assert.equal(x.cashCalendar.sell.rows[1].saleReceiptYen,550000)
  assert.equal(x.cashCalendar.sell.rows[1].oldCashYen,0)
})
test('receipt input is optional and synchronized in generated HTML; no storage or network',()=>{
  const slug='second-car-household-first-year-overlapping-cost'
  const section=existingCashGuideSection(slug)
  const page=readFileSync(new URL('../'+slug+'.html',import.meta.url),'utf8')
  const input=section.match(/<input name="saleReceiptAfterMonths"[^>]*>/)?.[0]
  assert.ok(input)
  assert.match(input,/min="0" max="24"/)
  assert.doesNotMatch(input,/required/)
  assert.match(section,/同月という仮定/)
  assert.ok(page.includes(section))
  assert.doesNotMatch(section,/(?:https?:\/\/|localStorage|fetch\()/)
})

test('same-month settlement stress exposes cumulative spent before sale receipts',()=>{
  const cash=secondCarCashPaths(receiptFixture),{sell,keep}=cash.cashCalendar
  assert.equal(sell.highestBeforeReceiptMonth,4)
  assert.equal(sell.highestBeforeReceiptYen,480000)
  assert.equal(sell.highestCumulativeNetOutflowYen,360000)
  assert.equal(sell.rows[4].beforeReceiptYen,480000)
  assert.equal(sell.rows[4].cumulativeNetOutflowYen,-70000)
  assert.equal(keep.highestBeforeReceiptYen,keep.highestCumulativeNetOutflowYen)
  for(const row of sell.rows)assert.equal(row.beforeReceiptYen-row.saleReceiptYen,row.cumulativeNetOutflowYen)
})
test('delayed, month-zero and outside-year receipt peaks are separately bounded',()=>{
  const cal=(details)=>secondCarCashPaths({...receiptFixture,...details}).cashCalendar.sell
  const delayed=cal({saleReceiptAfterMonths:'6'})
  assert.equal(delayed.highestBeforeReceiptYen,556000)
  assert.equal(delayed.highestBeforeReceiptMonth,6)
  const beyond=cal({saleReceiptAfterMonths:'13'})
  assert.equal(beyond.highestBeforeReceiptYen,784000)
  assert.equal(beyond.highestBeforeReceiptYen,beyond.highestCumulativeNetOutflowYen)
  const immediate=cal({saleAfterMonths:'0',saleReceiptAfterMonths:'0'})
  assert.equal(immediate.highestBeforeReceiptMonth,0)
  assert.equal(immediate.highestBeforeReceiptYen,160000)
  assert.equal(immediate.rows[0].cumulativeNetOutflowYen,-390000)
})

test('funding separates temporary gaps, first gap month, and year-end balance for both routes',()=>{
  const params={...receiptFixture,saleReceiptAfterMonths:'6',availableCarCashYen:'300000',monthlyCarCashInflowYen:'40000'}
  const x=secondCarCashPaths(params), y=secondCarCashPaths(receiptFixture),f=x.fundingScenario
  assert.equal(x.keepOutflowYen,y.keepOutflowYen)
  assert.equal(x.sellNetCashYen,y.sellNetCashYen)
  assert.equal(f.costInputsComplete,true)
  assert.equal(f.receiptMonthAssumed,false)
  assert.deepEqual([f.keep.firstGapMonth,f.keep.largestGapMonth,f.keep.largestGapYen,f.keep.endBalanceYen],[4,12,220000,-180000])
  assert.deepEqual([f.sell.firstGapMonth,f.sell.largestGapMonth,f.sell.largestGapYen,f.sell.endBalanceYen],[4,4,60000,546000])
  assert.equal(f.sell.rows[0].beforeIncomingBalanceYen,180000)
  assert.equal(f.sell.rows[0].endBalanceYen,180000)
  // Month 1 contribution is not available before the payment.
  assert.equal(f.sell.rows[1].beforeIncomingBalanceYen,100000)
  assert.equal(f.sell.rows[1].endBalanceYen,140000)
  assert.equal(f.sell.rows.length,13)
})
test('same-month sale and a positive year-end balance cannot conceal purchase-day shortage',()=>{
  const f=secondCarCashPaths({...receiptFixture,saleAfterMonths:'0',saleReceiptAfterMonths:'0',
    availableCarCashYen:'100000',monthlyCarCashInflowYen:'40000'}).fundingScenario.sell
  assert.equal(f.firstGapMonth,0)
  assert.equal(f.largestGapMonth,0)
  assert.equal(f.largestGapYen,60000)
  assert(f.endBalanceYen>0)
})
test('optional budget blanks, explicit zero, and partial-cost inputs are distinguished',()=>{
  assert.equal(secondCarCashPaths({...receiptFixture,availableCarCashYen:'0'}).fundingScenario,null)
  assert.equal(secondCarCashPaths({...receiptFixture,monthlyCarCashInflowYen:'0'}).fundingScenario,null)
  const f=secondCarCashPaths({...receiptFixture,availableCarCashYen:'0',monthlyCarCashInflowYen:'0'}).fundingScenario
  assert.equal(f.sell.firstGapMonth,0)
  assert.equal(f.sell.largestGapYen,480000)
  assert.equal(f.receiptMonthAssumed,true)
  const p=secondCarCashPaths({...receiptFixture,newInitialCashYen:'',availableCarCashYen:'100000000',monthlyCarCashInflowYen:'0'}).fundingScenario
  assert.equal(p.costInputsComplete,false)
  assert.equal(p.sell.firstGapMonth,null)
  assert.equal(p.sell.largestGapMonth,null)
  for(const field of ['availableCarCashYen','monthlyCarCashInflowYen'])for(const val of ['-1','1.5','100000001'])assert.throws(()=>secondCarCashPaths({...receiptFixture,[field]:val}),RangeError)
})
test('outside-year receipt does not repair initial-year cash shortfall',()=>{
  const f=secondCarCashPaths({...receiptFixture,saleReceiptAfterMonths:'13',
    availableCarCashYen:'300000',monthlyCarCashInflowYen:'40000'}).fundingScenario.sell
  assert.equal(f.endBalanceYen,-4000)
  assert.equal(f.firstGapMonth,4)
  assert.equal(f.largestGapYen,60000)
})
