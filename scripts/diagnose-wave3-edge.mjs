import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

// Run only after a failed complete live audit, before rolling back. Keep the
// public response metadata so a later review can distinguish an old asset
// manifest, a cache response, and a persistent route-specific 404.
const [releaseDir, evidenceDir] = process.argv.slice(2)
if (!releaseDir || !evidenceDir) throw new Error('usage: diagnose-wave3-edge.mjs RELEASE_DIR EVIDENCE_DIR')
const failingPaths = [
  '/legacy-bl-2006-20i-vs-20r-at-running-cost.html',
  '/legacy-bl-2006-20gt-vs-specb-5at.html',
  '/legacy-bl-2005-20gt-vs-specb-at-tire.html',
  '/alphard-20-2008-350x-vs-350s-ff-eight.html',
  '/alphard-20-2008-350g-vs-l-ff-seven-roof.html',
]
const manifest = (await readFile(join(releaseDir, 'sitemap.xml'), 'utf8'))
const expected = [...manifest.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => new URL(url).pathname)
if (expected.length !== 661 || failingPaths.some(path => !expected.includes(path)))
  throw new Error('Frozen 661 URL package or five failure paths changed')
const hash = bytes => createHash('sha256').update(bytes).digest('hex')
const origin = process.env.RELEASE_ORIGIN || 'https://carvista.jp'
const samples = ['/sitemap.xml', ...failingPaths, '/', ...expected.filter(path => path !== '/' && !failingPaths.includes(path)).slice(0, 2)]
const rows = []
for (const path of samples) {
  const local = join(releaseDir, path === '/' ? 'index.html' : path.slice(1))
  const expectedBytes = await readFile(path === '/sitemap.xml' ? join(releaseDir, 'sitemap.xml') : local)
  const row = { path, packagedSha256: hash(expectedBytes) }
  try {
    const response = await fetch(origin + path, { cache: 'no-store', redirect: 'manual', signal: AbortSignal.timeout(15000) })
    const bytes = Buffer.from(await response.arrayBuffer())
    Object.assign(row, {
      status: response.status, responseSha256: hash(bytes), matchesPackagedBytes: bytes.equals(expectedBytes),
      url: response.url, headers: Object.fromEntries(['cf-ray', 'cf-cache-status', 'age', 'etag', 'cache-control', 'content-type', 'location']
        .filter(key => response.headers.has(key)).map(key => [key, response.headers.get(key)])),
    })
  } catch (error) { row.error = error.message }
  rows.push(row)
}
const activeWorker = { expectedVersion: process.env.EXPECTED_NEW_WORKER || null }
if (process.env.CLOUDFLARE_API_TOKEN && process.env.CLOUDFLARE_ACCOUNT_ID) {
  try {
    const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/workers/scripts/carvista-static/deployments?per_page=1`, {
      headers: { Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}` }, signal: AbortSignal.timeout(15000),
    })
    const data = await response.json()
    activeWorker.apiStatus = response.status
    activeWorker.versions = data.result?.deployments?.[0]?.versions?.map(({ version_id, percentage }) => ({ version_id, percentage })) ?? []
  } catch (error) { activeWorker.error = error.message }
}
const evidence = { checkedAt: new Date().toISOString(), origin, expectedUrls: expected.length, activeWorker, rows }
await mkdir(evidenceDir, { recursive: true })
await writeFile(join(evidenceDir, 'wave3-edge-diagnostics.json'), JSON.stringify(evidence, null, 2) + '\n')
console.log(JSON.stringify(evidence))
