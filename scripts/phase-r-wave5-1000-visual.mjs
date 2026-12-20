import { installQaNetworkGuard , qaFirstPartyUrl } from './carvista-qa-network-guard.mjs'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright'

const releaseDir = process.argv[2]
const origin = process.argv[3] || 'http://127.0.0.1:4181'
if (!releaseDir) throw new Error('release directory required')
const manifest = JSON.parse(await readFile(`${releaseDir}/phase-n-release-manifest.json`, 'utf8'))
assert.equal(manifest.stagedUrlCount, 1000)
assert.equal(manifest.deferredUrlCount, 36)
const selected = manifest.selectedPaths
const inspected = ['/', '/cars/voxy.html', selected[0], selected[Math.floor(selected.length / 2)], selected.at(-1)]
const affiliatePages = [
  '/cars/noah.html', '/cars/voxy.html', '/cars/tanto.html',
  '/noah-80-vs-90.html', '/voxy-80-zenki-kouki.html', '/tanto-la600s-vs-la650s.html',
]
const browser = await chromium.launch({ headless: true,
  ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {}) })
try {
  for (const width of [375, 390, 430, 1440]) {
    const context = await browser.newContext({ serviceWorkers:'block', viewport: { width, height: 900 } })
    await installQaNetworkGuard(context,origin)
    for (const path of inspected) {
      const page = await context.newPage()
      try {
        const response = await page.goto(new URL(path, origin).href, { waitUntil: 'domcontentloaded', timeout: 30000 })
        assert.equal(response?.status(), 200, `${path} at ${width}px`)
        await page.waitForFunction(() => window.__carvistaStageGuardReady === true, null, { timeout: 10000 })
        const state = await page.evaluate(() => ({
          viewport: document.documentElement.clientWidth,
          scroll: document.documentElement.scrollWidth,
          title: document.title,
        }))
        assert.ok(state.title, `${path}: empty title`)
        assert.ok(state.scroll <= state.viewport + 2, `${path} at ${width}px overflows ${state.scroll}`)
      } finally { await page.close() }
    }
    if (width === 390) {
      for (const path of affiliatePages) {
        const page = await context.newPage()
        try {
          await page.goto(new URL(path, origin).href, { waitUntil: 'networkidle', timeout: 30000 })
          const ad = await page.evaluate(() => ({
            approved: [...document.querySelectorAll('[data-referral="valuation"]')].map(node => node.dataset.partner),
            disabled: document.querySelectorAll('[data-referral="usedCarSearch"]').length,
          }))
          assert.deepEqual(ad.approved, ['a8_s00000014380003'], `${path}: approved slot`)
          assert.equal(ad.disabled, 0, `${path}: disabled partner activated`)
        } finally { await page.close() }
      }
    }
    await context.close()
  }
  const context = await browser.newContext({serviceWorkers:'block'})
  try {
    for (const path of manifest.deferredWithoutRedirect) {
      const response = await context.request.get(qaFirstPartyUrl(origin,path), { maxRedirects: 0 })
      assert.equal(response.status(), 404, `${path}: unpublished URL exposed`)
    }
  } finally { await context.close() }
  console.log(JSON.stringify({ inspected: inspected.length, widths: [375, 390, 430, 1440],
    hydratedApprovedSlots: affiliatePages.length, deferred404: manifest.deferredWithoutRedirect.length }))
} finally { await browser.close() }
