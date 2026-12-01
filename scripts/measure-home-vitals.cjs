const { chromium } = require('playwright')
const { mkdirSync, writeFileSync } = require('node:fs')

const [url, label] = process.argv.slice(2)
if (!url || !label) throw Error('Usage: node scripts/measure-home-vitals.cjs <url> <label>')
mkdirSync('top-refresh-evidence', { recursive: true })

;(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || undefined })
  const samples = []
  try {
    for (const width of [390, 1440]) {
      for (let run = 0; run < 3; run++) {
        const context = await browser.newContext({ viewport: { width, height: width === 390 ? 844 : 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce' })
        const page = await context.newPage()
        await page.addInitScript(() => {
          window.__topVitals = { lcp: 0, cls: 0, lcpElement: null }
          new PerformanceObserver(list => {
            for (const entry of list.getEntries()) {
              window.__topVitals.lcp = entry.startTime
              window.__topVitals.lcpElement = {
                tag: entry.element?.tagName || null,
                className: String(entry.element?.className || ''),
                url: entry.url || null,
                size: entry.size,
                loadTime: entry.loadTime,
                renderTime: entry.renderTime,
              }
            }
          }).observe({ type: 'largest-contentful-paint', buffered: true })
          new PerformanceObserver(list => {
            for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.__topVitals.cls += entry.value
          }).observe({ type: 'layout-shift', buffered: true })
        })
        const client = await context.newCDPSession(page)
        await client.send('Network.enable')
        await client.send('Network.emulateNetworkConditions', { offline: false, latency: 40, downloadThroughput: 200000, uploadThroughput: 100000 })
        await client.send('Emulation.setCPUThrottlingRate', { rate: 2 })
        await page.goto(url, { waitUntil: 'networkidle' })
        await page.waitForTimeout(1200)
        const vitals = await page.evaluate(() => ({
          ...window.__topVitals,
          navigation: (() => { const n = performance.getEntriesByType('navigation')[0]; return {responseEnd:n?.responseEnd,domContentLoaded:n?.domContentLoadedEventEnd} })(),
          criticalResources: performance.getEntriesByType('resource')
            .filter(entry => /voxy-90-forest|\.css($|\?)|home-.*\.js($|\?)/.test(entry.name))
            .map(entry => ({name: new URL(entry.name).pathname, startTime:entry.startTime,responseEnd:entry.responseEnd,transferSize:entry.transferSize,decodedBodySize:entry.decodedBodySize,initiatorType:entry.initiatorType})),
        }))
        samples.push({ width, run: run + 1, ...vitals })
        await context.close()
      }
    }
  } finally { await browser.close() }
  const median = values => [...values].sort((a, b) => a - b)[1]
  const summary = Object.fromEntries([390, 1440].map(width => [width, {
    lcp: median(samples.filter(x => x.width === width).map(x => x.lcp)),
    cls: median(samples.filter(x => x.width === width).map(x => x.cls)),
  }]))
  const report = { label, condition: 'local preview, Chromium, 40ms RTT, 1.6Mbps down, 2x CPU, three fresh contexts per width; lab values', summary, samples }
  writeFileSync(`top-refresh-evidence/vitals-${label}.json`, JSON.stringify(report, null, 2) + '\n')
  console.log(JSON.stringify(report))
})().catch(error => { console.error(error); process.exitCode = 1 })
