import { createHash } from 'node:crypto'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const sourceSha = '93b7bf20dbf4048979774110070f5df0f81db896'
const historicalFailures = new Set([
  '/legacy-bl-2006-20i-vs-20r-at-running-cost.html',
  '/legacy-bl-2006-20gt-vs-specb-5at.html',
  '/legacy-bl-2005-20gt-vs-specb-at-tire.html',
  '/alphard-20-2008-350x-vs-350s-ff-eight.html',
  '/alphard-20-2008-350g-vs-l-ff-seven-roof.html',
])
const hash = value => createHash('sha256').update(value).digest('hex')
const headerNames = ['cf-ray', 'cf-cache-status', 'age', 'etag', 'cache-control', 'content-type', 'server', 'x-robots-tag']

export function fixedPaths(manifest) {
  const paths = [...manifest.baselinePaths, ...manifest.selected.map(row => row.path)]
  if (manifest.sourceCandidateSha !== sourceSha || manifest.baselinePaths.length !== 461 ||
      manifest.selected.length !== 200 || manifest.deferred.length !== 334 ||
      paths.length !== 661 || new Set(paths).size !== 661 ||
      [...historicalFailures].some(path => !paths.includes(path)))
    throw new Error('Frozen third-wave selection changed')
  return paths
}

async function probe(path, origin, fetchImpl, noCache = false) {
  try {
    const response = await fetchImpl(new URL(path, origin), {
      redirect: 'manual', signal: AbortSignal.timeout(12000),
      ...(noCache ? { headers: { 'Cache-Control': 'no-cache', Pragma: 'no-cache' } } : {}),
    })
    const body = Buffer.from(await response.arrayBuffer())
    const text = body.toString('utf8')
    const canonical = new URL(path, 'https://carvista.jp').href
    return { status: response.status, responseSha256: hash(body),
      headers: Object.fromEntries(headerNames.filter(key => response.headers.has(key))
        .map(key => [key, response.headers.get(key)])),
      ...(path === '/sitemap.xml' ? { bodyText: text } : {}),
      canonical: response.headers.get('content-type')?.includes('text/html') ?
        text.includes(`rel="canonical" href="${canonical}"`) ||
        text.includes(`href="${canonical}" rel="canonical"`) : false }
  } catch (error) { return { error: error.message } }
}

export async function auditWave3({ manifest, origin = 'https://carvista.jp', fetchImpl = fetch, concurrency = 8, onProgress = async () => {} }) {
  const paths = fixedPaths(manifest)
  const { bodyText, ...sitemap } = await probe('/sitemap.xml', origin, fetchImpl)
  let livePaths = []
  let validLiveOrigin = false
  try {
    const urls = [...(bodyText ?? '').matchAll(/<loc>([^<]+)<\\/loc>/g)]
      .map(([, raw]) => new URL(raw))
    validLiveOrigin = urls.every(url => url.origin === new URL(origin).origin && !url.search && !url.hash)
    livePaths = urls.map(url => url.pathname)
  } catch { /* preserve the response metadata for malformed XML */ }
  // The fixed manifest selects by purchase-value score, while the release
  // package emits the candidate sitemap in source order. Require exact 661
  // membership, or retention of all 661 after a separately approved later wave.
  const liveSet = new Set(livePaths)
  const sitemapMatches = sitemap.status === 200 && validLiveOrigin &&
    livePaths.length >= paths.length && liveSet.size === livePaths.length &&
    paths.every(path => liveSet.has(path))
  const rows = new Array(paths.length)
  const sitemapEvidence = { ...sitemap, actualUrls: livePaths.length,
    livePathsSha256: hash(livePaths.join('\n')),
    containsFrozenSelection: sitemapMatches, exactThirdWave: sitemapMatches && livePaths.length === paths.length }
  const snapshot = complete => {
    const checked = rows.filter(Boolean)
    const failures = checked.filter(row => row.ordinary.status !== 200 || !row.ordinary.canonical)
    return { checkedAt: new Date().toISOString(), origin, expectedUrls: 661,
      checkedPathsSha256: hash(paths.join('\n')), checkedUrls: checked.length,
      sitemap: sitemapEvidence, historical: checked.filter(row => historicalFailures.has(row.path)),
      failures, complete, passed: complete && sitemapMatches && failures.length === 0 }
  }
  // Preserve evidence even if the action is cancelled or times out midway.
  await onProgress(snapshot(false))
  let next = 0
  let completed = 0
  let immediateFailures = 0
  let writeChain = Promise.resolve()
  const checkpoint = async () => {
    const partial = snapshot(false)
    writeChain = writeChain.then(() => onProgress(partial))
    await writeChain
  }
  await Promise.all(Array.from({ length: concurrency }, async () => {
    for (;;) {
      const index = next++
      if (index >= paths.length) break
      const path = paths[index]
      const ordinary = await probe(path, origin, fetchImpl)
      const failure = ordinary.status !== 200 || ordinary.canonical !== true
      const row = { path, ordinary }
      rows[index] = row
      if (failure) {
        // Preserve the first failed edge responses before a no-cache retry can stall.
        if (immediateFailures++ < 5) await checkpoint()
        rows[index] = { ...row, noCache: await probe(path, origin, fetchImpl, true) }
      }
      completed++
      if (completed % 16 === 0) await checkpoint()
    }
  }))
  await writeChain
  const result = snapshot(true)
  await onProgress(result)
  return result
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [selectionFile, evidenceFile] = process.argv.slice(2)
  if (!selectionFile || !evidenceFile) throw new Error('usage: audit-postrelease-wave3.mjs SELECTION_JSON EVIDENCE_JSON')
  const manifest = JSON.parse(await readFile(selectionFile, 'utf8'))
  await mkdir(dirname(evidenceFile), { recursive: true })
  const onProgress = async snapshot => {
    const temporary = evidenceFile + '.tmp'
    await writeFile(temporary, JSON.stringify(snapshot, null, 2) + '\n')
    await rename(temporary, evidenceFile)
  }
  const result = await auditWave3({ manifest, onProgress })
  console.log(JSON.stringify({ checkedUrls: result.checkedUrls, sitemapMatches: result.sitemap.containsFrozenSelection,
    historical: result.historical.map(row => [row.path, row.ordinary.status]),
    failures: result.failures.map(row => [row.path, row.ordinary.status, row.noCache?.status]) }))
  if (!result.passed) process.exitCode = 1
}
