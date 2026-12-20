import { retryGuardedHydration } from './carvista-qa-navigation.mjs'
import { installQaNetworkGuard, validateQaOrigin , qaFirstPartyUrl } from './carvista-qa-network-guard.mjs'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright'

const releaseDir = process.argv[2]
const origin = process.argv[3] || 'http://127.0.0.1:4174'
validateQaOrigin(origin)
if (!releaseDir) throw new Error('usage: node scripts/staged-release-browser-gate.mjs RELEASE_DIR [ORIGIN]')
const manifest = JSON.parse(await readFile(releaseDir + '/phase-n-release-manifest.json', 'utf8'))
const sitemap = await readFile(releaseDir + '/sitemap.xml', 'utf8')
const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, href]) => new URL(href).pathname)
const omitted = new Set(manifest.deferredWithoutRedirect)
const publicGuard = await readFile(releaseDir + '/phase-n-visibility.js', 'utf8')
assert.ok([261, 461, 661, 856, 1000, 1010, 1018].includes(manifest.liveUrlCount), 'unexpected staged baseline')
if (manifest.releaseType === 'stage1-repair') {
  assert.equal(manifest.liveUrlCount, 261)
  assert.equal(manifest.addedUrlCount, 0)
  assert.equal(manifest.stagedUrlCount, 261)
} else if (manifest.releaseType === 'production-repair') {
  assert.ok([461, 661, 856, 1000, 1010, 1018].includes(manifest.liveUrlCount), 'unexpected confirmed production repair baseline')
  assert.equal(manifest.addedUrlCount, 0)
  assert.equal(manifest.stagedUrlCount, manifest.liveUrlCount)
} else if (manifest.releaseType === 'production-refresh-1000') {
  assert.equal(manifest.liveUrlCount, 1000)
  assert.equal(manifest.addedUrlCount, 0)
  assert.equal(manifest.stagedUrlCount, 1000)
} else if (manifest.releaseType === 'staged-expansion-1010') {
  assert.equal(manifest.liveUrlCount, 1000)
  assert.equal(manifest.addedUrlCount, 10)
  assert.equal(manifest.stagedUrlCount, 1010)
  assert.equal(manifest.deferredUrlCount, 29)
} else if (manifest.releaseType === 'staged-expansion-1018') {
  assert.equal(manifest.liveUrlCount, 1010)
  assert.equal(manifest.addedUrlCount, 8)
  assert.equal(manifest.stagedUrlCount, 1018)
  assert.equal(manifest.deferredUrlCount, manifest.candidateSha === 'fda53b802c242b32d4abc0fde8de3f7c460ac88c' ? 25 : 23)
} else {
  assert.ok(manifest.addedUrlCount >= 100 && manifest.addedUrlCount <= 200)
  assert.equal(manifest.stagedUrlCount, manifest.liveUrlCount + manifest.addedUrlCount)
}
assert.ok(manifest.deferredUrlCount >= 0)
assert.equal(manifest.deferredRedirects, 0)
assert.equal(paths.length, manifest.stagedUrlCount)
assert.equal(new Set(paths).size, manifest.stagedUrlCount)
assert.equal(omitted.size, manifest.deferredUrlCount)
assert.ok(paths.every(path => !omitted.has(path)))
for (const path of omitted) assert.ok(!publicGuard.includes(JSON.stringify(path)), 'unpublished slug leaked into public JS: ' + path)
assert.equal(manifest.checks.runtimeDeferredLinksFiltered, true)

const browser = await chromium.launch({ headless: true,
  ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {}) })
const failures = []
const browserRetries = []
const selectedInbound = new Map((manifest.releaseType === 'staged-expansion-1018' ? manifest.selectedPaths : []).map(path=>[path,0]))
try {
  const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } })
  await installQaNetworkGuard(context, origin)
  const page = await context.newPage()
  for (const path of paths) {
    const inspect = async page => {
      const response = await page.goto(new URL(path, origin).href, { waitUntil: 'domcontentloaded', timeout: 20000 })
      if (response?.status() !== 200) throw new Error('HTTP ' + response?.status())
      await page.waitForFunction(() => window.__carvistaStageGuardReady === true, null, { timeout: 10000 })
      await page.waitForLoadState('load', { timeout: 10000 }).catch(() => {})
      await page.waitForTimeout(100)
      const state = await page.evaluate(() => ({
        canonical: document.querySelector('link[rel="canonical"]')?.href,
        noindex: [...document.querySelectorAll('meta[name="robots"]')].some(meta => /noindex/i.test(meta.content)),
        hrefs: [...document.querySelectorAll('[href]')].map(node => node.getAttribute('href')),
      }))
      const expectedCanonical = new URL(path, 'https://carvista.jp').href
      if (state.canonical !== expectedCanonical) throw new Error('canonical: ' + state.canonical)
      if (state.noindex) throw new Error('noindex')
      for (const href of state.hrefs) {
        const url = new URL(href, new URL(path, origin))
        if ((url.origin === origin || url.origin === 'https://carvista.jp') && url.pathname !== path && selectedInbound.has(url.pathname) && !selectedInbound.has(path)) selectedInbound.set(url.pathname,selectedInbound.get(url.pathname)+1)
        if ((url.origin === origin || url.origin === 'https://carvista.jp') && omitted.has(url.pathname))
          throw new Error('deferred href: ' + href)
      }
    }
    try { await inspect(page) }
    catch (error) {
      try { await retryGuardedHydration({origin,path,error,inspect,freshPage:()=>context.newPage(),retries:browserRetries}) }
      catch (retryError) { failures.push(path + ': ' + retryError.message) }
    }
  }
  for (const path of manifest.deferredWithoutRedirect) {
    const response = await page.request.get(qaFirstPartyUrl(origin,path), { maxRedirects: 0 })
    if (response.status() !== 404) failures.push(path + ': expected 404, got ' + response.status())
  }
} finally { await browser.close() }
for (const [path,count] of selectedInbound) if (!count) failures.push(path+': no hydrated inbound link from baseline')
console.log(JSON.stringify({ stagedPages: paths.length, deferredPages: omitted.size, selectedInbound: Object.fromEntries(selectedInbound), browserFailures: failures.slice(0, 20), failureCount: failures.length, browserRetries }))
if (failures.length) process.exitCode = 1
