import { installQaNetworkGuard } from './carvista-qa-network-guard.mjs'
import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'

const base = process.env.MOBILE_QA_ORIGIN || 'http://127.0.0.1:4173'
const path = '/car-insurance-deductible-compare.html'
const widths = [375, 390, 430, 1440]
const evidence = process.env.MOBILE_QA_OUTPUT_DIR || 'mobile-evidence'
await mkdir(evidence, { recursive: true })
const browser = await chromium.launch({ headless: true })
const results = []
try {
  for (const width of widths) {
    const context = await browser.newContext({ serviceWorkers:'block', viewport: { width, height: 900 }, deviceScaleFactor: 1,
      isMobile: width < 700, hasTouch: width < 700 })
    await installQaNetworkGuard(context,base)
    const page=await context.newPage()
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    const response = await page.goto(base + path, { waitUntil: 'networkidle' })
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href')
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    for (const [name, yen] of Object.entries({ premiumAYen: '70000', deductibleAYen: '50000',
      premiumBYen: '50000', deductibleBYen: '100000', repairYen: '200000' })) {
      await page.locator(`#insurance-deductible-form [name="${name}"]`).fill(yen)
    }
    await page.locator('[name="sameCoverage"]').check()
    await page.locator('#insurance-deductible-form button').click()
    const answer = await page.locator('#insurance-deductible-result').innerText()
    const reversed = answer.includes('Bが20,000円少ない') && answer.includes('Aが30,000円少ない')
    await page.locator('[name="premiumBYen"]').fill('51000')
    const stale = (await page.locator('#insurance-deductible-result').innerText()).includes('再計算してください')
    await page.screenshot({ path: `${evidence}/insurance-deductible-${width}.png`, fullPage: true })
    const passed = response?.status() === 200 && canonical === 'https://carvista.jp' + path &&
      overflow <= 1 && reversed && stale && errors.length === 0
    results.push({ width, status: response?.status(), canonical, overflow, reversed, stale, errors, passed })
    await context.close()
  }
} finally {
  await browser.close()
}
console.log(JSON.stringify({ path, results }, null, 2))
if (results.some(result => !result.passed)) process.exitCode = 1
