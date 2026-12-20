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
import vezel from '../src/cars/vezel.js'
import kicks from '../src/cars/kicks.js'
import hustler from '../src/cars/hustler.js'
import vellfire from '../src/cars/vellfire.js'
import nOne from '../src/cars/n-one.js'
import vezelRu from '../src/data/comparisons/vezel-ru-vs-rv.js'
import vezelYears from '../src/data/comparisons/vezel-2024-vs-2026.js'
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
test('actual saved top-30 review exactly matches the independent GA4 page ordering and fourteen pending rendered routes',()=>{
 const saved=JSON.parse(readFileSync(new URL('../docs/operations/affiliate-top-entry-review-20261220.json',import.meta.url),'utf8'))
 const traffic=JSON.parse(readFileSync(new URL('../docs/operations/free-kpi-ga4-page-evidence-20261220.json',import.meta.url),'utf8'))
 const top=[...traffic.rows].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,30)
 assert.deepEqual(saved.rows.map(x=>x.path),top.map(x=>x[0]))
 assert.equal(top.reduce((n,x)=>n+x[1],0),1251)
 assert.equal(saved.rows.flatMap(r=>r.routes).filter(r=>r.state==='candidate-added-not-published').length,14)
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

test('selected same-period search rows preserve observation locks, separate GA4 and never authorize metadata edits',()=>{
 const supplemented={...gsc,rows:[[p(1),5,100,5,7],[p(2),3,300,1,12],[p(3),2,200,1,18],[p(4),1,100,1,25]],
  additionalSource:{path:'docs/saved.md',blobSha:'c'.repeat(40),metadataObservationPriorityPaths:[p(2)],existingPurchaseDecisionReviewPaths:[p(3)]}}
 const x=topEntryMonetizationReview(xml,pin,supplemented,ga,review)
 assert.deepEqual(x.searchQueue.map(r=>r.path),[p(2),p(3),p(1)])
 assert.deepEqual(x.searchQueue.map(r=>r.metadataReviewState),['observe-existing-metadata','existing-purchase-decision-reviewed','review-history-required'])
 assert.equal(x.searchQueue[0].ga4PageViews,98)
 assert.equal(x.rows[2].metadataReviewState,'observe-existing-metadata')
 assert(x.searchQueue.every(r=>!r.authorizeMetadataEdit))
 for(const metadataObservationPriorityPaths of [[p(2),p(2)],[p(3)],[p(9)]]){
   assert.throws(()=>topEntryMonetizationReview(xml,pin,{...supplemented,additionalSource:{...supplemented.additionalSource,metadataObservationPriorityPaths}},ga,review))
 }
})
test('saved GSC selected top-25 examples complement the previous 25 rows without duplicates or widening the date window',()=>{
 const saved=JSON.parse(readFileSync(new URL('../docs/operations/affiliate-context-route-evidence-20261220.json',import.meta.url),'utf8'))
 assert.deepEqual(saved.period,{start:'2026-11-20',end:'2026-12-17'})
 assert.equal(saved.rows.length,33)
 assert.equal(new Set(saved.rows.map(r=>r[0])).size,33)
 assert.deepEqual(saved.rows.find(r=>r[0]==='/rav4-50-vs-60.html'),['/rav4-50-vs-60.html',5,830,0.6,7.4])
 assert.equal(saved.additionalSource.metadataObservationPriorityPaths.length,5)
 assert.equal(saved.additionalSource.existingPurchaseDecisionReviewPaths.length,3)
 assert(saved.rows.every(r=>r[4]>=4&&r[4]<=20))
})

test('each unplaced high-traffic page has an explicit no-direct-ad decision, 23 useful internal routes and 2 neutral pages',()=>{
 const saved=JSON.parse(readFileSync(new URL('../docs/operations/affiliate-top-entry-review-20261220.json',import.meta.url),'utf8'))
 const ga=JSON.parse(readFileSync(new URL('../docs/operations/free-kpi-ga4-page-evidence-20261220.json',import.meta.url),'utf8'))
 const views=new Map(ga.rows)
 const unplaced=saved.rows.filter(r=>r.action!=='observe-existing-placement')
 assert.equal(unplaced.length,25)
 assert(unplaced.every(r=>r.placementDecision?.directPlacementAuthorized===false))
 const internal=unplaced.filter(r=>r.placementDecision.type==='internal-link-only')
 assert.equal(internal.length,23);assert.equal(internal.reduce((s,r)=>s+views.get(r.path),0),661)
 const neutral=unplaced.filter(r=>r.placementDecision.type==='no-ad')
 assert.deepEqual(neutral.map(r=>r.path),['/','/choose-two-vehicles.html'])
 assert.equal(neutral.reduce((s,r)=>s+views.get(r.path),0),131)
})
test('new generic purchase and insurance guides are unique, text-only, and disclose the different example vehicle',()=>{
 const warranty='/used-car-estimate-repair-warranty-total.html'
 for(const [car,slug,href,example] of [
 [vezel,'vezel',warranty,/シエンタ/],[kicks,'kicks',warranty,/シエンタ/],
 [hustler,'hustler','/car-tax-insurance-maintenance-budget.html',/ルーミー/],
 [vellfire,'vellfire','/seven-seat-compact-vs-minivan-total-budget.html',/シエンタとノア/],
 [nOne,'n-one',warranty,/シエンタ/],
 ]){
 const links=[...car.guides,...relatedEditorialGuides(car,slug)]
 assert.equal(links.filter(x=>x.href===href).length,1)
 assert.equal(car.guides[2].href,href)
 assert.deepEqual(Object.keys(car.guides[2]),['href','label','description'])
 assert.match(car.guides[2].description,example)
 }
 for(const [data,href] of [[vezelRu,warranty],[vezelYears,'/used-car-delivery-cash-optional-insurance-loan.html']]){
 const html=purchaseDecisionLinks(data)
 assert(html.includes('href="'+href+'"'));assert.match(html,/シエンタ/);assert.doesNotMatch(html,/https?:|<img|data-partner|data-referral|data-managed-program/)
 }
})
