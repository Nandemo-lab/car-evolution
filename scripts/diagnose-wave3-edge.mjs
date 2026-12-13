import { createHash } from 'node:crypto'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const failingPaths = [
  '/legacy-bl-2006-20i-vs-20r-at-running-cost.html',
  '/legacy-bl-2006-20gt-vs-specb-5at.html',
  '/legacy-bl-2005-20gt-vs-specb-at-tire.html',
  '/alphard-20-2008-350x-vs-350s-ff-eight.html',
  '/alphard-20-2008-350g-vs-l-ff-seven-roof.html',
]
const hash = bytes => createHash('sha256').update(bytes).digest('hex')

export async function diagnoseWave3Edge({
  releaseDir, evidenceDir, origin = process.env.RELEASE_ORIGIN || 'https://carvista.jp',
  fetchImpl = fetch, probeTimeoutMs = 3000,
  cloudflareToken = process.env.CLOUDFLARE_API_TOKEN,
  cloudflareAccountId = process.env.CLOUDFLARE_ACCOUNT_ID,
}) {
  const xml = await readFile(join(releaseDir, 'sitemap.xml'), 'utf8')
  const expected = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => new URL(url).pathname)
  if (expected.length !== 661 || failingPaths.some(path => !expected.includes(path))) {
    throw new Error('Frozen 661 URL package or five failure paths changed')
  }
  // Catch the five historical 404s first while rollback time is limited.
  const samples = [...failingPaths, '/sitemap.xml', '/',
    ...expected.filter(path => path !== '/' && !failingPaths.includes(path)).slice(0, 2)]
  const rows = []
  const activeWorker = { expectedVersion: process.env.EXPECTED_NEW_WORKER || null }
  const evidenceFile = join(evidenceDir, 'wave3-edge-diagnostics.json')
  let writeChain = Promise.resolve()
  const save = complete => {
    const report = { checkedAt: new Date().toISOString(), origin, expectedUrls: 661,
      checkedSamples: rows.length, expectedSamples: samples.length, complete, activeWorker, rows }
    const body = JSON.stringify(report, null, 2) + '\\n'
    const temporary = evidenceFile + '.tmp'
    writeChain = writeChain.then(async () => {
      await writeFile(temporary, body)
      await rename(temporary, evidenceFile)
    })
    return writeChain.then(() => report)
  }
  await mkdir(evidenceDir, { recursive: true })
  await save(false)
  // Capture the active Worker while probing the five historically failing
  // pages, so a bounded diagnostic can preserve both kinds of evidence.
  const workerProbe = (async () => {
    if (!cloudflareToken || !cloudflareAccountId) return
    try {
      const response = await fetchImpl(`https://api.cloudflare.com/client/v4/accounts/${cloudflareAccountId}/workers/scripts/carvista-static/deployments?per_page=1`, {
        headers: { Authorization: `Bearer ${cloudflareToken}` },
        signal: AbortSignal.timeout(probeTimeoutMs),
      })
      const data = await response.json()
      activeWorker.apiStatus = response.status
      activeWorker.versions = data.result?.deployments?.[0]?.versions
        ?.map(({ version_id, percentage }) => ({ version_id, percentage })) ?? []
    } catch (error) { activeWorker.error = error.message }
    await save(false)
  })()
  for (const path of samples) {
    const local = join(releaseDir, path === '/' ? 'index.html' : path.slice(1))
    const expectedBytes = await readFile(path === '/sitemap.xml' ? join(releaseDir, 'sitemap.xml') : local)
    const row = { path, packagedSha256: hash(expectedBytes) }
    try {
      const response = await fetchImpl(origin + path, {
        cache: 'no-store', redirect: 'manual', signal: AbortSignal.timeout(probeTimeoutMs),
      })
      const bytes = Buffer.from(await response.arrayBuffer())
      Object.assign(row, {
        status: response.status, responseSha256: hash(bytes), matchesPackagedBytes: bytes.equals(expectedBytes),
        url: response.url, headers: Object.fromEntries(
          ['cf-ray', 'cf-cache-status', 'age', 'etag', 'cache-control', 'content-type', 'location']
            .filter(key => response.headers.has(key)).map(key => [key, response.headers.get(key)])),
      })
    } catch (error) { row.error = error.message }
    rows.push(row)
    // A job timeout cannot erase all evidence or delay rollback for diagnostics.
    await save(false)
  }
  await workerProbe
  return save(true)
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const [releaseDir, evidenceDir] = process.argv.slice(2)
  if (!releaseDir || !evidenceDir) {
    throw new Error('usage: diagnose-wave3-edge.mjs RELEASE_DIR EVIDENCE_DIR')
  }
  console.log(JSON.stringify(await diagnoseWave3Edge({ releaseDir, evidenceDir })))
}
