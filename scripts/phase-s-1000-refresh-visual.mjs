import { installQaNetworkGuard, validateQaOrigin } from './carvista-qa-network-guard.mjs'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright'

const releaseDir = process.argv[2]
const origin = process.argv[3] || 'http://127.0.0.1:4182'
validateQaOrigin(origin)
if (!releaseDir) throw new Error('release directory required')
const manifest = JSON.parse(await readFile(`${releaseDir}/phase-n-release-manifest.json`, 'utf8'))
assert.equal(manifest.releaseType, 'production-refresh-1000')
assert.equal(manifest.stagedUrlCount, 1000)
assert.equal(manifest.addedUrlCount, 0)
assert.equal(manifest.deferredUrlCount, 39)
const paths = ['/', '/rav4-50-vs-60.html', '/voxy-90-grade-seats-check.html',
  '/stepwgn-2022-gas-vs-ehev-choice.html', '/cars/voxy.html']
const browser = await chromium.launch({ headless: true })
try {
  for (const width of [375, 390, 430]) {
    const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width, height: 900 } })
    await installQaNetworkGuard(context, origin)
    try {
      for (const path of paths) {
        const page = await context.newPage()
        try {
          const response = await page.goto(new URL(path, origin).href, { waitUntil: 'domcontentloaded', timeout: 30000 })
          assert.equal(response?.status(), 200, `${path} at ${width}px`)
          await page.waitForFunction(() => window.__carvistaStageGuardReady === true, null, { timeout: 10000 })
          if (path === '/rav4-50-vs-60.html')
            await page.waitForFunction(() => document.body.innerText.includes('Adventure'), null, { timeout: 10000 })
          const state = await page.evaluate(() => ({
            viewport: document.documentElement.clientWidth,
            scroll: document.documentElement.scrollWidth,
            title: document.title,
            canonical: document.querySelector('link[rel="canonical"]')?.href,
            text: document.body.innerText,
            voxySeats: Boolean(document.querySelector('[data-voxy-2022-seat-options]')),
          }))
          assert.ok(state.title, `${path}: empty title`)
          assert.equal(state.canonical, new URL(path, 'https://carvista.jp').href)
          assert.ok(state.scroll <= state.viewport + 2, `${path} at ${width}px overflows ${state.scroll}`)
          if (path === '/rav4-50-vs-60.html') {
            assert.match(state.text, /5\.7\s*m|5\.7m/, 'RAV4 turning radius missing')
            assert.match(state.text, /Adventure/, 'RAV4 grade distinction missing')
          }
          if (path === '/voxy-90-grade-seats-check.html') assert.equal(state.voxySeats, true)
        } finally { await page.close() }
      }
    } finally { await context.close() }
  }
  console.log(JSON.stringify({ checkedPaths: paths.length, widths: [375, 390, 430], deferred: 39 }))
} finally { await browser.close() }
