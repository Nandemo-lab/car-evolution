import { readFile } from 'node:fs/promises'

const origin = process.env.RELEASE_ORIGIN || 'https://carvista.jp'
const expected = [...(await readFile('dist/sitemap.xml', 'utf8')).matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map(([, url]) => new URL(url).pathname)
const errors = []

if (expected.length < 113 || new Set(expected).size !== expected.length) {
  throw new Error(`Unexpected sitemap URL count: ${expected.length}`)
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

for (const path of [
  '/fonts/ZenKakuGothicNew-Regular.woff2',
  '/fonts/ZenKakuGothicNew-Medium.woff2',
  '/fonts/ZenKakuGothicNew-Bold.woff2',
]) {
  try {
    const response = await fetch(new URL(path, origin), { signal: AbortSignal.timeout(15000) })
    if (response.status !== 200) errors.push(`${path}: HTTP ${response.status}`)
  } catch (error) { errors.push(`${path}: ${error.message}`) }
}

console.log(JSON.stringify({ origin, urls: expected.length, fontFiles: 3, errors }))
if (errors.length) process.exitCode = 1
