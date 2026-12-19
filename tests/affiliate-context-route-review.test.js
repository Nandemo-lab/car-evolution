import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {affiliateContextRouteReview} from '../scripts/affiliate-context-route-review.mjs'
import stepwgn from '../src/cars/stepwgn.js'
const paths=['/cars/a.html','/cars/b.html','/cars/c.html','/a-used.html','/b-sell.html','/insurance.html']
const xml='<urlset>'+paths.map(p=>'<url><loc>https://carvista.jp'+p+'</loc></url>').join('')+'</urlset>'
const pin={sourceSha:'a'.repeat(40),urlCount:paths.length,publishedPathsSha256:createHash('sha256').update([...paths].sort().join('\n')+'\n').digest('hex'),approvedPurchasePaths:['/a-used.html'],approvedValuationPaths:['/b-sell.html'],approvedInsurancePaths:['/insurance.html']}
const evidence={site:'carvista.jp',period:{start:'2026-11-20',end:'2026-12-17'},source:'mock search data',rows:[['/cars/a.html',5,100,5,7],['/cars/b.html',0,140,0,8]],reviewedRoutes:[
 {from:'/cars/b.html',to:'/b-sell.html',program:'valuation',linkState:'present-in-source',reason:'reviewed'},
 {from:'/cars/a.html',to:'/a-used.html',program:'purchase',linkState:'candidate-added-not-published',reason:'reviewed'},
 {from:'/cars/c.html',to:'/a-used.html',program:'purchase',linkState:'review-only',reason:'reviewed'}
]}
test('review queue preserves measured zero and unmeasured null without forecasting conversion',()=>{
 const r=affiliateContextRouteReview(xml,pin,evidence)
 assert.equal(r.reviewed[0].from,'/cars/a.html')
 assert.equal(r.reviewed[1].organicSearch.clicks,0)
 assert.equal(r.reviewed[2].organicSearch,null)
 assert.equal(r.reviewed[2].nextAction,'hold-unmeasured')
 assert.equal(r.reviewed[0].nextAction,'verify-after-protected-release')
 assert.equal(r.reviewed[1].nextAction,'measure-existing-route')
 assert.deepEqual(r.counts,{purchase:1,valuation:1,insurance:1})
 assert.equal(r.publicationAuthorized,false)
 assert.equal(r.currentContractVerified,false)
 assert.equal(r.outboundAdvertisingRequests,0)
 assert.equal(r.conversionEstimate,null)
})
test('rejects mismatched sitemap, path hash, unknown approval, or cross-program destination',()=>{
 assert.throws(()=>affiliateContextRouteReview(xml,{...pin,urlCount:5},evidence))
 assert.throws(()=>affiliateContextRouteReview(xml,{...pin,publishedPathsSha256:'0'.repeat(64)},evidence))
 assert.throws(()=>affiliateContextRouteReview(xml,pin,{...evidence,reviewedRoutes:[{...evidence.reviewedRoutes[0],program:'insurance'}]}))
 assert.throws(()=>affiliateContextRouteReview(xml,pin,{...evidence,reviewedRoutes:[{...evidence.reviewedRoutes[0],to:'/cars/a.html'}]}))
 assert.throws(()=>affiliateContextRouteReview(xml.replace('carvista.jp','other.example'),pin,evidence))
})
test('rejects duplicate, malformed and inconsistent metrics; list unreviewed only as search research',()=>{
 for(const row of [evidence.rows[0],['/cars/c.html',8,5,160,8],['/cars/c.html',1,100,33,8]])
   assert.throws(()=>affiliateContextRouteReview(xml,pin,{...evidence,rows:[...evidence.rows,row]}))
 const r=affiliateContextRouteReview(xml,pin,{...evidence,reviewedRoutes:[]})
 assert.deepEqual(r.unreviewed.map(x=>x.path),['/cars/b.html','/cars/a.html'])
 assert.equal(r.reviewed.length,0)
})
test('STEP WGN candidate adds contextual internal link, not ad creative',()=>{
 const next=stepwgn.quickGuide.links.find(x=>x.href==='/stepwgn-rp-family-used-check.html')
 assert(next);assert.match(next.label,/中古車/)
 assert(!JSON.stringify(stepwgn.quickGuide).includes('a8mat'))
})
