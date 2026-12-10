import { readFile, stat, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { sitemapPaths } from './release-diff.mjs'
import { assessWave2Page, assertSelectionBoundary } from './phase-n-wave2-select.mjs'

const origin = 'https://carvista.jp'
const fixedWave2 = new URL('../docs/operations/phase-n-wave2-urls.json', import.meta.url)

export function stagedBaseline(currentXml, candidateXml, wave2) {
  const current = sitemapPaths(currentXml)
  const candidate = sitemapPaths(candidateXml)
  const selected = wave2.selected.map(row => row.path)
  if (wave2.baselineUrlCount !== 261 || wave2.targetCount !== 200 ||
      wave2.sourceCandidateSha !== '8aec0800be174c069050e08f37b9ab34279119e4' ||
      new Set(selected).size !== 200) throw new Error('fixed second-wave manifest changed')
  if (![261, 461].includes(current.length) || new Set(current).size !== current.length)
    throw new Error(`expected a unique 261 or 461 URL live sitemap, got ${current.length}`)
  const candidateSet = new Set(candidate)
  if (current.some(path => !candidateSet.has(path)) || selected.some(path => !candidateSet.has(path)))
    throw new Error('source omits a live or fixed second-wave URL')
  const currentSet = new Set(current)
  if (current.length === 461 && selected.some(path => !currentSet.has(path)))
    throw new Error('live 461 URL sitemap differs from the fixed second wave')
  if (current.length === 261 && selected.some(path => currentSet.has(path)))
    throw new Error('second-wave URL is already live in a 261 URL sitemap')
  const baseline = new Set([...current, ...selected])
  if (baseline.size !== 461) throw new Error('stage-three baseline must contain exactly 461 unique URLs')
  if (current.length === 461 && baseline.size !== currentSet.size)
    throw new Error('live 461 URL baseline changed')
  return { paths: candidate.filter(path => baseline.has(path)), liveCount: current.length,
    publicationState: current.length === 261 ? 'SECOND_WAVE_PENDING' : 'SECOND_WAVE_LIVE' }
}

export const baselineXml = paths => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map(path => `  <url><loc>${new URL(path, origin).href}</loc></url>`).join('\n')}\n</urlset>\n`

export async function selectWave3({ dist, currentXml, candidateXml, sourceCandidateSha, targetCount = 200, wave2 }) {
  if (!/^[0-9a-f]{40}$/.test(sourceCandidateSha)) throw new Error('full source SHA required')
  if (!Number.isInteger(targetCount) || targetCount < 200 || targetCount > 300)
    throw new Error('third wave requires 200-300 pages')
  const baseline = stagedBaseline(currentXml, candidateXml, wave2)
  const candidates = sitemapPaths(candidateXml)
  const candidateSet = new Set(candidates)
  const baselineSet = new Set(baseline.paths)
  const eligible = []
  for (const path of candidates) {
    if (baselineSet.has(path)) continue
    const file = join(dist, path.slice(1))
    if (!(await stat(file)).isFile()) throw new Error(`${path}: built HTML missing`)
    const html = await readFile(file, 'utf8')
    await assertSelectionBoundary({ dist, path, html, candidateSet })
    const row = assessWave2Page(path, html, baselineSet)
    if (row.signals.officialSources < 1 || row.signals.substantiveCharacters < 450 ||
        row.signals.purchaseTerms < 2 || row.signals.image === 'no-image-evidence') continue
    eligible.push(row)
  }
  eligible.sort((a, b) => b.score - a.score || a.path.localeCompare(b.path))
  const selected = []
  const counts = new Map()
  for (const row of eligible) {
    if (selected.length === targetCount) break
    if ((counts.get(row.family) ?? 0) >= 25) continue
    selected.push(row)
    counts.set(row.family, (counts.get(row.family) ?? 0) + 1)
  }
  if (selected.length < targetCount) {
    const picked = new Set(selected.map(row => row.path))
    for (const row of eligible) {
      if (selected.length === targetCount) break
      if (!picked.has(row.path)) selected.push(row)
    }
  }
  if (selected.length !== targetCount) throw new Error(`only ${selected.length} qualified third-wave URLs`)
  const selectedSet = new Set(selected.map(row => row.path))
  return { version: 1, sourceCandidateSha, wave2SourceSha: wave2.sourceCandidateSha,
    baselineUrlCount: 461, baselinePaths: baseline.paths, targetCount, candidateCount: candidates.length,
    eligibleCount: eligible.length, deferredCount: candidates.length - 461 - targetCount,
    policy: 'Official source and useful purchase decision; content, canonical, link and image checks; topical diversity. Intent is a proxy, not GSC volume.',
    familyCounts: Object.fromEntries([...counts].sort(([a], [b]) => a.localeCompare(b))),
    selected: selected.map(({ family, ...row }) => row),
    deferred: candidates.filter(path => !baselineSet.has(path) && !selectedSet.has(path)),
    baselinePublicationStateAtSelection: baseline.publicationState }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [currentFile, candidateFile, dist, selectionFile, baselineFile, sha, count] = process.argv.slice(2)
  if (!currentFile || !candidateFile || !dist || !selectionFile || !baselineFile || !sha)
    throw new Error('usage: CURRENT_XML CANDIDATE_XML DIST SELECTION_JSON BASELINE_XML SOURCE_SHA [COUNT]')
  const wave2 = JSON.parse(await readFile(fixedWave2, 'utf8'))
  const currentXml = await readFile(currentFile, 'utf8')
  const candidateXml = await readFile(candidateFile, 'utf8')
  const result = await selectWave3({ dist, currentXml, candidateXml, sourceCandidateSha: sha,
    targetCount: count ? Number(count) : 200, wave2 })
  const baseline = stagedBaseline(currentXml, candidateXml, wave2)
  await writeFile(selectionFile, JSON.stringify(result, null, 2) + '\n')
  await writeFile(baselineFile, baselineXml(baseline.paths))
  console.log(JSON.stringify({ sourceCandidateSha: sha, actualLive: baseline.liveCount,
    baseline: baseline.paths.length, selected: result.selected.length, eligible: result.eligibleCount,
    deferred: result.deferredCount, publicationState: baseline.publicationState }))
}
