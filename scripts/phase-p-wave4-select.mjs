import { readFile, stat, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { sitemapPaths } from './release-diff.mjs'
import { assessWave2Page, assertSelectionBoundary } from './phase-n-wave2-select.mjs'
import { baselineXml } from './phase-o-wave3-select.mjs'

const fixedWave2 = new URL('../docs/operations/phase-n-wave2-urls.json', import.meta.url)
const fixedWave3 = new URL('../docs/operations/phase-o-wave3-urls.json', import.meta.url)
const wave2Sha = '8aec0800be174c069050e08f37b9ab34279119e4'
const wave3Sha = '37ba1da18c3207631598c660cc6dddba5d49ed9f'
// These cross-model guides pass structural checks but repeat the same generic
// buyer checklist with too little model-specific evidence. Rewrite and review
// the individual comparison before considering them for publication.
export const qualityHeldPaths = [
  '/vezel-rv-cx5-kf-stroller-cargo.html',
  '/nbox-jf5-delicamini-ba-daytrip.html',
  '/nbox-jf5-spacia-mk94-family-cargo.html',
  '/spacia-mk94-wagonr-smile-parking.html',
  '/wagonrsmile-none-jg3-door-choice.html',
]
const qualityHold = new Set(qualityHeldPaths)

export function fixedThirdWaveBaseline(candidateXml, wave2, wave3) {
  const candidate = sitemapPaths(candidateXml)
  if (new Set(candidate).size !== candidate.length) throw new Error('candidate sitemap repeats a URL')
  const wave2Paths = wave2.selected.map(row => row.path)
  const thirdPaths = wave3.selected.map(row => row.path)
  if (wave2.sourceCandidateSha !== wave2Sha || wave2.baselineUrlCount !== 261 ||
      wave2.targetCount !== 200 || wave2Paths.length !== 200 || new Set(wave2Paths).size !== 200 ||
      wave3.sourceCandidateSha !== wave3Sha || wave3.wave2SourceSha !== wave2Sha ||
      wave3.baselineUrlCount !== 461 || wave3.baselinePaths.length !== 461 ||
      wave3.targetCount !== 200 || thirdPaths.length !== 200 || new Set(thirdPaths).size !== 200 ||
      wave2Paths.some(path => !wave3.baselinePaths.includes(path)))
    throw new Error('fixed second- or third-wave scope changed')
  const baseline = [...wave3.baselinePaths, ...thirdPaths]
  if (new Set(baseline).size !== 661) throw new Error('third-wave baseline must have 661 unique URLs')
  const candidateSet = new Set(candidate)
  if (baseline.some(path => !candidateSet.has(path))) throw new Error('new source omits a fixed published candidate URL')
  const baselineSet = new Set(baseline)
  return candidate.filter(path => baselineSet.has(path))
}

export async function selectWave4({ dist, candidateXml, sourceCandidateSha, targetCount = 195, wave2, wave3 }) {
  if (!/^[0-9a-f]{40}$/.test(sourceCandidateSha)) throw new Error('full source SHA required')
  if (!Number.isInteger(targetCount) || targetCount < 189 || targetCount > 239)
    throw new Error('fourth wave must bring the 661 baseline into the 850-900 URL range')
  const candidatePaths = sitemapPaths(candidateXml)
  const candidateSet = new Set(candidatePaths)
  const baselinePaths = fixedThirdWaveBaseline(candidateXml, wave2, wave3)
  const baselineSet = new Set(baselinePaths)
  if (qualityHeldPaths.some(path => baselineSet.has(path) || !candidateSet.has(path)))
    throw new Error('quality hold overlaps protected baseline or is absent from source')
  const eligible = []
  for (const path of candidatePaths) {
    if (baselineSet.has(path)) continue
    const file = join(dist, path.slice(1))
    if (!(await stat(file)).isFile()) throw new Error(`${path}: built HTML missing`)
    const html = await readFile(file, 'utf8')
    await assertSelectionBoundary({ dist, path, html, candidateSet })
    if (qualityHold.has(path)) continue
    const row = assessWave2Page(path, html, baselineSet)
    if (row.signals.officialSources < 1 || row.signals.substantiveCharacters < 900 ||
        row.signals.purchaseTerms < 2 || row.signals.image === 'no-image-evidence') continue
    eligible.push(row)
  }
  eligible.sort((a, b) => b.score - a.score || a.path.localeCompare(b.path))
  const selected = []
  const families = new Map()
  for (const row of eligible) {
    if (selected.length === targetCount) break
    if ((families.get(row.family) ?? 0) >= 25) continue
    selected.push(row)
    families.set(row.family, (families.get(row.family) ?? 0) + 1)
  }
  if (selected.length < targetCount) {
    const selectedSet = new Set(selected.map(row => row.path))
    for (const row of eligible) {
      if (selected.length === targetCount) break
      if (selectedSet.has(row.path)) continue
      selected.push(row)
      families.set(row.family, (families.get(row.family) ?? 0) + 1)
    }
  }
  if (selected.length !== targetCount) throw new Error(`only ${selected.length} qualified fourth-wave URLs`)
  const selectedSet = new Set(selected.map(row => row.path))
  return {
    version: 1, sourceCandidateSha, wave2SourceSha: wave2Sha, wave3SourceSha: wave3Sha,
    baselineUrlCount: 661, baselinePaths, targetCount, candidateCount: candidatePaths.length,
    eligibleCount: eligible.length, deferredCount: candidatePaths.length - 661 - targetCount,
    policy: 'Individually cited purchase decisions with at least 900 substantive characters, safe canonical/image/links and topic diversity; five repetitive cross-model guides are quality-held; search intent is a proxy, not observed demand.',
    qualityHeldPaths,
    familyCounts: Object.fromEntries([...families].sort(([a], [b]) => a.localeCompare(b))),
    selected: selected.map(({ family, ...row }) => row),
    deferred: candidatePaths.filter(path => !baselineSet.has(path) && !selectedSet.has(path)),
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [candidateFile, dist, selectionFile, baselineFile, sha, count] = process.argv.slice(2)
  if (!candidateFile || !dist || !selectionFile || !baselineFile || !sha)
    throw new Error('usage: CANDIDATE_XML DIST SELECTION_JSON BASELINE_XML SOURCE_SHA [COUNT]')
  const [wave2, wave3, candidateXml] = await Promise.all([
    readFile(fixedWave2, 'utf8').then(JSON.parse), readFile(fixedWave3, 'utf8').then(JSON.parse),
    readFile(candidateFile, 'utf8'),
  ])
  const selected = await selectWave4({ dist, candidateXml, sourceCandidateSha: sha,
    targetCount: count ? Number(count) : 200, wave2, wave3 })
  await writeFile(selectionFile, JSON.stringify(selected, null, 2) + '\n')
  await writeFile(baselineFile, baselineXml(selected.baselinePaths))
  console.log(JSON.stringify({ sourceCandidateSha: sha, baseline: selected.baselinePaths.length,
    selected: selected.selected.length, eligible: selected.eligibleCount,
    deferred: selected.deferredCount, target: selected.baselinePaths.length + selected.selected.length }))
}
