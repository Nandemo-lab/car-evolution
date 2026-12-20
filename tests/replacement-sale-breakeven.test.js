import test from 'node:test'
import assert from 'node:assert/strict'
import {compareReplacementCosts,replacementSaleBreakEven as threshold} from '../src/replacement-cost.js'
import {readFileSync} from 'node:fs'
const quotes={purchaseWithTrade:'250',purchaseWithoutTrade:'245',tradeIn:'80',separateSale:'65'}
test('actual quote gap determines break-even net sale, not simple trade-in amount',()=>{
 assert.deepEqual(threshold(quotes),{equalBurdenNetSaleMan:75,minimumNonNegativeNetSaleMan:75,signedMarginMan:-10,extraNetSaleToEqualMan:10,separateAlwaysLowerAtNonNegativeNetSale:false})
 const equal={...quotes,separateSale:'75'}
 assert.equal(compareReplacementCosts(equal).saving,0)
 assert.equal(threshold(equal).signedMarginMan,0)
 assert.equal(threshold({...equal,separateSale:'75.0001'}).signedMarginMan,0.0001)
})
test('zero and negative break-even are distinguished; no negative net proceeds in this guide',()=>{
 const negative=threshold({purchaseWithTrade:'250',purchaseWithoutTrade:'180',tradeIn:'50',separateSale:'0'})
 assert.equal(negative.equalBurdenNetSaleMan,-20)
 assert.equal(negative.minimumNonNegativeNetSaleMan,0)
 assert.equal(negative.separateAlwaysLowerAtNonNegativeNetSale,true)
 const zero=threshold({purchaseWithTrade:'250',purchaseWithoutTrade:'200',tradeIn:'50',separateSale:'0'})
 assert.equal(zero.separateAlwaysLowerAtNonNegativeNetSale,false)
 assert.equal(zero.signedMarginMan,0)
 assert.throws(()=>threshold({...quotes,separateSale:'-1'}))
})
test('partial/invalid amounts stay unavailable, purchase day balances are not used as sale proceeds',()=>{
 assert.throws(()=>threshold({...quotes,tradeIn:''}))
 assert.throws(()=>threshold({...quotes,separateSale:'65.00001'}))
 assert.deepEqual(threshold({...quotes,availableCash:'10',tradeBorrowing:'50',separateBorrowing:'100'}),threshold(quotes))
})
test('shared browser binder keeps quote values out of analytics and uses same freshness guard',()=>{
 const source=readFileSync(new URL('../src/bind-replacement-cost.js',import.meta.url),'utf8')
 assert.match(source,/replacementSaleBreakEven\(values\)/)
 assert.match(source,/bindResultFreshness\(form, result/)
 assert.match(source,/trackEvent\('replacement_cost_compare', \{ guide_id: guideId \}\)/)
 assert.match(source,/実査定額や入金日の保証ではありません/)
})
