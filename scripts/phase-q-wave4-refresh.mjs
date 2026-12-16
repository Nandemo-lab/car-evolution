import { readFile, stat, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { sitemapPaths } from './release-diff.mjs'
import { assessWave2Page, assertSelectionBoundary } from './phase-n-wave2-select.mjs'
import { baselineXml } from './phase-o-wave3-select.mjs'

const originalFile = new URL('../docs/operations/phase-p-wave4-urls.json', import.meta.url)
export const refreshedSource = '40c45197353abae230e0759cb54047fff115a7e8'

export async function verifyRefreshedWave4({ dist, candidateXml, original, fixed }) {
  const candidates = sitemapPaths(candidateXml)
  const candidateSet = new Set(candidates)
  const baseline = original.baselinePaths
  const selected = original.selected.map(row => row.path)
  const included = new Set([...baseline, ...selected])
  if (original.sourceCandidateSha !== '039a5739862a3b894d5c630d961fbe705caf1f5a' ||
      original.baselineUrlCount !== 661 || original.targetCount !== 195 ||
      baseline.length !== 661 || selected.length !== 195 || included.size !== 856 ||
      fixed.sourceCandidateSha !== refreshedSource || fixed.originalFourthSourceSha !== original.sourceCandidateSha ||
      fixed.baselineUrlCount !== 661 || fixed.targetCount !== 195 ||
      fixed.candidateCount !== 999 || candidates.length !== 999 || fixed.deferredCount !== 143 ||
      JSON.stringify(fixed.baselinePaths) !== JSON.stringify(baseline) ||
      JSON.stringify(fixed.selected.map(row => row.path)) !== JSON.stringify(selected))
    throw new Error('refreshed fourth-wave identity drift')
  if ([...included].some(path => !candidateSet.has(path))) throw new Error('protected URL absent from repaired source')
  const deferred = candidates.filter(path => !included.has(path)).sort()
  if (JSON.stringify(deferred) !== JSON.stringify(fixed.deferred) ||
      JSON.stringify(original.qualityHeldPaths) !== JSON.stringify(fixed.qualityHeldPaths) ||
      fixed.qualityHeldPaths.some(path => included.has(path)))
    throw new Error('deferred or editorial hold drift')
  const baselineSet = new Set(baseline)
  for (const path of selected) {
    if (!(await stat(join(dist, path.slice(1)))).isFile()) throw new Error(`${path}: HTML absent`)
    const html = await readFile(join(dist, path.slice(1)), 'utf8')
    await assertSelectionBoundary({ dist, path, html, candidateSet })
    const s = assessWave2Page(path, html, baselineSet).signals
    if (s.officialSources < 1 || s.substantiveCharacters < 900 || s.purchaseTerms < 2 ||
        s.image === 'no-image-evidence')
      throw new Error(`${path}: original fourth-wave quality boundary regressed`)
  }
  return { baseline: baseline.length, selected: selected.length, deferred: deferred.length }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [candidateFile, dist, selectionFile, baselineFile] = process.argv.slice(2)
  if (!candidateFile || !dist || !selectionFile || !baselineFile)
    throw new Error('usage: CANDIDATE_XML DIST REFRESHED_MANIFEST BASELINE_XML')
  const [original, fixed, candidateXml] = await Promise.all([
    readFile(originalFile, 'utf8').then(JSON.parse),
    readFile(selectionFile, 'utf8').then(JSON.parse),
    readFile(candidateFile, 'utf8'),
  ])
  const summary = await verifyRefreshedWave4({ dist, candidateXml, original, fixed })
  await writeFile(baselineFile, baselineXml(fixed.baselinePaths))
  console.log(JSON.stringify({ sourceSha: refreshedSource, ...summary, target: 856 }))
}
