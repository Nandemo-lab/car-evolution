import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { approvalEvidence, approvalMarkdown, compareSitemaps } from '../scripts/release-diff.mjs'

const sitemap = (...urls) => `<urlset>${urls.map(url => `<url><loc>https://carvista.jp${url}</loc></url>`).join('')}</urlset>`

test('release diff queues only new URLs while preserving existing paths', () => {
  const report = compareSitemaps(sitemap('/', '/cars/voxy.html'), sitemap('/', '/cars/voxy.html', '/new-guide.html'))
  assert.equal(report.previousUrlCount, 2)
  assert.equal(report.candidateUrlCount, 3)
  assert.deepEqual(report.indexingQueue, ['https://carvista.jp/new-guide.html'])
})

test('release diff blocks accidental deletion, duplicates, drafts and foreign hosts', () => {
  assert.throws(() => compareSitemaps(sitemap('/', '/cars/voxy.html'), sitemap('/')), /removes 1 production URLs/)
  assert.throws(() => compareSitemaps(sitemap('/'), sitemap('/', '/')), /duplicate sitemap URL/)
  assert.throws(() => compareSitemaps(sitemap('/'), sitemap('/', '/drafts/models/fit.html')), /draft leaked/)
  assert.throws(() => compareSitemaps(sitemap('/'), '<loc>https://example.com/x</loc>'), /unexpected sitemap URL/)
})

test('release evidence binds one exact candidate to the confirmed live baseline', () => {
  const report = compareSitemaps(sitemap('/', '/cars/voxy.html'), sitemap('/', '/cars/voxy.html', '/new-guide.html'))
  const baseline = {
    site: 'https://carvista.jp',
    lastOwnerConfirmedProduction: { sourceSha: 'a'.repeat(40), workerVersion: 'version', urlCount: 2 },
    protectedInvariants: ['images'],
    forbiddenWithoutOwnerApproval: ['deployment'],
  }
  const evidence = approvalEvidence(report, baseline, 'b'.repeat(40))
  assert.equal(evidence.approvalState, 'OWNER_APPROVAL_REQUIRED')
  assert.equal(evidence.publicationPerformed, false)
  assert.equal(evidence.candidate.newUrlCount, 1)
  assert.match(approvalMarkdown(evidence), /Production deployment: not performed/)
  assert.throws(() => approvalEvidence(report, { ...baseline, lastOwnerConfirmedProduction: { ...baseline.lastOwnerConfirmedProduction, urlCount: 3 } }, 'b'.repeat(40)), /differs from confirmed baseline/)
})

test('661 confirmed baseline refuses release evidence after a 461 URL rollback', () => {
  const live = Array.from({ length: 661 }, (_, i) => i ? `/published-${i}.html` : '/')
  const baseline = {
    site: 'https://carvista.jp',
    lastOwnerConfirmedProduction: { sourceSha: '93b7bf20dbf4048979774110070f5df0f81db896',
      workerVersion: '4da469c5-d5b0-4d78-9922-c87dad789d62', urlCount: 661 },
    protectedInvariants: [], forbiddenWithoutOwnerApproval: [],
  }
  const candidate = sitemap(...live, '/future.html')
  assert.equal(approvalEvidence(compareSitemaps(sitemap(...live), candidate), baseline, 'b'.repeat(40)).candidate.newUrlCount, 1)
  assert.throws(() => approvalEvidence(compareSitemaps(sitemap(...live.slice(0, 461)), candidate), baseline, 'b'.repeat(40)),
    /live URL count 461 differs from confirmed baseline 661/)
})

test('856 confirmed baseline rejects a 661 URL rollback', () => {
  const live = Array.from({ length: 856 }, (_, i) => i ? `/published-${i}.html` : '/')
  const baseline = {
    site: 'https://carvista.jp',
    lastOwnerConfirmedProduction: { sourceSha: '40c45197353abae230e0759cb54047fff115a7e8',
      workerVersion: '3db7b9b9-09b3-4eab-9be2-79e3364fa031', urlCount: 856 },
    protectedInvariants: [], forbiddenWithoutOwnerApproval: [],
  }
  const candidate = sitemap(...live, '/future.html')
  assert.equal(approvalEvidence(compareSitemaps(sitemap(...live), candidate), baseline, 'b'.repeat(40)).candidate.newUrlCount, 1)
  assert.throws(() => approvalEvidence(compareSitemaps(sitemap(...live.slice(0, 661)), candidate), baseline, 'b'.repeat(40)),
    /live URL count 661 differs from confirmed baseline 856/)
})

test('1000 confirmed baseline rejects a return to 856 URLs', () => {
  const live = Array.from({ length: 1000 }, (_, i) => i ? `/published-${i}.html` : '/')
  const baseline = {
    site: 'https://carvista.jp',
    lastOwnerConfirmedProduction: { sourceSha: 'b31727ecfa388ef861c2f3b3c5be039e8f9c7bd4',
      workerVersion: 'f9d99055-806e-4957-a545-c63c1c146358', urlCount: 1000 },
    protectedInvariants: [], forbiddenWithoutOwnerApproval: [],
  }
  const candidate = sitemap(...live, '/future.html')
  assert.equal(approvalEvidence(compareSitemaps(sitemap(...live), candidate), baseline, 'b'.repeat(40)).candidate.newUrlCount, 1)
  assert.throws(() => approvalEvidence(compareSitemaps(sitemap(...live.slice(0, 856)), candidate), baseline, 'b'.repeat(40)),
    /live URL count 856 differs from confirmed baseline 1000/)
})


test('1018 confirmed baseline rejects regression and same-count substituted paths',()=>{
  const live=Array.from({length:1018},(_,i)=>i===0?'/':`/published-${i}.html`)
  const baseline={site:'https://carvista.jp',lastOwnerConfirmedProduction:{sourceSha:'fda53b802c242b32d4abc0fde8de3f7c460ac88c',workerVersion:'45df0459-d8b4-422c-b8c5-35f046f5598e',urlCount:1018,publishedPathsSha256:createHash('sha256').update([...live].sort().join('\n')+'\n').digest('hex')}}
  const candidate=sitemap(...live,'/new.html')
  assert.equal(approvalEvidence(compareSitemaps(sitemap(...live),candidate),baseline,'b'.repeat(40)).candidate.newUrlCount,1)
  assert.throws(()=>approvalEvidence(compareSitemaps(sitemap(...live.slice(0,1010)),candidate),baseline,'b'.repeat(40)),/live URL count 1010 differs from confirmed baseline 1018/)
  const altered=[...live.slice(0,-1),'/replacement.html']
  assert.throws(()=>approvalEvidence(compareSitemaps(sitemap(...altered),sitemap(...altered,'/new.html')),baseline,'b'.repeat(40)),/path digest differs from confirmed baseline/)
})
