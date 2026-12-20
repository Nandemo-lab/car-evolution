import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { createTransportReader } from './night-live-release-transport.mjs'

const origin = process.env.RELEASE_ORIGIN || 'https://carvista.jp'
const releaseDist = process.env.RELEASE_DIST || 'dist'
const expected = [...(await readFile(`${releaseDist}/sitemap.xml`, 'utf8')).matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map(([, url]) => new URL(url).pathname)
const errors = []
const edgeFailures = []
const transport = createTransportReader()

if (expected.length < 121 || new Set(expected).size !== expected.length) {
  throw new Error(`Unexpected sitemap URL count: ${expected.length}`)
}

const fetchText = path => transport.read(new URL(path, origin))
const fetchBinary = (path, timeout) => transport.read(new URL(path, origin), {timeout,binary:true})

// Deploys are atomic, but an edge can briefly serve the previous sitemap.
let livePaths = []
let sitemapMatched = false
for (let attempt = 0; attempt < 4; attempt++) {
  const sitemap = await fetchText('/sitemap.xml')
  livePaths = [...sitemap.body.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map(([, url]) => new URL(url).pathname)
  if (sitemap.status === 200 && expected.length === livePaths.length &&
    expected.every((path, i) => path === livePaths[i])) { sitemapMatched = true; break }
  await new Promise(resolve => setTimeout(resolve, 3000))
}
if (!sitemapMatched || expected.length !== livePaths.length || expected.some((path, i) => path !== livePaths[i])) {
  throw new Error(`Production sitemap differs from build: ${livePaths.length}/${expected.length}`)
}

for (let i = 0; i < expected.length; i += 8) {
  await Promise.all(expected.slice(i, i + 8).map(async path => {
    try {
      const { status, body, url, headers } = await fetchText(path)
      const canonical = new URL(path, 'https://carvista.jp').href
      const selfCanonical = body.includes(`rel="canonical" href="${canonical}"`) ||
        body.includes(`href="${canonical}" rel="canonical"`)
      if (status !== 200) errors.push(`${path}: HTTP ${status}`)
      if (!selfCanonical) errors.push(`${path}: canonical`)
      if (status !== 200 || !selfCanonical) edgeFailures.push({
        path, status, selfCanonical, observedAt: new Date().toISOString(), url, headers,
        responseSha256: createHash('sha256').update(body).digest('hex'),
      })
    } catch (error) { errors.push(`${path}: ${error.message}`) }
  }))
}

for (const path of [
  '/fonts/ZenKakuGothicNew-Regular.woff2',
  '/fonts/ZenKakuGothicNew-Medium.woff2',
  '/fonts/ZenKakuGothicNew-Bold.woff2',
]) {
  try {
    const response = await fetchBinary(path,15000)
    if (response.status !== 200) errors.push(`${path}: HTTP ${response.status}`)
    else {
      const live = response.body
      const built = await readFile(`${releaseDist}${path}`)
      if (!live.equals(built)) errors.push(`${path}: font bytes differ`)
    }
  } catch (error) { errors.push(`${path}: ${error.message}`) }
}

let checkedImages = 0
if (process.env.VERIFY_LIVE_IMAGES === '1') {
  const original = (await readFile('docs/operations/approved-asset-sha256.txt', 'utf8')).trim().split('\n')
  const reviewed = (await readFile('docs/operations/top-reviewed-assets-sha256.txt', 'utf8')).trim().split('\n')
  if (original.length !== 357 || reviewed.length !== 7) throw new Error(`Unexpected image counts: ${original.length} original, ${reviewed.length} reviewed`)
  const lines = [...original, ...reviewed]
  for (let i = 0; i < lines.length; i += 8) {
    await Promise.all(lines.slice(i, i + 8).map(async line => {
      const match = /^([0-9a-f]{64})  (public\/.+)$/.exec(line)
      if (!match) { errors.push('Invalid image manifest line'); return }
      const [, hash, source] = match
      const path = `/${source.slice('public/'.length)}`
      try {
        const response = await fetchBinary(path,30000)
        if (response.status !== 200) { errors.push(`${path}: HTTP ${response.status}`); return }
        const liveHash = createHash('sha256').update(response.body).digest('hex')
        if (hash !== liveHash) errors.push(`${path}: live image bytes differ`)
        checkedImages++
      } catch (error) { errors.push(`${path}: ${error.message}`) }
    }))
  }
}

if (process.env.VERIFY_LIVE_IMAGES === '1' && checkedImages === 364) {
  const builtHome = await readFile(`${releaseDist}/index.html`, 'utf8')
  const liveHome = (await fetchText('/')).body
  const heroAssets = [...new Set([...builtHome.matchAll(/(?:src|srcset|href)="(\/assets\/voxy-90-forest-20261202-[^"]+)"/g)].map(([, path]) => path))]
  if (heroAssets.length !== 3) errors.push(`Unexpected approved VOXY hero asset count: ${heroAssets.length}`)
  for (const path of heroAssets) {
    try {
      if (!liveHome.includes(path)) errors.push(`Missing live VOXY hero reference: ${path}`)
      const response = await fetchBinary(path,30000)
      if (response.status !== 200) errors.push(`${path}: HTTP ${response.status}`)
      else if (!response.body.equals(await readFile(`${releaseDist}${path}`))) errors.push(`${path}: hero bytes differ`)
    } catch (error) { errors.push(`${path}: ${error.message}`) }
  }
}

console.log(JSON.stringify({ origin, releaseDist, urls: expected.length, fontFiles: 3, checkedImages, errors, edgeFailures, transportRetries: transport.retries }))
if (errors.length) process.exitCode = 1

