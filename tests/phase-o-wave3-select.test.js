import assert from 'node:assert/strict'
import test from 'node:test'
import { stagedBaseline } from '../scripts/phase-o-wave3-select.mjs'

const path = n => `/sample-${n}.html`
const xml = paths => `<urlset>${paths.map(p => `<url><loc>https://carvista.jp${p}</loc></url>`).join('')}</urlset>`
const first = ['/', ...Array.from({ length: 260 }, (_, i) => path(i))]
const second = Array.from({ length: 200 }, (_, i) => path(i + 260))
const third = [path(460)]
const source = xml([...first, ...second, ...third])
const wave2 = { baselineUrlCount: 261, targetCount: 200,
  sourceCandidateSha: '8aec0800be174c069050e08f37b9ab34279119e4',
  selected: second.map(p => ({ path: p })) }

test('third-wave staging preserves 261 live and all 200 fixed second-wave URLs', () => {
  const prepared = stagedBaseline(xml(first), source, wave2)
  assert.equal(prepared.paths.length, 461)
  assert.equal(prepared.publicationState, 'SECOND_WAVE_PENDING')
  assert.deepEqual(new Set(prepared.paths), new Set([...first, ...second]))
})

test('third-wave staging accepts the exact 461 live URL set', () => {
  const prepared = stagedBaseline(xml([...first, ...second]), source, wave2)
  assert.equal(prepared.publicationState, 'SECOND_WAVE_LIVE')
  assert.deepEqual(new Set(prepared.paths), new Set([...first, ...second]))
})

test('third-wave staging rejects missing fixed second-wave URLs, duplicate and unknown live URLs', () => {
  assert.throws(() => stagedBaseline(xml([...first, ...second.slice(0, -1), third[0]]), source, wave2), /differs/)
  assert.throws(() => stagedBaseline(xml([...first.slice(0, -1), first[0]]), source, wave2), /duplicate/)
  assert.throws(() => stagedBaseline(xml([...first.slice(0, -1), '/unknown.html']), source, wave2), /source omits/)
})
