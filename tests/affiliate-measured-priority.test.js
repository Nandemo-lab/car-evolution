import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {measuredAffiliatePriority} from '../scripts/affiliate-measured-priority.mjs'
const paths=['/','/cars/a.html','/a-used.html','/b-replacement.html','/insurance.html','/c-family.html','/unmeasured-used.html']
const xml='<urlset>'+paths.map(p=>'<url><loc>https://carvista.jp'+p+'</loc></url>').join('')+'</urlset>'
const pin={sourceSha:'a'.repeat(40),urlCount:paths.length,publishedPathsSha256:createHash('sha256').update([...paths].sort().join('\n')+'\n').digest('hex'),approvedPurchasePaths:['/a-used.html'],approvedValuationPaths:['/b-replacement.html'],approvedInsurancePaths:['/insurance.html']}
const gsc={site:'carvista.jp',period:{start:'2026-11-20',end:'2026-12-17'},source:'mock search',rows:[['/cars/a.html',5,100,5,7],['/c-family.html',1,40,2.5,9]],reviewedRoutes:[
  {from:'/cars/a.html',to:'/a-used.html',program:'purchase',linkState:'candidate-added-not-published',reason:'editorial'}
]}
const ga={site:'carvista.jp',source:'mock pages report',sourceMethod:'manual-management-interface',observedDateJst:'2026-12-20',
  period:{start:'2026-11-22',end:'2026-12-19'},reportedRowCount:6,reportedPageViews:29,returnedAllDisplayedRows:true,settled:false,missingRowsAreZero:false,
  rows:[['/',3],['/cars/a.html',12],['/b-replacement.html',10],['/insurance.html',0],['/c-family.html',3],['/old-used.html',1]]}
test('reconciled report separates observed visits to current pin from views of the ad itself',()=>{
  const x=measuredAffiliatePriority(xml,pin,gsc,ga)
  assert.equal(x.candidateCount,5)
  assert.deepEqual(x.currentPinnedTraffic,{paths:3,reportedPaths:2,unreportedPaths:1,observedPageViewSubtotal:10})
  assert.deepEqual(x.programHistoricalPageTraffic.insurance,{paths:1,reportedPaths:1,unreportedPaths:0,observedPageViewSubtotal:0})
  assert.equal(x.rows[0].path,'/b-replacement.html')
  assert.equal(x.affiliateExposure,null)
  assert.equal(x.attributedClicks,null);assert.equal(x.conversions,null)
  assert.equal(x.windowsAreComparedForConversion,false);assert.equal(x.outboundAdvertisingRequests,0)
  assert.deepEqual(x.observedOutsideSitemap,[['/old-used.html',1]])
  assert(!x.rows.some(r=>r.path==='/old-used.html'))
})
test('an upstream link is not traffic to its target and missing rows are not zeros',()=>{
  const x=measuredAffiliatePriority(xml,pin,gsc,ga),y=x.rows.find(r=>r.path==='/a-used.html')
  assert.equal(y.ga4PageViews,null)
  assert.equal(y.upstreamMaxPageViews,12)
  assert.equal(y.upstream[0].organicSearch.clicks,5)
  assert.equal(y.priority,'existing-placement-contextual-link-review')
  assert.equal(y.authorizePlacement,false)
  assert.equal(x.rows.find(r=>r.path==='/unmeasured-used.html').ga4PageViews,null)
  assert.equal(x.rows.find(r=>r.path==='/c-family.html').priority,'unplaced-editorial-review-with-traffic')
})
test('rejects invalid report totals, unsupported source, unauthorized pin and duplicate rows',()=>{
  for(const x of [{...ga,reportedPageViews:28},{...ga,reportedRowCount:5},{...ga,returnedAllDisplayedRows:false},
    {...ga,missingRowsAreZero:true},{...ga,sourceMethod:'unverified'}, {...ga,rows:[...ga.rows.slice(0,-1),['/cars/a.html',1]]},
    {...ga,rows:[...ga.rows.slice(0,-1),['/private.html?token=foo',1]]}])assert.throws(()=>measuredAffiliatePriority(xml,pin,gsc,x))
  assert.throws(()=>measuredAffiliatePriority(xml,{...pin,approvedPurchasePaths:['/outside.html']},gsc,ga))
})
test('saved GA4 displayed page rows exactly reconcile and do not reveal any query strings',()=>{
 const data=JSON.parse(readFileSync(new URL('../docs/operations/free-kpi-ga4-page-evidence-20261220.json',import.meta.url),'utf8'))
 assert.equal(data.rows.length,246)
 assert.equal(new Set(data.rows.map(x=>x[0])).size,246)
 assert.equal(data.rows.reduce((a,b)=>a+b[1],0),1888)
 assert.equal(data.reportedPageViews,1888)
 assert.equal(data.rows.find(x=>x[0]==='/cars/voxy.html')[1],177)
 assert(data.rows.every(x=>!/[?#]/.test(x[0])))
 assert.equal(data.settled,false)
})
