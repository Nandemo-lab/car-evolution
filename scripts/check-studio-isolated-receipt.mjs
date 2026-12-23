// Verifies a fixed, independently reviewed source and repeatable visual evidence.
// This is an admission prerequisite, not authority to alter live production.
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {gunzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const [source,proof,candidate]=process.argv.slice(2)
assert.match(candidate,/^[a-f0-9]{40}$/)
const get=p=>readFileSync(join(proof,p)),hash=b=>createHash('sha256').update(b).digest('hex')
const r=JSON.parse(get('visual-review.json')),c=gunzipSync(get('catalogue-browser.json.gz')),d=gunzipSync(get('detail-browser.json.gz')),s=get('stage-diff.json'),h=JSON.parse(get('http.json'))
assert.equal(r.candidateSha,candidate)
assert.equal(hash(c),r.browserReportSha256)
assert.equal(hash(d),r.detailReportSha256)
assert.equal(hash(s),r.stageReportSha256)
const detail=JSON.parse(d),stage=JSON.parse(s)
assert.equal(detail.pass,true);assert.equal(detail.observations,86);assert.deepEqual(detail.failures,[])
assert.equal(detail.actualExternalRequests,0)
const profiles=JSON.parse(readFileSync(join(source,'docs/operations/vehicle-hero-framing-20261223.json'))).vehicles
const slugs=Object.keys(profiles).sort()
for(const w of [390,1440]){
 const rows=detail.rows.filter(x=>x.width===w)
 assert.deepEqual(rows.map(x=>x.slug).sort(),slugs)
 for(const x of rows){assert.equal(x.src,profiles[x.slug].image);assert.deepEqual(x.failures,[])}
}
assert.equal(stage.pass,true);assert.equal(stage.publicUrls,1018);assert.equal(stage.addedUrls,0);assert.equal(stage.withheldUrls,25)
assert.equal(stage.allOriginalAssetsByteExact,true);assert.equal(stage.releaseAllowed,false)
assert.equal(h.pass,true);assert.equal(h.publicUrls,1018);assert.equal(h.externalRequests,0);assert.deepEqual(h.failures,[])
const temp=mkdtempSync(join(tmpdir(),'cv-visual-'))
try{
 writeFileSync(join(temp,'browser.json'),c)
 execFileSync(process.execPath,[join(source,'scripts/check-studio-visual-approval.mjs'),join(proof,'visual-review.json'),join(temp,'browser.json'),candidate],{stdio:'inherit'})
}finally{rmSync(temp,{recursive:true,force:true})}
assert.equal(r.ownerApproval,false);assert.equal(r.publicationPerformed,false)
console.log('PASS: exact isolated technical+visual proof; HOLD: owner authorization and protected production workflow required.')
