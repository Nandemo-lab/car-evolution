// Isolated PR evidence for the four TOP vehicle crops. The "before" state
// disables only their new CSS custom property in the browser; image files and
// every other card stay identical. Run after `vite preview` starts on :4173.
const { chromium } = require('playwright')
const { mkdirSync, writeFileSync } = require('node:fs')

const targets = new Map([
  ['kicks', 1.23], ['cr-v', 1.27], ['insight', 1.20], ['super-one', 1.28],
])
const out = 'top-card-evidence'
mkdirSync(out, { recursive: true })

;(async () => {
  const browser = await chromium.launch({ headless: true })
  const report = []
  try {
    for (const width of [390, 1440]) {
      const page = await browser.newPage({ viewport: { width, height: width === 390 ? 844 : 900 }, deviceScaleFactor: 1 })
      await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' })
      const initial = await page.locator('.mini-card[href] img').evaluateAll(imgs => imgs.map(img => ({
        name: img.alt,
        scale: Number(img.style.getPropertyValue('--top-card-scale')),
        src: img.getAttribute('src'),
      })))
      const expectedNames = new Set(['KICKS', 'CR-V', 'INSIGHT', 'SUPER-ONE'])
      if (!initial.filter(item => expectedNames.has(item.name)).every(item => item.scale === targets.get(item.src?.split('/').pop()?.replace('.webp', '')))) {
        throw Error(`One of the four new TOP scales is missing at ${width}px`)
      }
      const stages = {}
      for (const stage of ['before', 'after']) {
        if (stage === 'before') {
          await page.evaluate(() => {
            for (const slug of ['kicks', 'cr-v', 'insight', 'super-one']) {
              document.querySelector(`.mini-card[href="/cars/${slug}.html"] img`)?.style.setProperty('--top-card-scale', '1')
            }
          })
        } else {
          await page.evaluate(() => {
            const scales = { kicks: 1.23, 'cr-v': 1.27, insight: 1.20, 'super-one': 1.28 }
            for (const [slug, scale] of Object.entries(scales)) {
              document.querySelector(`.mini-card[href="/cars/${slug}.html"] img`)?.style.setProperty('--top-card-scale', String(scale))
            }
          })
        }
        stages[stage] = await page.locator('.mini-card[href]').evaluateAll(cards => cards.map(card => {
          const img = card.querySelector('img')
          const rect = card.getBoundingClientRect()
          const frame = card.querySelector('.mini-card-photo').getBoundingClientRect()
          return { href: card.getAttribute('href'), x: rect.x, y: rect.y + scrollY, width: rect.width,
            height: rect.height, frame: [frame.x, frame.y + scrollY, frame.width, frame.height],
            scale: img ? Number(getComputedStyle(img).getPropertyValue('--top-card-scale')) : null,
            src: img?.getAttribute('src') || null, loaded: img ? img.naturalWidth > 0 : true }
        }))
        for (const name of ['NISSAN', 'HONDA']) {
          const group = page.locator('.maker-group').filter({ has: page.locator('.maker-name', { hasText: name }) }).first()
          await group.scrollIntoViewIfNeeded()
          // The other maker groups use lazy images; decoding every card on
          // the page here can wait indefinitely for offscreen requests.
          await group.locator('img').evaluateAll(async imgs => {
            await Promise.all(imgs.map(img => Promise.race([
              img.decode().catch(() => {}),
              new Promise(resolve => setTimeout(resolve, 3500)),
            ])))
          })
          await group.screenshot({
            path: `${out}/${stage}-${width}-${name.toLowerCase()}.png`, animations: 'disabled',
            // Fixed navigation can cover the first row when Playwright scrolls
            // a long group into the viewport. Hide overlays only for evidence.
            style: '.mobile-site-header,.mobile-scroll-top{visibility:hidden!important}',
          })
        }
      }
      if (await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)) {
        throw Error(`Horizontal page overflow at ${width}px`)
      }
      for (let i = 0; i < stages.before.length; i++) {
        const a = stages.before[i], b = stages.after[i]
        if (JSON.stringify([a.href,a.x,a.y,a.width,a.height,a.frame,a.src]) !==
            JSON.stringify([b.href,b.x,b.y,b.width,b.height,b.frame,b.src])) {
          throw Error(`Image or card layout changed for ${a.href} at ${width}px`)
        }
        if (targets.has(a.href?.split('/').pop()?.replace('.html',''))) {
          const slug = a.href.split('/').pop().replace('.html','')
          if (a.scale !== 1 || b.scale !== targets.get(slug)) throw Error(`Unexpected ${slug} scale`)
          if (!b.loaded) throw Error(`Image did not load: ${slug}`)
        } else if (a.scale !== b.scale) throw Error(`Other vehicle changed: ${a.href}`)
      }
      report.push({ viewport: width, cards: stages.after.length, targets: [...targets], overflow: false,
        screenshots: ['before','after'].flatMap(stage => ['nissan','honda'].map(maker => `${stage}-${width}-${maker}.png`)) })
      await page.close()
    }
  } finally { await browser.close() }
  writeFileSync(`${out}/report.json`, JSON.stringify(report, null, 2) + '\n')
  console.log(JSON.stringify(report))
})().catch(error => { console.error(error); process.exitCode = 1 })
