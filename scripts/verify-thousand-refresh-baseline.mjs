import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { sitemapPaths } from './release-diff.mjs'

const wave5Source = 'b31727ecfa388ef861c2f3b3c5be039e8f9c7bd4'

export function verifyThousandRefreshBaseline({ liveXml, wave5CandidateXml, wave5Selection }) {
  const live = sitemapPaths(liveXml)
  const source = sitemapPaths(wave5CandidateXml)
  const baseline = wave5Selection.baselinePaths
  const selected = wave5Selection.selected?.map(row => row.path)
  const deferred = wave5Selection.deferred?.map(row => typeof row === 'string' ? row : row.path)
  if (wave5Selection.sourceCandidateSha !== wave5Source ||
      wave5Selection.baselineUrlCount !== 856 || baseline?.length !== 856 ||
      wave5Selection.targetCount !== 144 || selected?.length !== 144 ||
      wave5Selection.candidateCount !== 1036 || source.length !== 1036 ||
      deferred?.length !== 36 || live.length !== 1000) {
    throw new Error('Fifth-wave frozen source, selection or 1000 URL count differs')
  }
  const published = new Set([...baseline, ...selected])
  if (published.size !== 1000 || baseline.some(path => !source.includes(path)) ||
      selected.some(path => !source.includes(path)) ||
      JSON.stringify(source.filter(path => !published.has(path))) !== JSON.stringify(deferred)) {
    throw new Error('Fifth-wave fixed selection or deferred URLs differ from source')
  }
  const expected = source.filter(path => published.has(path))
  if (JSON.stringify(live) !== JSON.stringify(expected))
    throw new Error('Live 1000 URL sitemap differs from the exact fifth-wave publication order')
  return { sourceCandidateSha: wave5Source, liveUrlCount: 1000, deferredUrlCount: 36, baselinePaths: live }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [liveFile, sourceFile, selectionFile] = process.argv.slice(2)
  if (!liveFile || !sourceFile || !selectionFile)
    throw new Error('usage: verify-thousand-refresh-baseline.mjs LIVE_SITEMAP WAVE5_SOURCE_SITEMAP WAVE5_SELECTION')
  const result = verifyThousandRefreshBaseline({
    liveXml: await readFile(liveFile, 'utf8'),
    wave5CandidateXml: await readFile(sourceFile, 'utf8'),
    wave5Selection: JSON.parse(await readFile(selectionFile, 'utf8')),
  })
  console.log(JSON.stringify({ sourceCandidateSha: result.sourceCandidateSha,
    liveUrlCount: result.liveUrlCount, deferredUrlCount: result.deferredUrlCount }))
}
