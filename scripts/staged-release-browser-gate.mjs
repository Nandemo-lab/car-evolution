import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright'

const releaseDir = process.argv[2]
const origin = process.argv[3] || 'http://127.0.0.1:4174'
const expectedLive = Number(process.argv[4] ?? 111)
const expectedAdded = Number(process.argv[5] ?? 150)
const expectedDeferred = Number(process.argv[6] ?? 728)
if (!releaseDir) throw new Error('usage: node scripts/staged-release-browser-gate.mjs RELEASE_DIR [ORIGIN] [LIVE] [ADDED] [DEFERRED]')
const manifest = JSON.parse(await readFile(releaseDir + '/phase-n-release-manifest.json', 'utf8'))
const sitemap = await readFile(releaseDir + '/sitemap.xml', 'utf8')
const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, href]) => new URL(href).pathname)
const omitted = new Set(manifest.deferredWithoutRedirect)
const publicGuard = await readFile(releaseDir + '/phase-n-visibility.js', 'utf8')
assert.equal(manifest.liveUrlCount, expectedLive)
assert.equal(manifest.addedUrlCount, expectedAdded)
assert.equal(manifest.stagedUrlCount, expectedLive + expectedAdded)
assert.equal(manifest.deferredUrlCount, expectedDeferred)
assert.equal(manifest.deferredRedirects, 0)
assert.equal(paths.length, expectedLive + expectedAdded)
assert.equal(new Set(paths).size, paths.length)
assert.equal(omitted.size, expectedDeferred)
assert.ok(paths.every(path => !omitted.has(path)))
for (const path of omitted) assert.ok(!publicGuard.includes(JSON.stringify(path)), 'unpublished slug leaked into public JS: ' + path)
assert.equal(manifest.checks.runtimeDeferredLinksFiltered, true)

const browser = await chromium.launch({ headless: true, executablePath: process.env.CARVISTA_BROWSER_BIN || undefined })
const failures = []
try {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
  const page = await context.newPage()
  for (const path of paths) {
    try {
      const response = await page.goto(new URL(path, origin).href, { waitUntil: 'domcontentloaded', timeout: 20000 })
      if (response?.status() !== 200) throw new Error('HTTP ' + response?.status())
      await page.waitForFunction(() => window.__carvistaStageGuardReady === true, null, { timeout: 10000 })
      await page.waitForLoadState('load', { timeout: 10000 }).catch(() => {})
      await page.waitForTimeout(100)
      const state = await page.evaluate(() => ({
        canonical: document.querySelector('link[rel="canonical"]')?.href,
        noindex: [...document.querySelectorAll('meta[name="robots"]')].some(meta => /noindex/i.test(meta.content)),
        hrefs: [...document.querySelectorAll('[href]')].map(node => node.getAttribute('href')),
        viewport: innerWidth,
        documentWidth: document.documentElement.scrollWidth,
        overflowingElements: document.documentElement.scrollWidth > innerWidth + 1 ?
          [...document.querySelectorAll('body *')].filter(node => node.getBoundingClientRect().right > innerWidth + 1)
            .slice(0, 5).map(node => ({ tag: node.tagName, className: String(node.className).slice(0, 100),
              right: Math.round(node.getBoundingClientRect().right), width: Math.round(node.getBoundingClientRect().width) })) : [],
      }))
      const expectedCanonical = new URL(path, 'https://carvista.jp').href
      if (state.canonical !== expectedCanonical) throw new Error('canonical: ' + state.canonical)
      if (state.noindex) throw new Error('noindex')
      if (state.viewport !== 390 || state.documentWidth > state.viewport + 1)
        throw new Error(`mobile viewport ${state.viewport}, document ${state.documentWidth}, offenders ${JSON.stringify(state.overflowingElements)}`)
      for (const href of state.hrefs) {
        const url = new URL(href, new URL(path, origin))
        if ((url.origin === origin || url.origin === 'https://carvista.jp') && omitted.has(url.pathname))
          throw new Error('deferred href: ' + href)
      }
    } catch (error) { failures.push(path + ': ' + error.message) }
  }
  for (const width of [375, 430]) {
    await page.setViewportSize({ width, height: 844 })
    for (const path of ['/cars/prius.html', '/cars/freed.html', '/cars/vezel.html']) {
      try {
        const response = await page.goto(new URL(path, origin).href, { waitUntil: 'domcontentloaded', timeout: 20000 })
        if (response?.status() !== 200) throw new Error('HTTP ' + response?.status())
        await page.waitForFunction(() => window.__carvistaStageGuardReady === true, null, { timeout: 10000 })
        await page.waitForLoadState('load', { timeout: 10000 }).catch(() => {})
        const state = await page.evaluate(() => ({ viewport: innerWidth, documentWidth: document.documentElement.scrollWidth }))
        if (state.viewport !== width || state.documentWidth > width + 1)
          throw new Error(`viewport ${state.viewport}, document ${state.documentWidth}`)
      } catch (error) { failures.push(path + ' at ' + width + 'px: ' + error.message) }
    }
  }
  for (const path of [manifest.deferredWithoutRedirect[0], manifest.deferredWithoutRedirect[Math.floor(expectedDeferred / 2)], manifest.deferredWithoutRedirect[expectedDeferred - 1]]) {
    const response = await page.request.get(new URL(path, origin).href, { maxRedirects: 0 })
    if (response.status() !== 404) failures.push(path + ': expected 404, got ' + response.status())
  }
} finally { await browser.close() }
console.log(JSON.stringify({ stagedPages: paths.length, deferredPages: omitted.size, browserFailures: failures.slice(0, 20), failureCount: failures.length }))
if (failures.length) process.exitCode = 1
