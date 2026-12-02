import { readFile, readdir } from 'node:fs/promises'
import { createHash } from 'node:crypto'

const origin = process.env.RELEASE_ORIGIN || 'https://carvista.jp'
const expected = [...(await readFile('dist/sitemap.xml', 'utf8')).matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map(([, url]) => new URL(url).pathname)
const errors = []

if (expected.length < 111 || new Set(expected).size !== expected.length) {
  throw new Error(`Unexpected or duplicate sitemap URL count: ${expected.length}`)
}

const fetchText = async (path) => {
  const response = await fetch(new URL(path, origin), { signal: AbortSignal.timeout(15000) })
  return { status: response.status, body: await response.text() }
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
      const { status, body } = await fetchText(path)
      const canonical = new URL(path, 'https://carvista.jp').href
      if (status !== 200) errors.push(`${path}: HTTP ${status}`)
      if (!body.includes(`rel="canonical" href="${canonical}"`) &&
        !body.includes(`href="${canonical}" rel="canonical"`)) errors.push(`${path}: canonical`)
    } catch (error) { errors.push(`${path}: ${error.message}`) }
  }))
}

// The approved 111-URL candidate uses the system font stack. Inspect the
// actual build so a later approved font asset cannot silently go missing.
const fontPaths = new Set()
const inspectAssets = async (dir) => {
  for (const item of await readdir(dir, { withFileTypes: true })) {
    const path = `${dir}/${item.name}`
    if (item.isDirectory()) await inspectAssets(path)
    else if (/\.(?:html|css|js|mjs)$/.test(item.name)) {
      const body = await readFile(path, 'utf8')
      for (const match of body.matchAll(/\/fonts\/[\w.-]+\.woff2/g)) fontPaths.add(match[0])
    } else if (path.startsWith('dist/fonts/') && item.name.endsWith('.woff2')) {
      fontPaths.add(`/${path.slice('dist/'.length)}`)
    }
  }
}
await inspectAssets('dist')

for (const path of fontPaths) {
  try {
    const response = await fetch(new URL(path, origin), { signal: AbortSignal.timeout(15000) })
    if (response.status !== 200) errors.push(`${path}: HTTP ${response.status}`)
    else {
      const live = Buffer.from(await response.arrayBuffer())
      const built = await readFile(`dist${path}`)
      if (!live.equals(built)) errors.push(`${path}: font bytes differ`)
    }
  } catch (error) { errors.push(`${path}: ${error.message}`) }
}

const builtHome = await readFile('dist/index.html', 'utf8')
const liveHome = (await fetchText('/')).body
for (const marker of ['voxy-90-forest-20261202', 'year-finder', 'maker-filter', 'ca-pub-7907331904833321', 'rel="canonical" href="https://carvista.jp/"']) {
  if (!liveHome.includes(marker)) errors.push(`Missing approved TOP marker: ${marker}`)
}
if (/noindex/i.test(liveHome)) errors.push('Unexpected live noindex')
const heroAssets = [...new Set([...builtHome.matchAll(/(?:src|srcset|href)="(\/assets\/voxy-90-forest-20261202-[^"]+)"/g)].map(([, path]) => path))]
if (heroAssets.length !== 3) errors.push(`Unexpected approved VOXY hero asset count: ${heroAssets.length}`)
for (const path of heroAssets) {
  try {
    if (!liveHome.includes(path)) errors.push(`Missing live VOXY hero reference: ${path}`)
    const response = await fetch(new URL(path, origin), { signal: AbortSignal.timeout(30000) })
    if (response.status !== 200) errors.push(`${path}: HTTP ${response.status}`)
    else if (!Buffer.from(await response.arrayBuffer()).equals(await readFile(`dist${path}`))) errors.push(`${path}: hero bytes differ`)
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

console.log(JSON.stringify({ origin, urls: expected.length, fontFiles: fontPaths.size, heroAssets: heroAssets.length, checkedImages, errors }))
if (errors.length) process.exitCode = 1
