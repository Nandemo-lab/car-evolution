import { installQaNetworkGuard } from './carvista-qa-network-guard.mjs'
import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'

const base = process.env.MOBILE_QA_ORIGIN || 'http://127.0.0.1:4173'
const pages = process.env.MOBILE_QA_PATHS?.split(',') || [
  '/', '/cars/noah.html', '/cars/voxy.html', '/cars/tanto.html',
  '/n-box-jf1-zenki-kouki.html', '/cars/sienta.html',
  '/cars/spacia.html', '/cars/freed.html', '/noah-80-vs-90.html',
  '/spacia-model-code-years.html',
  '/sienta-10-model-codes.html',
  '/n-box-model-code-years.html',
  '/freed-model-code-years.html',
  '/voxy-80-90-model-codes.html',
  '/noah-80-90-model-codes.html',
  '/noah-80-used-check.html',
  '/noah-voxy-80-used-compare.html',
  '/n-box-jf1-used-check.html',
  '/voxy-80-used-check.html',
  '/solio-family-used-check.html',
  '/freed-2024-seats-used-check.html',
  '/solio-model-code-years.html',
  '/noah-voxy-90-used-check.html',
  '/n-box-jf3-zenki-kouki.html', '/prius-50-zenki-kouki.html',
  '/freed-gb5-zenki-kouki.html',
  '/noah-60-vs-70.html',
  '/cars/esquire.html', '/cars/solio.html',
  '/prius-30-vs-50.html', '/prius-50-vs-60.html',
  // New family purchase decisions are checked on all three mobile widths.
  '/noah-90-sg-gas-4wd-eight-vs-hybrid-efour-seven.html',
  '/noah90-sienta10-efour-seven-garage-family.html',
  '/roomy-2020-custom-gt-ff-vs-g-4wd-used.html',
  '/sienta-2025-z-efour-five-vs-seven-cargo.html',
  '/noah-voxy-2026-efour-sx-sg-seven-used.html',
  // Representative refreshed buying guides cover power, seating and winter use.
  '/forester-sl-2025-vs-2026-shev-ac-outlet.html',
  '/elgrand-e52-vip-four-vs-seven-seat-used.html',
  '/kicks-p15-2020-vs-2022-epower-motor-ff.html',
  '/vellfire-20-2008-24x-lift-seven-vs-eight.html',
]
if (!process.env.MOBILE_QA_PATHS && base !== 'https://carvista.jp') pages.push('/choose-two-vehicles.html')
const widths = [375, 390, 430]
const results = []
const outputDir = process.env.MOBILE_QA_OUTPUT_DIR || 'mobile-evidence'
const production = base === 'https://carvista.jp'
// Match the six approved placement paths; the production smoke covers a subset.
const liveAffiliatePaths = new Set([
  '/cars/noah.html', '/cars/voxy.html', '/cars/tanto.html',
  '/noah-80-vs-90.html', '/voxy-80-zenki-kouki.html',
  '/tanto-la600s-vs-la650s.html',
])
await mkdir(outputDir, { recursive: true })
const browser = await chromium.launch({ headless: true, ...(process.env.MOBILE_QA_CHROMIUM_EXECUTABLE
  ? { executablePath: process.env.MOBILE_QA_CHROMIUM_EXECUTABLE } : {}) })
try {
  for (const width of widths) {
    const context = await browser.newContext({serviceWorkers:'block', viewport: { width, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
    await installQaNetworkGuard(context,base)
    for (const path of pages) {
      const page = await context.newPage()
      await page.addInitScript(() => {
        window.__mobileVitals = { lcpMs: null, cls: 0 }
        new PerformanceObserver(list => { for (const entry of list.getEntries()) window.__mobileVitals.lcpMs = Math.round(entry.startTime) }).observe({ type: 'largest-contentful-paint', buffered: true })
        new PerformanceObserver(list => { for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.__mobileVitals.cls += entry.value }).observe({ type: 'layout-shift', buffered: true })
      })
      const errors = []
      page.on('pageerror', error => errors.push(error.message))
      page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
      const response = await page.goto(base + path, { waitUntil: 'networkidle' })
      if (production) await page.evaluate(() => { const disclosure = document.querySelector('details[data-vehicle-intent="valuation"]'); if (disclosure) disclosure.open = true })
      // Reveal lazy-loaded comparison and related cards before judging image delivery.
      await page.evaluate(async () => {
        for (let y = 0; y < document.documentElement.scrollHeight; y += 500) {
          scrollTo(0, y)
          await new Promise(resolve => setTimeout(resolve, 30))
        }
        scrollTo(0, 0)
      })
      await page.waitForLoadState('networkidle')
      if (!production) await page.evaluate(() => document.fonts.ready)
      const layout = await page.evaluate(async isProduction => ({
        fontLoaded: isProduction ? null : [...document.fonts].some(font => font.family === 'Zen Kaku Gothic New CV' && font.status === 'loaded'),
        viewport: innerWidth,
        documentWidth: document.documentElement.scrollWidth,
        labVitals: window.__mobileVitals,
        brokenImages: (await Promise.all([...new Set([...document.images].map(image => image.currentSrc).filter(Boolean))].map(src => new Promise(resolve => {
          const image = new Image()
          image.onload = () => resolve(null)
          image.onerror = () => resolve(src)
          image.src = src
        })))).filter(Boolean),
        tables: [...document.querySelectorAll('table')].map(table => ({ width: Math.round(table.getBoundingClientRect().width), parentWidth: Math.round(table.parentElement.getBoundingClientRect().width), scrollable: table.parentElement.scrollWidth > table.parentElement.clientWidth })),
        buttons: [...document.querySelectorAll('a, button')].filter(element => element.getBoundingClientRect().width > 0).length,
        affiliate: isProduction ? {
          visible: !!document.querySelector('details[data-vehicle-intent="valuation"] [data-partner="a8_s00000014380003"] a[href^="https://px.a8.net/"]'),
          prLabel: !!document.querySelector('details[data-vehicle-intent="valuation"] .comparison-referral')?.textContent.includes('PR・広告'),
        } : null,
      }), production)
      const withheldCompareProbe = !production && path === '/cars/harrier.html' ? await (async () => {
        const stage = page.locator('#compare-stage')
        const fallback = page.locator('.compare-image-unavailable')
        const initialWithheld = !(await stage.isVisible()) && await fallback.isVisible() &&
          await page.locator('#compare-base-image').getAttribute('src') === null &&
          await page.locator('#compare-overlay-image').getAttribute('src') === null
        await page.locator('#compare-pair-toggle').click()
        const pickerWidth = await page.evaluate(() => document.documentElement.scrollWidth)
        await page.locator('#compare-picker-left [data-index="0"]').click()
        await page.locator('#compare-pair-toggle').click()
        await page.locator('#compare-picker-right [data-index="1"]').click()
        const imagesRestored = await stage.isVisible() && !(await fallback.isVisible()) &&
          Boolean(await page.locator('#compare-base-image').getAttribute('src')) &&
          Boolean(await page.locator('#compare-overlay-image').getAttribute('src'))
        await page.locator('#compare-pair-toggle').click()
        await page.locator('#compare-picker-right [data-index="3"]').click()
        const stoppedAgain = !(await stage.isVisible()) && await fallback.isVisible() &&
          await page.locator('#compare-base-image').getAttribute('src') === null &&
          await page.locator('#compare-overlay-image').getAttribute('src') === null
        return { passed: initialWithheld && pickerWidth <= width + 1 && imagesRestored && stoppedAgain,
          initialWithheld, pickerWidth, imagesRestored, stoppedAgain }
      })() : null
      // A disposable internal link inside the wrapper must never be counted
      // as an A8 click. Never click the real creative or send a test event.
      // Test the candidate's referral handler before release. The existing
      // live Worker still has the old handler until the approved cutover.
      const analyticsProbe = path === '/cars/noah.html' &&
        !(production && process.env.MOBILE_QA_OLD_LIVE_REFERRAL === '1') ? await page.evaluate(() => {
        const wrapper = document.querySelector('details[data-vehicle-intent="valuation"] [data-referral="valuation"]')
        if (!wrapper) return { passed: false, reason: 'approved placement missing' }
        const mock = document.createElement('a')
        mock.href = '#qa-only'
        mock.textContent = 'QA mock link'
        mock.addEventListener('click', event => event.preventDefault())
        const events = []
        const handler = event => events.push(event.detail)
        window.addEventListener('carvista:analytics', handler)
        const originalGtag = window.gtag
        const calls = []
        window.gtag = (...args) => calls.push(args)
        wrapper.append(mock)
        try { mock.click() } finally {
          mock.remove()
          window.gtag = originalGtag
          window.removeEventListener('carvista:analytics', handler)
        }
        return {
          // A deferred <details> toggle can report an unrelated intent event
          // while this probe runs. Only partner-click events are in scope.
          passed: events.every(({ name }) => name !== 'click_vehicle_valuation') &&
            calls.every(([kind, name]) => kind !== 'event' || name !== 'click_vehicle_valuation'),
          eventCount: events.length,
          gtagCallCount: calls.length,
          eventNames: events.map(({ name }) => name),
          gtagNames: calls.map(([, name]) => name),
        }
      }) : null
      const searchProbe = path === '/' ? await (async () => {
        const query = page.locator('#model-query')
        await query.fill('JF1')
        await page.locator('#model-finder button[type="submit"]').click()
        const modelMatches = await page.locator('#model-results a').count()
        let siblingResult = null
        let exactGradeRoute = null
        if (!production) {
          await query.fill('ノア ヴォクシー 80系')
          siblingResult = await page.locator('#model-results a').first().getAttribute('href')
          await query.fill('ノア 2022 6AA-ZWR90W ハイブリッド S-G 7人乗り')
          exactGradeRoute = await page.locator('#model-results a[href*="leftGrade=2022-10141632"]').first().getAttribute('href')
        }
        await query.click()
        const inputVisibility = await query.evaluate(input => {
          const rect = input.getBoundingClientRect()
          return rect.left >= 0 && rect.right <= innerWidth && rect.top >= 0 && rect.top < innerHeight
        })
        if (!await page.locator('[data-year-car]').isVisible()) {
          await page.getByRole('link', { name: '年式から探す' }).click()
        }
        await page.locator('[data-year-car]').selectOption({ label: 'N-BOX' })
        await page.locator('[data-year-value]').selectOption('2012')
        await page.locator('[data-year-finder-form] button[type="submit"]').click()
        const yearResult = await page.locator('[data-year-result]').innerText()
        return { passed: modelMatches > 0 && (production || (siblingResult === '/noah-voxy-80-used-compare.html' &&
          new URL(exactGradeRoute, base).searchParams.get('leftGrade') === '2022-10141632')) && /N-BOX|JF1/.test(yearResult) && inputVisibility,
          modelMatches, siblingResult, exactGradeRoute, yearResult: yearResult.slice(0, 160), inputVisibility }
      })() : null
      const generationCandidatesProbe = !production && path === '/cars/noah.html' ? await (async () => {
        await page.locator('.timeline-item[data-gen="1"]').click()
        await page.locator('.timeline-item[data-gen="2"]').click()
        const link = page.locator('[data-generation-candidates]')
        await link.click()
        await page.waitForLoadState('networkidle')
        const route = new URL(page.url())
        const routeExact = route.searchParams.get('leftCar') === 'noah' &&
          route.searchParams.get('leftGeneration') === '2' && route.searchParams.get('vehicleQuery') === 'NOAH 80系'
        if (await page.locator('.vehicle-filter-controls [name="vehicleQuery"]').count() === 0) {
          return { passed: false, route: page.url(), routeExact, errors: [...errors],
            formCount: await page.locator('#custom-compare').count(),
            scriptCount: await page.locator('script[src]').count() }
        }
        const query = await page.locator('.vehicle-filter-controls [name="vehicleQuery"]').inputValue()
        const generationPrefilled = await page.locator('[name="leftCar"]').inputValue() === 'noah' &&
          await page.locator('[name="leftGeneration"]').inputValue() === '2'
        const verified = await page.locator('[data-verified-candidates] button[data-verified-add]').count()
        return { passed: routeExact && generationPrefilled && query === 'NOAH 80系' && verified > 0,
          routeExact, generationPrefilled, query, verified }
      })() : null
      const quoteProbe = !production && ['/voxy-80-used-check.html', '/n-box-jf1-used-check.html', '/trade-in-vs-separate-sale.html'].includes(path) ? await (async () => {
        await page.evaluate(() => { window.__originalGtagForQA = window.gtag; window.gtag = () => {} })
        try {
          await page.locator('[name="purchaseWithTrade"]').fill('250.5')
          await page.locator('[name="purchaseWithoutTrade"]').fill('245.5')
          await page.locator('[name="tradeIn"]').fill('80')
          await page.locator('[name="separateSale"]').fill('95.2')
          await page.locator('#replacement-cost-form button').click()
          const message = await page.locator('#replacement-cost-result').innerText()
          return { passed: message.includes('170.5万円') && message.includes('150.3万円') && message.includes('20.2万円'), message }
        } finally { await page.evaluate(() => { window.gtag = window.__originalGtagForQA; delete window.__originalGtagForQA }) }
      })() : null
      const offerProbe = !production && ['/noah-voxy-80-used-compare.html', '/used-car-estimate-compare.html'].includes(path) ? await (async () => {
        const standalone = path === '/used-car-estimate-compare.html'
        const formId = standalone ? '#standalone-offer-form' : '#used-offer-form'
        const resultId = standalone ? '#standalone-offer-result' : '#used-offer-result'
        for (const [name, amount] of Object.entries({ priceA: '250.5', repairA: '12.3', tradeA: '80', priceB: '240', repairB: '30', tradeB: '70' })) {
          await page.locator(`[name="${name}"]`).fill(amount)
        }
        await page.locator(`${formId} button`).click()
        const message = await page.locator(resultId).innerText()
        await page.locator('[name="priceB"]').fill('241')
        const cleared = (await page.locator(resultId).innerText()) === ''
        return { passed: message.includes('182.8万円') && message.includes('200万円') && message.includes('17.2万円') && cleared, message, cleared }
      })() : null
      const loanProbe = !production && path === '/used-car-estimate-compare.html' ? await (async () => {
        await page.locator('#auto-loan-form [name="principalMan"]').fill('150')
        await page.locator('#auto-loan-form [name="annualRatePercent"]').fill('1.32')
        await page.locator('#auto-loan-form [name="months"]').fill('60')
        await page.locator('#auto-loan-form button').click()
        const message = await page.locator('#auto-loan-result').innerText()
        await page.locator('#auto-loan-form [name="annualRatePercent"]').fill('2')
        const cleared = (await page.locator('#auto-loan-result').innerText()) === ''
        return { passed: message.includes('25,848円') && message.includes('総返済額') && cleared,
          message: message.slice(0, 140), cleared }
      })() : null
      const firstYearCashProbe = !production && path === '/first-year-car-cash-calendar.html' ? await (async () => {
        const fields = { purchaseYen: '2000000', borrowingYen: '1500000', cashYen: '500000', proceedsYen: '300000', monthlyAvailableYen: '40000', monthlyLoanYen: '30000', monthlyRunningYen: '20000' }
        for (const [name, value] of Object.entries(fields)) await page.locator(`#first-year-car-cash-form [name="${name}"]`).fill(value)
        await page.locator('#first-year-car-cash-form [name="proceedsMonth"]').selectOption('3')
        await page.locator('#first-year-car-cash-form [data-one-off]').nth(2).locator('[data-month]').fill('2')
        await page.locator('#first-year-car-cash-form [data-one-off]').nth(2).locator('[data-amount]').fill('200000')
        await page.locator('#first-year-car-cash-form button').click()
        const message = await page.locator('#first-year-car-cash-result').innerText()
        const rows = await page.locator('#first-year-car-cash-result tbody tr').count()
        await page.locator('#first-year-car-cash-form [name="proceedsMonth"]').selectOption('0')
        const cleared = (await page.locator('#first-year-car-cash-result').innerText()) === ''
        await page.locator('#first-year-car-cash-form [name="proceedsMonth"]').selectOption('3')
        await page.locator('#first-year-car-cash-form [name="alternativeProceedsMonth"]').selectOption('0')
        await page.locator('#first-year-car-cash-form button').click()
        const compared = await page.locator('#first-year-car-cash-result').innerText()
        const columns = await page.locator('#first-year-car-cash-result tbody tr').first().locator('th,td').count()
        await page.locator('#first-year-car-cash-form [name="alternativeProceedsMonth"]').selectOption('')
        await page.locator('#first-year-car-cash-form [name="proceedsYen"]').fill('0')
        await page.locator('#first-year-car-cash-form [name="oldCarSettlementYen"]').fill('160000')
        await page.locator('#first-year-car-cash-form [name="oldCarSettlementMonth"]').selectOption('0')
        await page.locator('#first-year-car-cash-form button').click()
        const debt = await page.locator('#first-year-car-cash-result').innerText()
        return { passed: rows === 13 && message.includes('220,000円') && message.includes('2か月目') && cleared &&
          compared.includes('20,000円') && compared.includes('200,000円減ります') && columns === 6 &&
          debt.includes('不足160,000円') && debt.includes('旧車の残債精算不足 160,000円'),
          rows, cleared, comparisonColumns: columns }
      })() : null
      const checklistProbe = !production && path === '/used-car-condition-checklist.html' ? await (async () => {
        const first = page.locator('.purchase-checklist input[type="checkbox"]').first()
        await first.check()
        const checked = await first.isChecked()
        await page.locator('#check-car').selectOption('voxy')
        const grade = await page.locator('#check-grade option:not([value=""])').first().getAttribute('value')
        await page.locator('#check-grade').selectOption(grade)
        const specific = await page.locator('#check-model-items fieldset').count() === 1 &&
          await page.locator('#check-model-items a[href^="https://toyota.jp/"]').count() > 0
        await page.locator('.purchase-checklist button[type="reset"]').click()
        return { passed: checked && specific && !(await first.isChecked()) &&
          await page.locator('#check-model-items fieldset').count() === 0, specific }
      })() : null
      const chooseProbe = !production && path === '/choose-two-vehicles.html' ? await (async () => {
        await page.locator('[name="leftCar"]').selectOption('voxy')
        await page.locator('[name="leftGeneration"]').selectOption('3')
        await page.locator('[name="rightCar"]').selectOption('sienta')
        await page.locator('[name="rightGeneration"]').selectOption('2')
        await page.locator('#custom-compare button[type="submit"]').click()
        const before = await page.locator('#custom-compare-result').innerText()
        const url = await page.locator('#share-comparison').getAttribute('href')
        await page.goto(base + path + url, { waitUntil: 'networkidle' })
        const after = await page.locator('#custom-compare-result').innerText()
        await page.locator('#swap-comparison').click()
        const swapped = await page.locator('#custom-compare-result').innerText()
        const swappedUrl = await page.locator('#share-comparison').getAttribute('href')
        const shared = new URLSearchParams(url)
        const reversed = new URLSearchParams(swappedUrl)
        return { passed: before.includes('4,695 mm') && before.includes('4,260 mm') && after.includes('4,695 mm') &&
          await page.locator('[name="rightGeneration"]').inputValue() === '3' && shared.get('left') === 'voxy:3' && shared.get('right') === 'sienta:2' &&
          shared.get('candidates')?.split(',').length === 2 && await page.locator('[name="leftCar"]').inputValue() === 'sienta' && swapped.includes('右が435 mm') &&
          reversed.get('left') === 'sienta:2' && reversed.get('right') === 'voxy:3' && reversed.get('candidates')?.split(',').length === 2,
          sharedUrl: url, restored: after.includes('4,260 mm'), swappedUrl }
      })() : null
      const verifiedFilterProbe = !production && path === '/choose-two-vehicles.html' ? await (async () => {
        const finder = page.locator('details.comparison-notebook:has(> .vehicle-filter-controls)')
        if (!await finder.evaluate(details => details.open)) await finder.locator('summary').click()
        await page.locator('.vehicle-filter-controls select[name="seats"]').selectOption('7')
        const candidates = await page.locator('[data-verified-candidates] button[data-verified-key]').count()
        await page.locator('[data-verified-candidates] button[data-verified-side="0"]').first().click()
        const selected = await page.locator('[name="leftCar"]').inputValue()
        await page.locator('.vehicle-filter-controls select[name="seats"]').selectOption('')
        const query = page.locator('.vehicle-filter-controls input[name="vehicleQuery"]')
        const powertrain = page.locator('.vehicle-filter-controls select[name="powertrain"]')
        await query.fill('Super-ONE')
        await powertrain.selectOption('電気自動車')
        const evFound = (await page.locator('[data-verified-candidates]').innerText()).includes('Super-ONE')
        await powertrain.selectOption('ガソリン')
        const evExcludedFromGas = await page.locator('[data-verified-candidates] button[data-verified-key]').count() === 0
        await query.fill('ライズ')
        const gasGrades = await page.locator('[data-verified-candidates]').innerText()
        await powertrain.selectOption('ハイブリッド')
        const hybridGrades = await page.locator('[data-verified-candidates]').innerText()
        await query.fill('')
        await powertrain.selectOption('')
        await page.locator('.vehicle-filter-controls select[name="seats"]').selectOption('7')
        return { passed: candidates > 0 && Boolean(selected) && evFound && evExcludedFromGas &&
          gasGrades.includes('5BA-A201A') && !gasGrades.includes('5AA-A202A') &&
          hybridGrades.includes('5AA-A202A') && !hybridGrades.includes('5BA-A201A'),
          candidates, selected, evFound, evExcludedFromGas }
      })() : null
      const serviceJourneyProbe = !production && path === '/choose-two-vehicles.html' ? await (async () => {
        // The comparison probe above can leave candidates in this tab.
        // Clearing the saved snapshot does not remove the working shortlist.
        const finder = page.locator('details.comparison-notebook:has(> .vehicle-filter-controls)')
        if (!await finder.evaluate(details => details.open)) await finder.locator('summary').click()
        const workingList = page.locator('[data-candidate-list] li')
        const beforeSavedClear = await workingList.count()
        await page.locator('[data-clear-candidates]').click()
        if (await workingList.count() !== beforeSavedClear) throw new Error('Clearing saved candidates changed the working shortlist')
        for (let remaining = beforeSavedClear; remaining > 0; remaining--) {
          await page.locator('[data-candidate-list] button[data-list-remove]').first().click()
          if (await workingList.count() !== remaining - 1) throw new Error('Removing a working candidate did not update the shortlist')
        }
        await page.locator('.vehicle-filter-controls select[name="seats"]').selectOption('7')
        const addable = page.locator('[data-verified-candidates] button[data-verified-add]:not([disabled])')
        if (await addable.count() < 2) throw new Error('Expected at least two verified seven-seat grades after clearing the shortlist')
        await addable.first().click()
        await addable.first().click()
        const share = await page.locator('[data-share-candidates]').getAttribute('href')
        const candidateCount = await page.locator('[data-candidate-list] li').count()
        const parking = await page.locator('[data-candidate-list] a[href^="/parking-clearance.html?spec="]').first().getAttribute('href')
        const checklist = await page.locator('[data-candidate-list] a[href^="/used-car-condition-checklist.html?spec="]').first().getAttribute('href')
        const deepLinkPage = await context.newPage()
        await deepLinkPage.goto(base + parking, { waitUntil: 'networkidle' })
        const parkingSelected = Boolean(await deepLinkPage.locator('#parking-verified-spec').inputValue())
        await deepLinkPage.goto(base + checklist, { waitUntil: 'networkidle' })
        const checklistSelected = await deepLinkPage.locator('#check-model-items fieldset').count() === 1
        await deepLinkPage.close()
        await page.goto(base + path + share, { waitUntil: 'networkidle' })
        const restored = await page.locator('[data-candidate-list] li').count() === 2 &&
          await page.locator('.vehicle-filter-controls select[name="seats"]').inputValue() === '7'
        await page.locator('[data-compare-shortlist]').click()
        const compared = await page.locator('#custom-compare-result table').count() === 1
        // A changed filter cannot leave an old comparison beside a new match
        // count. Keep exact saved keys, and allow comparison again on reset.
        const seatFilter = page.locator('.vehicle-filter-controls select[name="seats"]')
        await seatFilter.selectOption('4')
        const staleComparisonCleared = await page.locator('#custom-compare-result table').count() === 0 &&
          await page.locator('[data-compare-shortlist]').isDisabled() &&
          (await page.locator('[data-candidate-list] [role="status"]').innerText()).includes('0/2台') &&
          await page.locator('[data-candidate-list] li').count() === 2
        await seatFilter.selectOption('7')
        const restoredFilterComparison = await page.locator('[data-compare-shortlist]').isEnabled()
        // Same model and generation with two distinct official WLTC grades.
        await page.locator('[name="leftCar"]').selectOption('noah')
        await page.locator('[name="leftGeneration"]').selectOption('3')
        await page.locator('[name="leftSpec"]').selectOption('2022-10141632')
        await page.locator('[name="rightCar"]').selectOption('noah')
        await page.locator('[name="rightGeneration"]').selectOption('3')
        await page.locator('[name="rightSpec"]').selectOption('2022-10141633')
        await page.locator('#custom-compare button[type="submit"]').click()
        await page.locator('[data-fuel-planning] [name="distanceKm"]').fill('12000')
        await page.locator('[data-fuel-planning] [name="yenPerLitre"]').fill('180')
        await page.locator('[data-fuel-planning] button[type="submit"]').click()
        const fuel = await page.locator('[data-fuel-result]').innerText()
        const fuelToOwnership = await page.locator('[data-planning-form] [name="distanceKm"]').inputValue() === '12000'
        await page.locator('details.comparison-notebook:has([data-planning-form]) > summary').click()
        await page.locator('[data-planning-form] [name="distanceKm"]').fill('13000')
        const ownershipToFuel = await page.locator('[data-fuel-planning] [name="distanceKm"]').inputValue() === '13000'
        await page.goto(base + '/choose-two-vehicles.html?left=noah%3A3&leftGrade=2022-10141632&right=noah%3A3&rightGrade=2022-10141633', { waitUntil: 'networkidle' })
        const exactArticlePair = await page.locator('[data-candidate-list] li').count() === 2 &&
          await page.locator('[data-planning-form] [name="purchaseYen0"]').count() === 1
        await page.goto(base + '/choose-two-vehicles.html?candidates=noah%3A3%3A2022-10141632%2Cnoah%3A3%3A2022-10141633', { waitUntil: 'networkidle' })
        await page.locator('details.comparison-notebook:has([data-planning-form]) > summary').click()
        await page.locator('[data-planning-form] [name="spaceLength"]').fill('5800')
        await page.locator('[data-planning-form] [name="spaceWidth"]').fill('2600')
        await page.locator('[data-planning-form] [name="distanceKm"]').fill('12000')
        await page.locator('[data-planning-form] [name="purchaseBudgetMan"]').fill('350')
        for (const index of [0, 1]) {
          for (const [field, amount] of Object.entries({ purchaseYen: index === 0 ? '3000123' : '3000000', downPaymentYen: index === 0 ? '1000123' : '1000000', annualRatePercent: '2', taxYen: '35000', insuranceYen: '65000',
            maintenanceYen: '70000', resale3Yen: '1800000', resale5Yen: '1300000', resale10Yen: '300000' })) {
            await page.locator(`[data-planning-form] [name="${field}${index}"]`).fill(amount)
          }
        }
        await page.locator('[data-planning-form] button[type="submit"]').click()
        const ownership = await page.locator('[data-planning-result]').innerText()
        await page.locator('[data-save-candidates]').click()
        const savedKeys = await page.evaluate(() => JSON.parse(localStorage.getItem('carvista.verified-candidates.v1') || 'null')?.keys?.length)
        const sharedNoInputs = !(await page.locator('[data-share-candidates]').getAttribute('href')).includes('purchaseBudgetMan')
        await page.goto(base + '/parking-clearance.html?spec=noah%3A3%3A2022-10141632', { waitUntil: 'networkidle' })
        const parkingInherited = await page.locator('[name="spaceLength"]').inputValue() === '5800' &&
          await page.locator('[name="spaceWidth"]').inputValue() === '2600'
        const backToCosts = await page.locator('[data-parking-next] a').first().getAttribute('href')
        await page.goto(base + backToCosts, { waitUntil: 'networkidle' })
        const candidatesRetained = await page.locator('[data-candidate-list] li').count() === 2 &&
          await page.locator('[data-planning-form] [name="purchaseYen0"]').inputValue() === '3000123'
        await page.goto(base + '/parking-clearance.html?spec=noah%3A3%3A2022-10141632', { waitUntil: 'networkidle' })
        const checklistRoute = await page.locator('[data-parking-next] a').nth(2).getAttribute('href')
        await page.goto(base + checklistRoute, { waitUntil: 'networkidle' })
        const exactChecklist = await page.locator('#check-grade').inputValue() === 'noah:3:2022-10141632' &&
          (await page.locator('[data-checklist-next] a').first().getAttribute('href')).includes('candidates=')
        const offerRoute = await page.locator('[data-checklist-next] a').last().getAttribute('href')
        await page.goto(base + offerRoute, { waitUntil: 'networkidle' })
        const budgetInherited = (await page.locator('#auto-loan-form').innerText()).includes('350万円') &&
          await page.locator('#auto-loan-form [name="purchaseMan"]').inputValue() === '300.0123' &&
          await page.locator('#auto-loan-form [name="downMan"]').inputValue() === '100.0123' &&
          await page.locator('#auto-loan-form [name="annualRatePercent"]').inputValue() === '2'
        await page.locator('#auto-loan-form [name="months"]').fill('60')
        await page.locator('#auto-loan-form button').click()
        const termComparison = await page.locator('#auto-loan-terms').innerText()
        const finalRoute = await page.locator('[data-offer-next] a').first().getAttribute('href')
        await page.goto(base + finalRoute, { waitUntil: 'networkidle' })
        const finalCandidates = await page.locator('[data-candidate-list] li').count() === 2
        return { passed: candidateCount === 2 && restored && parkingSelected && checklistSelected && compared &&
          staleComparisonCleared && restoredFilterComparison &&
          fuel.includes('約93,913円/年') && fuel.includes('約98,182円/年') &&
          ownership.includes('3年') && ownership.includes('10年') && ownership.includes('借入利息') && savedKeys === 2 && sharedNoInputs &&
          fuelToOwnership && ownershipToFuel && exactArticlePair && parkingInherited && candidatesRetained && exactChecklist && budgetInherited && finalCandidates &&
          termComparison.includes('3年') && termComparison.includes('10年'),
          candidateCount, restored, parkingSelected, checklistSelected, compared, staleComparisonCleared, restoredFilterComparison, fuel,
          ownership: ownership.slice(0, 180), savedKeys, sharedNoInputs, fuelToOwnership, ownershipToFuel, exactArticlePair, parkingInherited,
          candidatesRetained, exactChecklist, budgetInherited, finalCandidates,
          termComparison: termComparison.slice(0, 180) }
      })() : null
      const parkingSpecProbe = !production && path === '/parking-clearance.html' ? await (async () => {
        const picker = page.locator('#parking-verified-spec')
        const grade = await picker.locator('option:not([value=""])').first().getAttribute('value')
        await picker.selectOption(grade)
        const source = await page.locator('#parking-spec-source a[href^="https://toyota.jp/"]').count()
        const selectedLength = await page.locator('[name="carLength"]').inputValue()
        await page.locator('[name="spaceLength"]').fill('6000')
        await page.locator('[name="spaceWidth"]').fill('3000')
        await page.locator('[name="limitHeight"]').fill('2500')
        await page.locator('[name="sideMargin"]').fill('300')
        await page.locator('#parking-clearance-form button[type="submit"]').click()
        const output = await page.locator('#parking-clearance-result').innerText()
        await page.locator('[name="carLength"]').fill(String(Number(selectedLength) + 10))
        const manualSource = await page.locator('#parking-spec-source').innerText()
        const linksAfterEdit = await page.locator('[data-parking-next] a').count()
        const loanHref = await page.locator('[data-parking-next] a').nth(1).getAttribute('href')
        return { passed: source === 1 && Number(selectedLength) > 0 && output.includes('実際に駐車・乗降できるという判定ではありません') &&
          linksAfterEdit === 3 && loanHref.includes(encodeURIComponent(grade)) && manualSource.includes('手入力'),
        source, linksAfterEdit, loanHref }
      })() : null
      const missingSpecProbe = !production && path === '/choose-two-vehicles.html' ? await (async () => {
        await page.goto(base + '/choose-two-vehicles.html?left=e-sky%3A0&right=noah%3A3&rightGrade=2022-10141632', { waitUntil: 'networkidle' })
        const fallback = await page.locator('[data-cost-fallback]').count() === 1 &&
          await page.locator('[data-fuel-planning]').count() === 0 &&
          await page.locator('[data-cost-fallback] a[href^="/used-car-estimate-compare.html?spec=noah%3A3%3A2022-10141632"]').count() === 1
        // The comparison now offers one parking link per vehicle. Follow the
        // explicitly selected NOAH grade rather than treating both as one link.
        const selectedParking = await page.locator('#custom-compare-result a[href^="/parking-clearance.html?spec=noah%3A3%3A2022-10141632"]').getAttribute('href')
        const noInventedSeats = !(await page.locator('#custom-compare-result').innerText()).includes('undefined人')
        await page.goto(base + selectedParking, { waitUntil: 'networkidle' })
        const parkingPrefilled = await page.locator('#parking-verified-spec').inputValue() === 'noah:3:2022-10141632'
        return { passed: fallback && noInventedSeats && parkingPrefilled,
          fallback, noInventedSeats, parkingPrefilled }
      })() : null
      const threeCandidateFilterProbe = !production && path === '/choose-two-vehicles.html' ? await (async () => {
        // Follow the actual phone journey, including the navigation back from
        // parking. Search words stay in the tab, never in the shared URL.
        // Earlier probes use the same browser context; begin as a new visitor.
        await page.evaluate(() => { sessionStorage.clear(); localStorage.removeItem('carvista.verified-candidates.v1') })
        await page.goto(base + '/', { waitUntil: 'networkidle' })
        await page.locator('#model-query').fill('ノア 2022')
        await page.locator('#model-finder button[type="submit"]').click()
        const searchLink = page.locator('#model-results a[href*="leftCar=noah"][href*="leftGeneration=3"]').first()
        const searchReached = await searchLink.count() === 1
        if (!searchReached) throw new Error('Noah 2022 search has no generation-specific comparison route')
        await searchLink.click()
        await page.waitForLoadState('networkidle')
        const finder = page.locator('details.comparison-notebook:has(> .vehicle-filter-controls)')
        if (!await finder.evaluate(details => details.open)) await finder.locator('summary').click()
        await page.locator('[data-clear-candidates]').click()
        await page.locator('.vehicle-filter-controls input[name="vehicleQuery"]').fill('ノア')
        await page.locator('.vehicle-filter-controls select[name="seats"]').selectOption('7')
        await page.locator('.vehicle-filter-controls input[name="yearMin"]').fill('2022')
        const keys = ['noah:3:2022-10141632', 'noah:3:2022-10141633', 'noah:3:2022-10141635']
        const matched = await page.locator('[data-verified-candidates] button[data-verified-add]').count()
        if (matched < 3) throw new Error(`Noah 2022 seven-seat filter found only ${matched} grades: ${await page.locator('[data-verified-candidates]').innerText()}`)
        for (const key of keys) await page.locator(`[data-verified-candidates] button[data-verified-add="${key}"]`).click()
        const threeSelected = await page.locator('[data-candidate-list] li').count() === 3
        await page.locator('[data-save-candidates]').click()
        await page.locator('[data-compare-shortlist]').click()
        const pairCompared = await page.locator('#custom-compare-result table').count() === 1
        const cleanComparisonUrl = !new URL(page.url()).searchParams.has('vehicleQuery')
        await page.reload({ waitUntil: 'networkidle' })
        const reloadRecovered = await page.locator('.vehicle-filter-controls input[name="vehicleQuery"]').inputValue() === 'ノア' &&
          await page.locator('.vehicle-filter-controls select[name="seats"]').inputValue() === '7' &&
          await page.locator('.vehicle-filter-controls input[name="yearMin"]').inputValue() === '2022' &&
          await page.locator('[data-candidate-list] li').count() === 3
        await page.locator('[data-fuel-planning] [name="distanceKm"]').fill('12000')
        await page.locator('[data-fuel-planning] [name="yenPerLitre"]').fill('180')
        await page.locator('[data-fuel-planning] button[type="submit"]').click()
        const fuelCalculated = (await page.locator('[data-fuel-result]').innerText()).includes('円/年')
        await page.evaluate(() => window.addEventListener('carvista:analytics', event => {
          sessionStorage.setItem('carvista.qa.purchase-step', JSON.stringify(event.detail))
        }, { once: true }))
        await page.locator('[data-candidate-list] a[href^="/parking-clearance.html?spec="]').first().click()
        await page.waitForLoadState('networkidle')
        const purchaseStep = await page.evaluate(() => JSON.parse(sessionStorage.getItem('carvista.qa.purchase-step') || 'null'))
        const intentMeasured = purchaseStep?.name === 'open_vehicle_purchase_step' &&
          purchaseStep.parameters?.step === 'parking' && purchaseStep.parameters?.source === 'candidate-list' &&
          purchaseStep.parameters?.candidate_count === 3 && !JSON.stringify(purchaseStep).includes('3200000')
        await page.locator('#parking-clearance-form [name="spaceLength"]').fill('5800')
        await page.locator('#parking-clearance-form [name="spaceWidth"]').fill('2600')
        await page.locator('#parking-clearance-form [name="limitHeight"]').fill('2000')
        await page.locator('#parking-clearance-form button[type="submit"]').click()
        const parkingCalculated = (await page.locator('#parking-clearance-result').innerText()).includes('寸法の差')
        const back = await page.locator('[data-parking-next] a').first().getAttribute('href')
        await page.goto(base + back, { waitUntil: 'networkidle' })
        const restoredFilters = await page.locator('.vehicle-filter-controls input[name="vehicleQuery"]').inputValue() === 'ノア' &&
          await page.locator('.vehicle-filter-controls select[name="seats"]').inputValue() === '7' &&
          await page.locator('.vehicle-filter-controls input[name="yearMin"]').inputValue() === '2022'
        const retainedThree = await page.locator('[data-candidate-list] li').count() === 3
        const shared = await page.locator('[data-share-candidates]').getAttribute('href')
        const privateQuery = !shared.includes('vehicleQuery') && !shared.includes('ノア')
        await page.locator('details.comparison-notebook:has([data-planning-form]) > summary').click()
        await page.locator('[data-planning-form] [name="purchaseYen0"]').fill('3200000')
        const fuelInherited = await page.locator('[data-planning-form] [name="distanceKm"]').inputValue() === '12000'
        const offer = await page.locator('[data-candidate-list] a[href^="/used-car-estimate-compare.html?spec="]').first().getAttribute('href')
        await page.goto(base + offer, { waitUntil: 'networkidle' })
        const gradeContext = (await page.locator('[data-offer-spec-context]').innerText()).includes('2022年1月 ハイブリッドS-G') &&
          await page.locator('[data-offer-spec-context] a[href^="https://toyota.jp/"]').count() === 1
        const priceInherited = await page.locator('#auto-loan-form [name="purchaseMan"]').inputValue() === '320'
        await page.evaluate(() => window.addEventListener('carvista:analytics', event => {
          if (event.detail.name === 'estimate_vehicle_loan') window.__qaLoanEvent = event.detail
        }))
        await page.locator('#auto-loan-form [name="downMan"]').fill('100')
        await page.locator('#auto-loan-form [name="annualRatePercent"]').fill('2')
        await page.locator('#auto-loan-form [name="months"]').fill('60')
        await page.locator('#auto-loan-form button').click()
        const loanCalculated = (await page.locator('#auto-loan-result').innerText()).includes('総返済額')
        const loanEvent = await page.evaluate(() => window.__qaLoanEvent)
        const loanMeasured = loanEvent?.parameters?.mode === 'purchase-total' && loanEvent.parameters?.selected_spec === true &&
          !JSON.stringify(loanEvent).includes('3200000')
        const checklist = await page.locator('[data-offer-next] a[href^="/used-car-condition-checklist.html?spec="]').getAttribute('href')
        await page.goto(base + checklist, { waitUntil: 'networkidle' })
        const checkSelected = await page.locator('#check-grade').inputValue() === keys[0]
        const final = await page.locator('[data-checklist-next] a').first().getAttribute('href')
        await page.goto(base + final, { waitUntil: 'networkidle' })
        const finalThree = await page.locator('[data-candidate-list] li').count() === 3 &&
          await page.locator('[data-planning-form] [name="purchaseYen0"]').inputValue() === '3200000'
        await page.goto(base + '/choose-two-vehicles.html?candidates=' + encodeURIComponent(keys.join(',')), { waitUntil: 'networkidle' })
        const cleanSharedList = await page.locator('[data-candidate-list] li').count() === 3 &&
          await page.locator('.vehicle-filter-controls input[name="vehicleQuery"]').inputValue() === '' &&
          await page.locator('.vehicle-filter-controls select[name="seats"]').inputValue() === ''
        await page.goto(base + '/used-car-estimate-compare.html?spec=unknown%3A0%3Agrade', { waitUntil: 'networkidle' })
        const invalidSpecWarning = await page.locator('[data-offer-spec-warning]').count() === 1 &&
          await page.locator('[data-offer-next]').count() === 0 &&
          await page.locator('#auto-loan-form [name="purchaseMan"]').inputValue() === ''
        return { passed: searchReached && threeSelected && pairCompared && cleanComparisonUrl && reloadRecovered && fuelCalculated && parkingCalculated && restoredFilters &&
          retainedThree && privateQuery && fuelInherited && priceInherited && loanCalculated && checkSelected && finalThree && cleanSharedList &&
          intentMeasured && gradeContext && loanMeasured && invalidSpecWarning,
          searchReached, threeSelected, pairCompared, cleanComparisonUrl, reloadRecovered, fuelCalculated, parkingCalculated, restoredFilters, retainedThree,
          privateQuery, fuelInherited, priceInherited, loanCalculated, checkSelected, finalThree, cleanSharedList,
          intentMeasured, gradeContext, loanMeasured, invalidSpecWarning }
      })() : null
      const slug = path.replace(/\W+/g, '-').replace(/^-|-$/g, '')
      await page.screenshot({ path: `${outputDir}/${slug || 'home'}-${width}.png`, fullPage: true })
      results.push({ path, width, status: response?.status(), ...layout, withheldCompareProbe, analyticsProbe, searchProbe, generationCandidatesProbe, quoteProbe, offerProbe, loanProbe, firstYearCashProbe, checklistProbe, chooseProbe, verifiedFilterProbe, serviceJourneyProbe, parkingSpecProbe, missingSpecProbe, threeCandidateFilterProbe, errors })
      await page.close()
    }
    await context.close()
  }
  if (!production) {
    const pcWidth = Number(process.env.MOBILE_QA_PC_WIDTH || 1280)
    if (!Number.isInteger(pcWidth) || pcWidth < 320 || pcWidth > 2000) throw new Error('Invalid PC QA width')
    const context = await browser.newContext({serviceWorkers:'block', viewport: { width: pcWidth, height: 900 }, deviceScaleFactor: 1 })
    await installQaNetworkGuard(context,base)
    const pcPages = process.env.MOBILE_QA_PC_PATHS?.split(',') || ['/', '/sienta-10-model-codes.html', '/noah-60-vs-70.html', '/cars/noah.html', '/voxy-80-used-check.html', '/n-box-jf1-used-check.html', '/noah-voxy-80-used-compare.html', '/used-car-estimate-compare.html']
    for (const path of pcPages) {
      const page = await context.newPage()
      const errors = []
      page.on('pageerror', error => errors.push(error.message))
      page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
      const response = await page.goto(base + path, { waitUntil: 'networkidle' })
      await page.evaluate(() => { for (const image of document.images) image.loading = 'eager' })
      await page.evaluate(async () => {
        for (let y = 0; y < document.documentElement.scrollHeight; y += 600) {
          scrollTo(0, y)
          await new Promise(resolve => setTimeout(resolve, 20))
        }
        scrollTo(0, 0)
        await document.fonts.ready
      })
      await page.waitForLoadState('networkidle')
      const layout = await page.evaluate(async () => ({
        viewport: innerWidth,
        documentWidth: document.documentElement.scrollWidth,
        fontLoaded: [...document.fonts].some(font => font.family === 'Zen Kaku Gothic New CV' && font.status === 'loaded'),
        brokenImages: (await Promise.all([...new Set([...document.images].map(image => image.currentSrc || image.src).filter(Boolean))].map(src => new Promise(resolve => {
          const image = new Image()
          image.onload = () => resolve(null)
          image.onerror = () => resolve(src)
          image.src = src
        })))).filter(Boolean),
      }))
      const slug = path.replace(/\W+/g, '-').replace(/^-|-$/g, '')
      await page.screenshot({ path: `${outputDir}/${slug || 'home'}-${pcWidth}.png` })
      results.push({ path, width: pcWidth, status: response?.status(), ...layout, errors })
      await page.close()
    }
    await context.close()
  }
} finally { await browser.close() }
await writeFile(`${outputDir}/results.json`, JSON.stringify(results, null, 2))
console.log(JSON.stringify(results, null, 2))
if (results.some(result => result.status !== 200 || (!production && !result.fontLoaded) || result.documentWidth > result.viewport + 1 || result.brokenImages.length || result.errors.length || result.withheldCompareProbe?.passed === false || result.searchProbe?.passed === false || result.generationCandidatesProbe?.passed === false || result.quoteProbe?.passed === false || result.loanProbe?.passed === false || result.firstYearCashProbe?.passed === false || result.checklistProbe?.passed === false || result.chooseProbe?.passed === false || result.verifiedFilterProbe?.passed === false || result.serviceJourneyProbe?.passed === false || result.parkingSpecProbe?.passed === false || result.missingSpecProbe?.passed === false || result.threeCandidateFilterProbe?.passed === false ||
  result.analyticsProbe?.passed === false || (production && (liveAffiliatePaths.has(result.path)
    ? !result.affiliate.visible || !result.affiliate.prLabel
    : result.affiliate.visible)))) process.exitCode = 1
