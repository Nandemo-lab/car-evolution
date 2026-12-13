import { readFile, stat, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { sitemapPaths } from './release-diff.mjs'
import { assessWave2Page, assertSelectionBoundary } from './phase-n-wave2-select.mjs'
import { baselineXml } from './phase-o-wave3-select.mjs'
import { hasIndividualEvidence } from './phase-q-wave5-select.mjs'

// Source and selection are independent: later development cannot silently
// change the HTML behind an already reviewed release manifest.
export const frozenSource = 'b31727ecfa388ef861c2f3b3c5be039e8f9c7bd4'
const wave5File = new URL('../docs/operations/phase-q-wave5-urls.json', import.meta.url)

export async function selectWave5({ dist, candidateXml, wave5, sourceSha, targetCount = 144 }) {
  if (sourceSha !== frozenSource || targetCount !== 144) throw new Error('unreviewed release source or scope')
  const candidates = sitemapPaths(candidateXml)
  if (candidates.length !== 1036 || new Set(candidates).size !== candidates.length)
    throw new Error('development source is no longer the reviewed 1036 routes')
  if (wave5.baselinePaths.length !== 856 || wave5.selected.length !== 100 ||
      wave5.sourceCandidateSha !== '40c45197353abae230e0759cb54047fff115a7e8')
    throw new Error('prior 956-route selection changed')
  const baselinePaths = [...wave5.baselinePaths]
  const baseline = new Set(baselinePaths)
  const previous = new Set(wave5.selected.map(row => row.path))
  const candidateSet = new Set(candidates)
  if (baseline.size !== 856 || previous.size !== 100 ||
      [...baseline, ...previous].some(path => !candidateSet.has(path)))
    throw new Error('source drops an earlier stage route')
  const holds = new Set(wave5.qualityHeldPaths)
  if (holds.size !== 5 || [...holds].some(path => baseline.has(path) || previous.has(path) || !candidateSet.has(path)))
    throw new Error('editorial holds changed')
  const previousRows = []
  for (const path of wave5.selected.map(row => row.path)) {
    const html = await readFile(join(dist, path.slice(1)), 'utf8')
    await assertSelectionBoundary({ dist, path, html, candidateSet })
    const row = assessWave2Page(path, html, baseline)
    if (!hasIndividualEvidence(row)) throw new Error(`${path}: prior selected route lost evidence`)
    previousRows.push(row)
  }
  const previousBaseline = new Set([...baseline, ...previous])
  const eligible = []
  for (const path of candidates) {
    if (previousBaseline.has(path)) continue
    const file = join(dist, path.slice(1))
    if (!(await stat(file)).isFile()) throw new Error(`${path}: missing HTML`)
    const html = await readFile(file, 'utf8')
    await assertSelectionBoundary({ dist, path, html, candidateSet })
    if (holds.has(path)) continue
    const row = assessWave2Page(path, html, previousBaseline)
    if (hasIndividualEvidence(row)) eligible.push(row)
  }
  eligible.sort((a, b) => b.score - a.score || a.path.localeCompare(b.path))
  if (eligible.length < targetCount - previousRows.length)
    throw new Error(`only ${eligible.length} new evidence-backed routes qualify; do not fill the quota`)
  const selected = [...previousRows, ...eligible.slice(0, targetCount - previousRows.length)]
  const selectedSet = new Set(selected.map(row => row.path))
  return {
    version: 1, sourceCandidateSha: sourceSha, previousSelectionSha: wave5.sourceCandidateSha,
    baselineUrlCount: 856, baselinePaths, targetCount, candidateCount: candidates.length,
    eligibleCount: previousRows.length + eligible.length, qualityHeldPaths: [...holds],
    selected, deferred: candidates.filter(path => !baseline.has(path) && !selectedSet.has(path)),
    policy: 'Official source and individual decision evidence; five editorial holds remain excluded. Selection score is not measured search demand.',
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [candidateFile, dist, selectionFile, baselineFile, sourceSha] = process.argv.slice(2)
  if (!candidateFile || !dist || !selectionFile || !baselineFile || !sourceSha)
    throw new Error('usage: CANDIDATE_XML DIST SELECTION_JSON BASELINE_XML SOURCE_SHA')
  const [wave5, candidateXml] = await Promise.all([
    readFile(wave5File, 'utf8').then(JSON.parse), readFile(candidateFile, 'utf8'),
  ])
  const selection = await selectWave5({ dist, candidateXml, wave5, sourceSha })
  await writeFile(selectionFile, JSON.stringify(selection, null, 2) + '\n')
  await writeFile(baselineFile, baselineXml(selection.baselinePaths))
  console.log(JSON.stringify({ sourceSha, baseline: 856, selected: 144,
    eligible: selection.eligibleCount, deferred: selection.deferred.length, staged: 1000 }))
}
