import { openGuardedManagedPage } from './carvista-qa-navigation.mjs'
import { installQaNetworkGuard } from './carvista-qa-network-guard.mjs'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import { affiliateDestinations, affiliatePublication } from '../src/affiliate.js'

const origin = process.argv[2] || 'http://127.0.0.1:4173'
const pages = [
  '/cars/noah.html', '/cars/voxy.html', '/cars/tanto.html',
  '/noah-80-vs-90.html', '/voxy-80-zenki-kouki.html', '/tanto-la600s-vs-la650s.html',
]
const standalone = new Set(['/voxy-80-zenki-kouki.html', '/tanto-la600s-vs-la650s.html'])
const expectedValuation = Boolean(affiliatePublication.enabled && affiliateDestinations.valuation.enabled)
const creative = '4BGVY4+36WOJ6+32YG+HYFLU'
const navigationRetries=[]
const browser = await chromium.launch({ headless: true, ...(process.env.AFFILIATE_QA_CHROMIUM_EXECUTABLE
  ? { executablePath: process.env.AFFILIATE_QA_CHROMIUM_EXECUTABLE } : {}) })
try {
  const context = await browser.newContext({ serviceWorkers:'block', viewport: { width: 390, height: 844 } })
  // The test inspects the approved markup without sending affiliate impressions.
  await installQaNetworkGuard(context,origin)
  for (const path of pages) {
    if (standalone.has(path)) {
      const html = await readFile('dist' + path, 'utf8')
      assert.equal((html.match(/data-referral="valuation"/g) ?? []).length, expectedValuation ? 1 : 0, `${path}: initial creative`)
      assert.match(html, /data-prerendered="true"/, `${path}: static render flag`)
    }
    let page = await context.newPage()
    try {
      const opened=await openGuardedManagedPage({origin,path,width:390,page,context,retries:navigationRetries,localWaitUntil:'networkidle'});page=opened.page;const response=opened.response
      if(origin==='https://carvista.jp')await page.waitForFunction(expected=>window.__carvistaStageGuardReady===true&&document.fonts.status==='loaded'&&document.querySelectorAll('[data-referral="valuation"]').length===Number(expected),expectedValuation,{timeout:10000})
      assert.equal(response?.status(), 200, `${path}: HTTP`)
      const state = await page.evaluate(() => ({
        placements: [...document.querySelectorAll('[data-referral="valuation"]')].map(node => ({
          partner: node.dataset.partner,
          disclosureVisible: (() => {
            const label = node.previousElementSibling
            return Boolean(label?.matches('.comparison-referral') &&
              label.textContent.trim().startsWith('PR・広告。') &&
              label.getClientRects().length && getComputedStyle(label).visibility !== 'hidden')
          })(),
          links: [...node.querySelectorAll('a[href]')].map(link => link.getAttribute('href')),
          pixels: [...node.querySelectorAll('img[src]')].map(img => img.getAttribute('src')),
        })),
        gulliver: document.querySelectorAll('[data-referral="usedCarSearch"]').length,
      }))
      assert.equal(state.placements.length, expectedValuation ? 1 : 0, `${path}: correct hydrated valuation placement`)
      assert.equal(state.gulliver, 0, `${path}: disabled Gulliver placement`)
      if (!expectedValuation) continue
      assert.equal(state.placements[0].partner, 'a8_s00000014380003', `${path}: approved partner`)
      assert.equal(state.placements[0].disclosureVisible, true, `${path}: visible PR disclosure beside ad`)
      assert.deepEqual(state.placements[0].links, [`https://px.a8.net/svt/ejp?a8mat=${creative}`], `${path}: exact A8 anchor`)
      assert.deepEqual(state.placements[0].pixels, [`https://www19.a8.net/0.gif?a8mat=${creative}`], `${path}: exact impression pixel`)
      if (standalone.has(path)) {
        // Intercept the test clicks before navigation. No A8 visit or real
        // impression is produced; the site must still dispatch its own events.
        const events = await page.evaluate(() => {
          const captured = []
          window.addEventListener('carvista:analytics', event => captured.push(event.detail))
          for (const selector of ['[data-referral="valuation"] a[href]', '[data-commerce-step="valuation-precheck"]']) {
            const link = document.querySelector(selector)
            if (!link) throw new Error(`Missing standalone referral or precheck: ${selector}`)
            link.addEventListener('click', event => event.preventDefault(), { capture: true })
            link.click()
          }
          return captured
        })
        assert.deepEqual(events.map(event => event.name),
          ['click_vehicle_valuation', 'open_valuation_precheck'], `${path}: first-party click events`)
        assert.ok(events.every(event => event.parameters.page_path === path), `${path}: page attribution`)
        assert.ok(events.every(event => !JSON.stringify(event).includes('a8mat')), `${path}: no campaign URL leaked`)
      }
    } finally { await page.close() }
  }
  console.log(JSON.stringify({ hydratedApprovedPlacements: expectedValuation ? pages.length : 0, duplicatePlacements: 0, gulliverPlacements: 0, externalRequestsAllowed:0, realAdClicks:0, realImpressions:0, navigationRetries }))
} finally { await browser.close() }
