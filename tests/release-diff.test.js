import test from 'node:test'
import assert from 'node:assert/strict'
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
