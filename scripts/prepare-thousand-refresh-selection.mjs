import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { sitemapPaths } from './release-diff.mjs'
import { verifyThousandRefreshBaseline } from './verify-thousand-refresh-baseline.mjs'

export function prepareThousandRefreshSelection({
  liveXml, wave5CandidateXml, wave5Selection, refreshCandidateXml, sourceSha,
}) {
  if (!/^[0-9a-f]{40}$/.test(sourceSha)) throw new Error('Reviewed refresh source must be a full SHA')
  const { baselinePaths } = verifyThousandRefreshBaseline({ liveXml, wave5CandidateXml, wave5Selection })
  const candidate = sitemapPaths(refreshCandidateXml)
  const candidateSet = new Set(candidate)
  const published = new Set(baselinePaths)
  const missing = baselinePaths.filter(path => !candidateSet.has(path))
  if (missing.length) throw new Error(`Refresh candidate omits ${missing.length} published URLs`)
  const deferred = candidate.filter(path => !published.has(path))
  return {
    version: 1,
    releaseType: 'production-refresh-1000',
    sourceCandidateSha: sourceSha,
    upstreamWave5SourceSha: wave5Selection.sourceCandidateSha,
    baselineUrlCount: 1000,
    baselinePaths,
    targetCount: 0,
    selected: [],
    candidateCount: candidate.length,
    deferredCount: deferred.length,
    deferred,
    policy: 'Preserve all 1000 published paths; refresh their content only; withhold every extra candidate URL',
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [liveFile, wave5SourceFile, wave5SelectionFile, candidateFile, sourceSha, outputFile] = process.argv.slice(2)
  if (!liveFile || !wave5SourceFile || !wave5SelectionFile || !candidateFile || !sourceSha || !outputFile)
    throw new Error('usage: prepare-thousand-refresh-selection.mjs LIVE1000 WAVE5_SOURCE_SITEMAP WAVE5_SELECTION REFRESH_CANDIDATE_SITEMAP SOURCE_SHA OUTPUT_JSON')
  const selection = prepareThousandRefreshSelection({
    liveXml: await readFile(liveFile, 'utf8'),
    wave5CandidateXml: await readFile(wave5SourceFile, 'utf8'),
    wave5Selection: JSON.parse(await readFile(wave5SelectionFile, 'utf8')),
    refreshCandidateXml: await readFile(candidateFile, 'utf8'), sourceSha,
  })
  await writeFile(outputFile, JSON.stringify(selection, null, 2) + '\n')
  console.log(JSON.stringify({ sourceSha, baselineUrlCount: 1000,
    candidateCount: selection.candidateCount, deferredCount: selection.deferredCount }))
}
