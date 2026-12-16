import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { verifyScope } from '../scripts/phase-t-1010-candidate-gate.mjs'

const wave5 = JSON.parse(readFileSync(new URL('../docs/operations/phase-r-wave5-1000-urls.json', import.meta.url)))
const plan = JSON.parse(readFileSync(new URL('../docs/operations/phase-t-1010-candidates.json', import.meta.url)))
const livePaths = [...wave5.baselinePaths, ...wave5.selected.map(row => row.path)]
const candidatePaths = [...livePaths, ...plan.selectedPaths, ...plan.editorialHolds,
  ...plan.duplicatePaths, ...plan.belowEvidenceGate]

test('the next stage preserves 1000 exact URLs and excludes all 29 withheld pages', () => {
  const scope = verifyScope({ livePaths, candidatePaths, wave5, plan })
  assert.equal(scope.selected.length, 10)
  assert.equal(scope.excluded.length, 29)
  assert.equal(scope.expected.length, 1000)
})

test('missing live URL and changed source are blocked', () => {
  assert.throws(() => verifyScope({ livePaths, candidatePaths: candidatePaths.slice(1), wave5, plan }),
    /Frozen 1039 URL source/)
  assert.throws(() => verifyScope({ livePaths, candidatePaths, wave5, plan: { ...plan, sourceCandidateSha: '0'.repeat(40) } }),
    /Frozen release lineage/)
})

test('held, duplicate or weak pages cannot enter the 10 candidates', () => {
  const altered = { ...plan, selectedPaths: [...plan.selectedPaths.slice(1), plan.editorialHolds[0]] }
  assert.throws(() => verifyScope({ livePaths, candidatePaths, wave5, plan: altered }),
    /39 unpublished URLs/)
})
