import { createHash } from 'node:crypto'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const headers = ['cf-ray', 'cf-cache-status', 'age', 'etag', 'cache-control', 'content-type', 'location', 'server']
const historical = [
  '/legacy-bl-2006-20i-vs-20r-at-running-cost.html',
  '/legacy-bl-2006-20gt-vs-specb-5at.html',
  '/legacy-bl-2005-20gt-vs-specb-at-tire.html',
  '/alphard-20-2008-350x-vs-350s-ff-eight.html',
  '/alphard-20-2008-350g-vs-l-ff-seven-roof.html',
]
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex')

export function verifierErrors(logText) {
  for (const line of logText.trim().split('\n').reverse()) {
    try {
      const parsed = JSON.parse(line)
      if (Array.isArray(parsed.errors)) return parsed.errors
    } catch { /* earlier output can be plain text */ }
  }
  return []
}

async function probe(path, origin, fetchImpl, noCache) {
  try {
    const response = await fetchImpl(new URL(path, origin), {
      redirect: 'manual', cache: 'no-store', signal: AbortSignal.timeout(3000),
      ...(noCache ? { headers: { 'Cache-Control': 'no-cache', Pragma: 'no-cache' } } : {}),
    })
    const body = Buffer.from(await response.arrayBuffer())
    return {
      status: response.status, responseSha256: sha256(body), url: response.url,
      headers: Object.fromEntries(headers.filter(name => response.headers.has(name))
        .map(name => [name, response.headers.get(name)])),
    }
  } catch (error) { return { error: error.message } }
}

export async function captureEdgeEvidence({
  releaseDir, logText, expectedCount, origin = 'https://carvista.jp',
  fetchImpl = fetch, expectedVersion = null, cloudflareToken = null, cloudflareAccount = null,
  onProgress = async () => {},
}) {
  const sitemap = await readFile(join(releaseDir, 'sitemap.xml'), 'utf8')
  const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => new URL(url).pathname)
  if (paths.length !== expectedCount || new Set(paths).size !== expectedCount)
    throw new Error('Frozen release sitemap differs from expected URL count')
  const errors = verifierErrors(logText)
  const failed = [...new Set(errors.map(error => /^([^:]+):/.exec(error)?.[1]).filter(path => path?.startsWith('/') && paths.includes(path)))]
  // The complete release verifier already checks every URL. Keep this bounded
  // so collecting extra evidence cannot delay a rollback indefinitely.
  const selected = [...new Set([...failed.slice(0, 20),
    ...historical.filter(path => paths.includes(path)), '/sitemap.xml', '/', paths[1], paths.at(-1)])]
  const rows = []
  const activeWorker = { expectedVersion }
  const result = { checkedAt: new Date().toISOString(), origin, expectedUrls: expectedCount,
    actualUrls: paths.length, failedPaths: failed, omittedFailedPaths: failed.slice(20),
    verifierErrors: errors, activeWorker, rows, complete: false }
  await onProgress(result)
  for (let i = 0; i < selected.length; i += 5) {
    rows.push(...await Promise.all(selected.slice(i, i + 5).map(async path => {
      const file = join(releaseDir, path === '/' ? 'index.html' : path.slice(1))
      const packaged = await readFile(file).catch(error => {
        if (error.code === 'ENOENT') return null
        throw error
      })
      const [ordinary, noCache] = await Promise.all([
        probe(path, origin, fetchImpl, false), probe(path, origin, fetchImpl, true),
      ])
      return { path, packagedSha256: packaged ? sha256(packaged) : null, ordinary, noCache,
        matchesPackagedBytes: packaged ? ordinary.responseSha256 === sha256(packaged) : null }
    })))
    await onProgress(result)
  }
  if (cloudflareToken && cloudflareAccount) {
    try {
      const response = await fetchImpl(
        'https://api.cloudflare.com/client/v4/accounts/' + cloudflareAccount + '/workers/scripts/carvista-static/deployments?per_page=1',
        { headers: { Authorization: 'Bearer ' + cloudflareToken }, signal: AbortSignal.timeout(3000) })
      const body = await response.json()
      activeWorker.apiStatus = response.status
      activeWorker.versions = body.result?.deployments?.[0]?.versions?.map(({ version_id, percentage }) =>
        ({ version_id, percentage })) ?? []
    } catch (error) { activeWorker.error = error.message }
  }
  result.complete = true
  await onProgress(result)
  return result
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [releaseDir, logPath, outputPath, count] = process.argv.slice(2)
  if (!releaseDir || !logPath || !outputPath || !['856', '1000'].includes(count))
    throw new Error('usage: diagnose-staged-edge.mjs RELEASE_DIR VERIFIER_LOG OUTPUT_JSON 856|1000')
  await mkdir(dirname(outputPath), { recursive: true })
  const onProgress = async result => {
    const temporary = outputPath + '.tmp'
    await writeFile(temporary, JSON.stringify(result, null, 2) + '\\n')
    await rename(temporary, outputPath)
  }
  const result = await captureEdgeEvidence({
    releaseDir, logText: await readFile(logPath, 'utf8').catch(() => ''),
    expectedCount: Number(count), expectedVersion: process.env.EXPECTED_NEW_WORKER || null,
    cloudflareToken: process.env.CLOUDFLARE_API_TOKEN,
    cloudflareAccount: process.env.CLOUDFLARE_ACCOUNT_ID, onProgress,
  })
  console.log(JSON.stringify({ expectedUrls: result.expectedUrls,
    failures: result.failedPaths, sampled: result.rows.length, outputPath }))
}
