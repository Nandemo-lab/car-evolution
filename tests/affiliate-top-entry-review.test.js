import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {topEntryMonetizationReview} from '../scripts/affiliate-top-entry-review.mjs'
import {relatedEditorialGuides} from '../src/related-editorial-guides.js'
import {purchaseDecisionLinks} from '../src/comparison-next-links.js'
import cx5 from '../src/cars/cx-5.js'
import corolla from '../src/cars/corolla-cross.js'
import delica from '../src/cars/delica-mini.js'
import aqua from '../src/cars/aqua.js'
import cx5Comparison from '../src/data/comparisons/cx-5-kf-vs-km.js'
import delicaComparison from '../src/data/comparisons/delica-mini-b3-vs-ba.js'
const p=i=>'/cars/demo-'+String(i).padStart(2,'0')+'.html'
const paths=Array.from({length:31},(_,i)=>p(i)).concat('/example-used.html')
const xml='<urlset>'+paths.map(p=>'<url><loc>https://carvista.jp'+p+'</loc></url>').join('')+'</urlset>'
const pin={sourceSha:'a'.repeat(40),urlCount:paths.length,publishedPathsSha256:createHash('sha256').update([...paths].sort().join('\n')+'\n').digest('hex'),approvedPurchasePaths:[p(0),'/example-used.html'],approvedValuationPaths:[p(0)],approvedInsurancePaths:[]}
const ga={site:'carvista.jp',source:'mock page report',sourceMethod:'manual-management-interface',observedDateJst:'2026-12-20',period:{start:'2026-11-22',end:'2026-12-19'},returnedAllDisplayedRows:true,settled:false,missingRowsAreZero:false,rows:paths.slice(0,31).map((path,i)=>[path,i>=29?1:100-i])}
ga.reportedRowCount=ga.rows.length
ga.reportedPageViews=ga.rows.reduce((n,x)=>n+x[1],0)
const gsc={site:'carvista.jp',period:{start:'2026-11-20',end:'2026-12-17'},source:'mock search',rows:[[p(1),5,100,5,7]],reviewedRoutes:[]}
const proposed={to:'/example-used.html',program:'purchase',state:'candidate-added-not-published',reason:'editorial match'}
const review={site:'carvista.jp',reviewedSourceSha:'b'.repeat(40),period:ga.period,rows:paths.slice(0,30).map((path,i)=>({path,intent:'model-overview',sourceFiles:['src/cars/demo.js'],action:i===0?'observe-existing-placement':i===1?'candidate-contextual-link':'independent-editorial-review',reason:'mock editorial review',routes:i===1?[proposed]:[]}))}
test('top entries include unclassified hubs, separate unique pin membership and preserve equal-PV cutoff',()=>{
 const x=topEntryMonetizationReview(xml,pin,gsc,ga,review)
 assert.equal(x.topPages,30);assert.equal(x.topPlacedPages,1);assert.equal(x.topPlacedPageViews,100)
 assert.equal(x.uniquePinnedPages,2);assert.equal(x.programMemberships,3)
 assert.deepEqual(x.overlappingPinnedPaths,[{path:p(0),programs:['purchase','valuation']}])
 assert.deepEqual(x.cutoffTiesOutsideReview,[{path:p(30),pv:1}])
 assert.equal(x.rows[1].organicSearch.clicks,5);assert.equal(x.rows[2].organicSearch,null)
 assert.equal(x.proposedRoutes[0].pv,99)
 assert.equal(x.affiliateExposure,null);assert.equal(x.conversion,null);assert.equal(x.publicationAuthorized,false)
 assert.equal(x.outboundAdvertisingRequests,0)
})
test('review rejects scope mismatch, duplicate entry, unmatched program, unsupported action and missing route evidence',()=>{
 for(const changed of [
  {...review,period:{...ga.period,end:'2026-12-18'}},
  {...review,rows:[...review.rows.slice(1),review.rows[1]]},
  {...review,rows:review.rows.map((r,i)=>i===1?{...r,routes:[{...proposed,program:'insurance'}]}:r)},
  {...review,rows:review.rows.map((r,i)=>i===1?{...r,routes:[]}:r)},
  {...review,rows:review.rows.map((r,i)=>i===0?{...r,action:'independent-editorial-review'}:r)},
  {...review,rows:review.rows.map((r,i)=>i===2?{...r,action:'publish-ad'}:r)},
 ])assert.throws(()=>topEntryMonetizationReview(xml,pin,gsc,ga,changed))
})
test('actual saved top-30 review exactly matches the independent GA4 page ordering and seven pending rendered routes',()=>{
 const saved=JSON.parse(readFileSync(new URL('../docs/operations/affiliate-top-entry-review-20261220.json',import.meta.url),'utf8'))
 const traffic=JSON.parse(readFileSync(new URL('../docs/operations/free-kpi-ga4-page-evidence-20261220.json',import.meta.url),'utf8'))
 const top=[...traffic.rows].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,30)
 assert.deepEqual(saved.rows.map(x=>x.path),top.map(x=>x[0]))
 assert.equal(top.reduce((n,x)=>n+x[1],0),1251)
 assert.equal(saved.rows.flatMap(r=>r.routes).filter(r=>r.state==='candidate-added-not-published').length,7)
})
test('four model entry links are unique in the actual guide-card selector and two comparisons emit text-only links',()=>{
 for(const [car,slug,href] of [
  [cx5,'cx-5','/cx5-kf-2023-sports-vs-km-2026-l-ff-family-budget.html'],
  [corolla,'corolla-cross','/corollacross-2026-z-adventure-exterior-used.html'],
  [delica,'delica-mini','/tanto-la650-delicamini-b3-used-family.html'],
  [aqua,'aqua','/aqua-nhp10-2011-l-vs-s-ff-used-value.html'],
 ]){
  const links=[...car.guides,...relatedEditorialGuides(car,slug)]
  assert.equal(links.filter(x=>x.href===href).length,1)
  assert.deepEqual(Object.keys(car.guides[0]),['href','label','description'])
  assert.equal(car.guides[0].href,href)
 }
 for(const [data,href] of [[cx5Comparison,'/cx5-kf-2023-sports-vs-km-2026-l-ff-family-budget.html'],[delicaComparison,'/tanto-la650-delicamini-b3-used-family.html']]){
  assert.equal(data.links.filter(x=>x.href===href).length,0)
  const html=purchaseDecisionLinks(data)
  assert(html.includes('href="'+href+'"'))
  assert.doesNotMatch(html,/https?:|<img|data-partner|data-referral|data-managed-program/)
 }
})
