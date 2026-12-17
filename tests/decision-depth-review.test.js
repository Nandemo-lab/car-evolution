import assert from 'node:assert/strict'
import test from 'node:test'
import {reviewDecisionDepth,decisionDepthReport} from '../scripts/decision-depth-review.mjs'
const good='<main><h1>購入時の判断</h1><p>見積書を比較する。年式により条件が異なる。</p><a href="https://soudanguide.sonpo.or.jp/car/q015.html">参考</a></main>'
test('heuristic ignores ads, headings outside main and generic footer',()=>{
 const thin='<header>見積書を比較する。年式による。</header><main><p>紹介</p><aside><a href="https://px.a8.net/svt/ejp?a8mat=fixture">広告</a></aside><footer>見積書 年式 判断 <a href="https://www.sonpo.or.jp/">参考</a></footer></main>'
 assert.deepEqual(reviewDecisionDepth(thin,'/car-insurance-deductible-compare.html').flags,['review-decision','review-verify','review-limits','review-source-link','review-insurance-reference'])
 assert.deepEqual(reviewDecisionDepth(good,'/car-insurance-deductible-compare.html').flags,[])
 assert.deepEqual(reviewDecisionDepth('','/car-insurance-deductible-compare.html').flags,['rendered-main-missing'])
 assert.equal(reviewDecisionDepth(good,'/about.html'),null)
})
test('report does not publish, index, fetch or assert quality; limits examples',()=>{
 const report=decisionDepthReport(Array.from({length:7},(_,i)=>({path:'/car-'+i+'-tire-cost.html',html:'<main>紹介</main>'})))
 assert.equal(report.groups.tire.pages,7)
 assert.equal(report.groups.tire.flagged,7)
 assert.equal(report.groups.tire.examples.length,5)
 assert.equal(report.outboundRequests,0)
 assert.equal(report.publicationPerformed,false)
 assert.equal(report.indexingPerformed,false)
})
