import { readFile, stat, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { sitemapPaths } from './release-diff.mjs'
import { assessWave2Page, assertSelectionBoundary } from './phase-n-wave2-select.mjs'
import { baselineXml } from './phase-o-wave3-select.mjs'

export const frozenSource = '40c45197353abae230e0759cb54047fff115a7e8'
const wave4File = new URL('../docs/operations/phase-p-wave4-urls.json', import.meta.url)

export function wave4Baseline(candidatePaths, wave4) {
  if (wave4.baselineUrlCount !== 661 || wave4.targetCount !== 195 ||
      wave4.baselinePaths.length !== 661 || wave4.selected.length !== 195 ||
      wave4.sourceCandidateSha !== '039a5739862a3b894d5c630d961fbe705caf1f5a') {
    throw new Error('fourth-wave fixed scope changed')
  }
  const baseline = [...wave4.baselinePaths, ...wave4.selected.map(row => row.path)]
  if (new Set(baseline).size !== 856 || baseline.some(path => !candidatePaths.includes(path))) {
    throw new Error('source omits or duplicates a protected candidate URL')
  }
  return baseline
}

// A cited comparison can be useful without a vehicle photograph when the
// exact quantities, side-by-side table and decision link answer its question.
export function hasIndividualEvidence(row) {
  const s = row.signals
  return s.officialSources >= 1 && s.substantiveCharacters >= 1000 &&
    s.purchaseTerms >= 5 && (
      s.image !== 'no-image-evidence' ||
      (s.exactFacts >= 8 && s.tableRows >= 3 && s.decisionLinks >= 1) ||
      (s.officialSources >= 2 && s.exactFacts >= 10 && s.actionable && s.decisionLinks >= 1)
    )
}

export async function selectWave5({ dist, candidateXml, wave4, sourceCandidateSha, targetCount = 100 }) {
  if (sourceCandidateSha !== frozenSource) throw new Error('frozen source SHA changed')
  if (targetCount !== 100) throw new Error('fifth-wave review fixes exactly 100 additions')
  const candidates = sitemapPaths(candidateXml)
  if (new Set(candidates).size !== candidates.length) throw new Error('duplicate source URL')
  const candidateSet = new Set(candidates)
  const baselinePaths = wave4Baseline(candidates, wave4)
  const baseline = new Set(baselinePaths)
  const hold = new Set(wave4.qualityHeldPaths)
  if (hold.size !== 5 || [...hold].some(path => baseline.has(path) || !candidateSet.has(path)))
    throw new Error('five editorial holds changed')
  const eligible = []
  for (const path of candidates) {
    if (baseline.has(path)) continue
    if (!(await stat(join(dist, path.slice(1)))).isFile()) throw new Error(`${path}: missing HTML`)
    const html = await readFile(join(dist, path.slice(1)), 'utf8')
    await assertSelectionBoundary({ dist, path, html, candidateSet })
    if (hold.has(path)) continue
    const row = assessWave2Page(path, html, baseline)
    if (hasIndividualEvidence(row)) eligible.push(row)
  }
  eligible.sort((a, b) => b.score - a.score || a.path.localeCompare(b.path))
  if (eligible.length < targetCount) throw new Error(`only ${eligible.length} source-backed pages qualify`)
  const selected = eligible.slice(0, targetCount)
  const selectedSet = new Set(selected.map(row => row.path))
  return {
    version: 1, sourceCandidateSha, wave4SourceSha: wave4.sourceCandidateSha,
    baselineUrlCount: 856, baselinePaths, targetCount,
    candidateCount: candidates.length, eligibleCount: eligible.length,
    deferredCount: candidates.length - baseline.length - selected.length,
    qualityHeldPaths: [...hold],
    policy: 'Source-backed decision, exact numeric comparison or image evidence; five repetitive guides withheld. Scores proxy intent, not measured traffic.',
    selected, deferred: candidates.filter(path => !baseline.has(path) && !selectedSet.has(path)),
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [candidateFile, dist, selectionFile, baselineFile, sourceSha] = process.argv.slice(2)
  if (!candidateFile || !dist || !selectionFile || !baselineFile || !sourceSha)
    throw new Error('usage: CANDIDATE_XML DIST SELECTION_JSON BASELINE_XML SOURCE_SHA')
  const [wave4, candidateXml] = await Promise.all([
    readFile(wave4File, 'utf8').then(JSON.parse), readFile(candidateFile, 'utf8'),
  ])
  const selection = await selectWave5({ dist, candidateXml, wave4, sourceCandidateSha: sourceSha })
  await writeFile(selectionFile, JSON.stringify(selection, null, 2) + '\n')
  await writeFile(baselineFile, baselineXml(selection.baselinePaths))
  console.log(JSON.stringify({ sourceSha, baseline: selection.baselinePaths.length,
    selected: selection.selected.length, eligible: selection.eligibleCount,
    deferred: selection.deferred.length, target: selection.baselinePaths.length + selection.selected.length }))
}
