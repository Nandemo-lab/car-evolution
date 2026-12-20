import { installQaNetworkGuard, validateQaOrigin } from './carvista-qa-network-guard.mjs'
import { chromium } from 'playwright'

const origin = process.argv[2] || 'http://127.0.0.1:4177'
validateQaOrigin(origin)
const browser = await chromium.launch({ headless: true })
const failures = []
try {
  for (const width of [375, 390, 430]) {
    const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 })
    await installQaNetworkGuard(context, origin)
    const page = await context.newPage()
    for (const path of ['/', '/cars/prius.html', '/cars/freed.html', '/cars/vezel.html']) {
      const response = await page.goto(origin + path, { waitUntil: 'load', timeout: 20000 })
      await page.waitForFunction(() => window.__carvistaStageGuardReady === true, null, { timeout: 10000 })
      const result = await page.evaluate(() => ({
        viewport: innerWidth, documentWidth: document.documentElement.scrollWidth,
        bareGuideImages: document.querySelectorAll('.vehicle-guides-grid > img').length,
      }))
      if (response?.status() !== 200 || result.viewport !== width || result.documentWidth > width + 1 || result.bareGuideImages)
        failures.push({ path, width, status: response?.status(), ...result })
    }
    await context.close()
  }
} finally { await browser.close() }
console.log(JSON.stringify({ checked: 12, failures }))
if (failures.length) process.exitCode = 1
