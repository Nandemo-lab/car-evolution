import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const origin = 'https://carvista.jp'
const frozenSourceSha = 'b31727ecfa388ef861c2f3b3c5be039e8f9c7bd4'

// The frozen selection is score-ranked, while the published sitemap follows
// candidate source order. Compare exact membership without relying on ordering.
export function verifyWave5Baseline(xml, selection) {
  const baseline = selection.baselinePaths
  const added = selection.selected?.map(row => row.path)
  if (selection.sourceCandidateSha !== frozenSourceSha ||
      selection.baselineUrlCount !== 856 || baseline?.length !== 856 ||
      selection.targetCount !== 144 || added?.length !== 144 ||
      selection.candidateCount !== 1036 || selection.deferred?.length !== 36 ||
      new Set([...baseline, ...added]).size !== 1000) {
    throw new Error('Frozen fifth-wave identity or scope changed')
  }
  const rawUrls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, raw]) => raw)
  if ((xml.match(/<loc\b/g) ?? []).length !== rawUrls.length || rawUrls.length !== 856) {
    throw new Error('Published fifth-wave baseline sitemap is not exactly 856 URLs')
  }
  const paths = rawUrls.map(raw => {
    const url = new URL(raw)
    if (raw !== `${origin}${url.pathname}` || url.search || url.hash) {
      throw new Error('Published fifth-wave baseline has a foreign or noncanonical URL')
    }
    return url.pathname
  })
  const frozen = new Set(baseline)
  if (frozen.size !== 856 || new Set(paths).size !== 856 ||
      paths.some(path => !frozen.has(path))) {
    throw new Error('Published 856 URLs differ from the frozen fifth-wave baseline')
  }
  return { liveUrlCount: 856, frozenUrlCount: frozen.size }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [sitemapFile, selectionFile] = process.argv.slice(2)
  if (!sitemapFile || !selectionFile) {
    throw new Error('usage: verify-wave5-baseline.mjs LIVE_SITEMAP FIXED_SELECTION')
  }
  const [xml, selection] = await Promise.all([
    readFile(sitemapFile, 'utf8'),
    readFile(selectionFile, 'utf8').then(JSON.parse),
  ])
  console.log(JSON.stringify(verifyWave5Baseline(xml, selection)))
}
