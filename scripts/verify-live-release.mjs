import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'

const origin = process.env.RELEASE_ORIGIN || 'https://carvista.jp'
const releaseDist = process.env.RELEASE_DIST || 'dist'
const expected = [...(await readFile(`${releaseDist}/sitemap.xml`, 'utf8')).matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map(([, url]) => new URL(url).pathname)
const errors = []
const edgeFailures = []

if (expected.length < 121 || new Set(expected).size !== expected.length) {
  throw new Error(`Unexpected sitemap URL count: ${expected.length}`)
}

const fetchText = async (path) => {
  const response = await fetch(new URL(path, origin), { signal: AbortSignal.timeout(15000) })
  return { status: response.status, body: await response.text(), url: response.url,
    headers: Object.fromEntries(['cf-ray', 'cf-cache-status', 'cache-control', 'content-type', 'server']
      .map(name => [name, response.headers.get(name)]).filter(([, value]) => value)) }
}

// Deploys are atomic, but an edge can briefly serve the previous sitemap.
let livePaths = []
for (let attempt = 0; attempt < 4; attempt++) {
  const sitemap = await fetchText('/sitemap.xml')
  livePaths = [...sitemap.body.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map(([, url]) => new URL(url).pathname)
  if (sitemap.status === 200 && expected.length === livePaths.length &&
    expected.every((path, i) => path === livePaths[i])) break
  await new Promise(resolve => setTimeout(resolve, 3000))
}
if (expected.length !== livePaths.length || expected.some((path, i) => path !== livePaths[i])) {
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
    const response = await fetch(new URL(path, origin), { signal: AbortSignal.timeout(15000) })
    if (response.status !== 200) errors.push(`${path}: HTTP ${response.status}`)
    else {
      const live = Buffer.from(await response.arrayBuffer())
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
        const response = await fetch(new URL(path, origin), { signal: AbortSignal.timeout(30000) })
        if (response.status !== 200) { errors.push(`${path}: HTTP ${response.status}`); return }
        const liveHash = createHash('sha256').update(Buffer.from(await response.arrayBuffer())).digest('hex')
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
      const response = await fetch(new URL(path, origin), { signal: AbortSignal.timeout(30000) })
      if (response.status !== 200) errors.push(`${path}: HTTP ${response.status}`)
      else if (!Buffer.from(await response.arrayBuffer()).equals(await readFile(`${releaseDist}${path}`))) errors.push(`${path}: hero bytes differ`)
    } catch (error) { errors.push(`${path}: ${error.message}`) }
  }
}

console.log(JSON.stringify({ origin, releaseDist, urls: expected.length, fontFiles: 3, checkedImages, errors, edgeFailures }))
if (errors.length) process.exitCode = 1
