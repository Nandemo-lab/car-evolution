import test from 'node:test'
import assert from 'node:assert/strict'
import { wave4Baseline, hasIndividualEvidence, selectWave5, frozenSource } from '../scripts/phase-q-wave5-select.mjs'

test('fifth-wave baseline preserves exact fourth-wave URL identity', () => {
  const wave4 = {
    baselineUrlCount: 661, targetCount: 195,
    sourceCandidateSha: '039a5739862a3b894d5c630d961fbe705caf1f5a',
    baselinePaths: Array.from({ length: 661 }, (_, i) => `/base-${i}.html`),
    selected: Array.from({ length: 195 }, (_, i) => ({ path: `/fourth-${i}.html` })),
  }
  const paths = [...wave4.baselinePaths, ...wave4.selected.map(row => row.path)]
  assert.deepEqual(wave4Baseline(paths, wave4), paths)
  assert.throws(() => wave4Baseline(paths.slice(1), wave4), /omits/)
  assert.throws(() => wave4Baseline(paths, { ...wave4, selected: [{ path: paths[0] }, ...wave4.selected.slice(1)] }), /duplicates/)
})

test('numeric comparison may replace a photograph only with exact table and decision link', () => {
  const signals = { officialSources: 2, substantiveCharacters: 1200, purchaseTerms: 9,
    image: 'no-image-evidence', exactFacts: 12, tableRows: 4, decisionLinks: 1, actionable: false }
  assert.equal(hasIndividualEvidence({ signals }), true)
  assert.equal(hasIndividualEvidence({ signals: { ...signals, officialSources: 0 } }), false)
  assert.equal(hasIndividualEvidence({ signals: { ...signals, tableRows: 0 } }), false)
  assert.equal(hasIndividualEvidence({ signals: { ...signals, exactFacts: 2 } }), false)
})

test('release selection refuses an unfrozen source before reading HTML', async () => {
  await assert.rejects(selectWave5({ sourceCandidateSha: 'a'.repeat(40) }), /frozen source/)
  await assert.rejects(selectWave5({ sourceCandidateSha: frozenSource, targetCount: 143 }), /exactly 100/)
})
