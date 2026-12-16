import assert from 'node:assert/strict'
import test from 'node:test'
import { prepareThousandRefreshSelection } from '../scripts/prepare-thousand-refresh-selection.mjs'
import { verifyThousandRefreshBaseline } from '../scripts/verify-thousand-refresh-baseline.mjs'

const xml = paths => `<urlset>${paths.map(path => `<loc>https://carvista.jp${path}</loc>`).join('')}</urlset>`

test('1000 URL refresh accepts only the exact fifth-wave ordered publication', () => {
  const source = ['/', ...Array.from({ length: 1035 }, (_, i) => `/page-${i}.html`)]
  const baseline = source.slice(0, 856)
  const remaining = source.slice(856)
  const deferred = remaining.filter((_, i) => i % 5 === 0)
  const selected = remaining.filter((_, i) => i % 5 !== 0)
  assert.equal(selected.length, 144)
  assert.equal(deferred.length, 36)
  const selection = {
    sourceCandidateSha: 'b31727ecfa388ef861c2f3b3c5be039e8f9c7bd4',
    baselineUrlCount: 856, baselinePaths: baseline, targetCount: 144,
    candidateCount: 1036, selected: selected.map(path => ({ path })), deferred,
  }
  const published = source.filter(path => !deferred.includes(path))
  const verify = (paths = published, fixed = selection, candidates = source) =>
    verifyThousandRefreshBaseline({ liveXml: xml(paths), wave5CandidateXml: xml(candidates), wave5Selection: fixed })
  assert.deepEqual(verify().baselinePaths, published)
  assert.equal(verify().deferredUrlCount, 36)
  assert.throws(() => verify(published.slice(0, -1)), /1000 URL count differs/)
  assert.throws(() => verify([published[1], published[0], ...published.slice(2)]), /exact fifth-wave publication order/)
  assert.throws(() => verify([...published.slice(0, -1), deferred[0]]), /exact fifth-wave publication order/)
  assert.throws(() => verify(published, { ...selection, sourceCandidateSha: 'e'.repeat(40) }), /frozen source/)
  assert.throws(() => verify(published, { ...selection, deferred: [...deferred.slice(0, -1), selected[0]] }), /deferred URLs differ/)
  assert.throws(() => verify(published, selection, [...source.slice(0, -1), source[0]]), /duplicate sitemap URL/)

  const refreshSource = [...source, ...Array.from({ length: 3 }, (_, i) => `/new-${i}.html`)]
  const prepared = prepareThousandRefreshSelection({ liveXml: xml(published),
    wave5CandidateXml: xml(source), wave5Selection: selection,
    refreshCandidateXml: xml(refreshSource), sourceSha: 'd'.repeat(40) })
  assert.equal(prepared.baselineUrlCount, 1000)
  assert.equal(prepared.candidateCount, 1039)
  assert.equal(prepared.deferredCount, 39)
  assert.equal(prepared.selected.length, 0)
  assert.deepEqual(prepared.deferred, [...deferred, '/new-0.html', '/new-1.html', '/new-2.html'])
  assert.throws(() => prepareThousandRefreshSelection({ liveXml: xml(published),
    wave5CandidateXml: xml(source), wave5Selection: selection,
    refreshCandidateXml: xml(refreshSource.slice(1)), sourceSha: 'd'.repeat(40) }), /omits 1 published URLs/)
})
