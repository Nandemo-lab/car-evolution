// Fail-closed release admission. This deliberately does NOT infer visual
// approval from image width, direction labels, a successful CI job or tests.
// Candidate evidence must be independently reviewed and bound to exact bytes.
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {studioVehicleProfiles} from '../src/studio-card-presentation.js'
const [evidenceFile,browserFile,candidateSha]=process.argv.slice(2)
if(!evidenceFile||!browserFile||!candidateSha)throw Error('usage: check-studio-visual-approval EVIDENCE BROWSER_RESULT CANDIDATE_SHA')
const sha=b=>createHash('sha256').update(b).digest('hex')
const e=JSON.parse(readFileSync(evidenceFile))
const browserBytes=readFileSync(browserFile), browser=JSON.parse(browserBytes)
const slugs=Object.keys(studioVehicleProfiles).sort()
assert.match(candidateSha,/^[a-f0-9]{40}$/)
assert.equal(e.candidateSha,candidateSha)
assert.equal(e.browserReportSha256,sha(browserBytes))
assert.equal(browser.pass,true)
assert.deepEqual(browser.failures,[])
for(const w of [375,390,430,1440])for(const js of [false,true]){
 const rows=browser.rows.filter(r=>r.width===w&&r.js===js)
 assert.deepEqual(rows.map(r=>r.slug).sort(),slugs)
 for(const r of rows)assert.equal(r.source,studioVehicleProfiles[r.slug].image,'image drift '+r.slug)
}
assert.equal(e.reference,'voxy')
assert.equal(e.reviewers.length,3)
assert.equal(new Set(e.reviewers.map(r=>r.reviewerId)).size,3)
for(const r of e.reviewers){
 assert.ok(r.reviewerId&&r.specialty&&r.reviewedAt)
 assert.ok(Number.isFinite(r.score)&&r.score>=90&&r.score<=100,'independent reviewer not passed')
 assert.deepEqual(r.unresolved,[])
 assert.deepEqual(Object.keys(r.vehicles).sort(),slugs)
 for(const slug of slugs){
  const v=r.vehicles[slug],p=studioVehicleProfiles[slug]
  assert.equal(v.sha256,p.sha256,slug)
  for(const k of ['pose','identity','scale','crop','background','homepageAndDetail'])assert.equal(v[k],'pass',r.reviewerId+' '+slug+' '+k)
  assert.ok(v.notes&&v.notes.trim(),r.reviewerId+' '+slug+' missing actual inspection notes')
 }
}
console.log('All exact candidate assets, browser rows and independent visual approvals admitted; owner production authorization remains separately required.')
