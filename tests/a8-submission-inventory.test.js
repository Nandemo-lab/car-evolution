import test from 'node:test'
import assert from 'node:assert/strict'
import {compareA8SubmissionInventory} from '../scripts/a8-submission-inventory.mjs'
const sha='a'.repeat(40)
const pin={sourceSha:sha,releaseEvidence:'https://github.com/Nandemo-lab/car-evolution/actions/runs/123',managedAffiliate:true,approvedPurchasePaths:['/a.html','/b.html'],approvedValuationPaths:['/cars/noah.html']}
const input={site:'carvista.jp',sourceSha:sha,complete:true,programs:{gulliver:['https://carvista.jp/a.html'],carnext:['https://carvista.jp/cars/noah.html']}}
test('only missing canonical URLs are proposed and extra URLs are retained for review',()=>{
 const r=compareA8SubmissionInventory(pin,{...input,programs:{...input.programs,gulliver:[...input.programs.gulliver,'https://carvista.jp/c.html']}})
 assert.deepEqual(r.programs.gulliver.missing,['https://carvista.jp/b.html'])
 assert.deepEqual(r.programs.gulliver.extra,['https://carvista.jp/c.html'])
 assert.equal(r.programs.carnext.status,'match')
 assert.equal(r.outboundAdvertisingRequests,0)
})
test('partial export and stale pin are not treated as zero placements',()=>{
 for(const patch of [{complete:false},{sourceSha:'b'.repeat(40)}])assert.equal(compareA8SubmissionInventory(pin,{...input,...patch}).programs,null)
 assert.equal(compareA8SubmissionInventory(pin,{...input,programs:{gulliver:input.programs.gulliver}}).programs.carnext.status,'not-collected')
})
test('invalid hosts, queries, traversal, credentials and duplicate placements fail closed',()=>{
 for(const url of ['http://carvista.jp/a.html','https://carvista.jp/a.html?x=1','https://carvista.jp/cars/../a.html','https://carvista.jp@evil.example/a.html','https://carvista.jp/a.html'])
  assert.throws(()=>compareA8SubmissionInventory(pin,{...input,programs:{...input.programs,gulliver:[...input.programs.gulliver,url]}}))
})
test('exact complete inventory reports match',()=>{
 const r=compareA8SubmissionInventory(pin,{...input,programs:{...input.programs,gulliver:[...input.programs.gulliver,'https://carvista.jp/b.html']}})
 assert.equal(r.status,'match')
})
