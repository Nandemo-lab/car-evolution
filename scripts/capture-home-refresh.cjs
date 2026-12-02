const { chromium } = require('playwright')
const { mkdirSync, writeFileSync } = require('node:fs')
const out = 'top-refresh-evidence'
mkdirSync(out, { recursive: true })
;(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || undefined })
  const results = []
  try {
    for (const width of [320, 375, 390, 430, 768, 1024, 1440]) {
      const page = await browser.newPage({ viewport: { width, height: width < 700 ? 844 : 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce' })
      const errors = []
      page.on('pageerror', error => errors.push(error.message))
      await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' })
      await page.locator('.home-evolution').scrollIntoViewIfNeeded()
      await page.locator('.home-evolution-era img').evaluateAll(async imgs => Promise.all(imgs.map(img => img.decode().catch(() => {}))))
      const allCardImages = page.locator('.maker-cars .mini-card img')
      for (let i = 0; i < await allCardImages.count(); i++) {
        const img = allCardImages.nth(i)
        await img.scrollIntoViewIfNeeded()
        await img.evaluate(node => node.decode())
      }
      await page.evaluate(() => window.scrollTo(0,0))
      await page.screenshot({path: `${out}/home-${width}.png`, fullPage:true, animations:'disabled'})
      const data = await page.evaluate(() => {
        const box = sel => {const r=document.querySelector(sel).getBoundingClientRect();return {x:r.x,y:r.y+scrollY,width:r.width,height:r.height}}
        return {overflow: document.documentElement.scrollWidth-document.documentElement.clientWidth,
          hero:box('.home-hero'), car:box('.home-hero-image'), title:box('.home-hero-title'), search:box('.home-search-row'),
          shortcuts:box('.home-shortcuts'), compare:box('.home-evolution'), list:box('.all-cars'),
          heroLoaded:document.querySelector('.home-hero-image').naturalWidth>0,
          compareLoaded:[...document.querySelectorAll('.home-evolution-era img')].every(img=>img.naturalWidth>0),
          cardsLoaded:[...document.querySelectorAll('.maker-cars .mini-card img')].every(img=>img.naturalWidth>0),
          canonical:!!document.querySelector('link[rel=canonical]'), jsonLd:!!document.querySelector('script[type="application/ld+json"]'),
          titleText:document.querySelector('h1').innerText, description:document.querySelector('.home-hero-desc').innerText,
          titleLineRects:[...document.querySelector('h1').childNodes].filter(node=>node.nodeType===Node.TEXT_NODE).map(node=>{const range=document.createRange();range.selectNodeContents(node);return range.getClientRects().length}),
          cardCount:document.querySelectorAll('.maker-cars .mini-card[href]').length,
          cardImages:document.querySelectorAll('.maker-cars .mini-card[href] img').length,
          firstMakerColumns:getComputedStyle(document.querySelector('.maker-group .maker-cars')).gridTemplateColumns.split(' ').length,
          heldCards:[...document.querySelectorAll('.maker-cars .mini-card[href]')].filter(card=>card.querySelector('.mini-card-text-visual')).map(card=>card.getAttribute('href')),
          comparisonHref:document.querySelector('.home-evolution-link').getAttribute('href'),
          comparePhotoClear:[...document.querySelectorAll('.home-evolution-era')].every(era=>era.querySelector('.home-evolution-photo').getBoundingClientRect().bottom<=era.querySelector('span').getBoundingClientRect().top),
          compareHeadingClear:document.querySelector('.home-evolution-heading').getBoundingClientRect().bottom<=document.querySelector('.home-evolution-photo').getBoundingClientRect().top}
      })
      if (data.overflow>0 || !data.heroLoaded || !data.compareLoaded || !data.cardsLoaded || !data.canonical || !data.jsonLd || errors.length) throw Error(`${width}px layout/SEO/image/JS: ${JSON.stringify({data,errors})}`)
      if (width < 700 && data.titleLineRects.some(count=>count!==1)) throw Error(`Catchphrase wrapped beyond two lines at ${width}px: ${JSON.stringify(data.titleLineRects)}`)
      // Published models can grow; every listed car must still have a reviewed
      // image. The accepted 43 are a floor, never a fixed rendering count.
      if (data.cardCount<43 || data.cardImages!==data.cardCount || data.heldCards.length!==0 || data.comparisonHref!=='/cars/voxy.html') throw Error(`Card count, reviewed images or comparison link changed: ${JSON.stringify(data)}`)
      if (width < 700 && data.firstMakerColumns !== 2) throw Error(`Mobile catalogue is not two columns at ${width}px`)
      if (!data.comparePhotoClear || !data.compareHeadingClear) throw Error(`VOXY photos overlap the heading or labels at ${width}px`)
      if (width===390 && (data.search.y+data.search.height>844 || data.compare.y>844)) throw Error(`Search/comparison below first screen: ${JSON.stringify(data)}`)
      results.push({width,...data,errors})
      if (width === 390 || width === 1440) {
        for (const slug of ['kicks','cr-v','insight','super-one']) {
          const card = page.locator(`.mini-card[href="/cars/${slug}.html"]`)
          await card.scrollIntoViewIfNeeded()
          const image = card.locator('img')
          await image.evaluate(img => img.decode())
          if (!await image.evaluate(img => img.naturalWidth > 0)) throw Error(`${slug} TOP image did not load at ${width}px`)
          await card.screenshot({path:`${out}/card-${slug}-${width}.png`})
        }
      }
      if (width === 390) {
        await page.evaluate(() => document.querySelector('#home-evolution').scrollIntoView())
        await page.waitForTimeout(200)
        const header = await page.evaluate(() => {
          const fixed = document.querySelector('[data-mobile-site-header]')
          const hero = document.querySelector('.home-logo')
          const fixedLogo = fixed.querySelector('.mobile-site-logo')
          return { visible: fixed.classList.contains('is-visible'), top: document.querySelector('#home-evolution').getBoundingClientRect().top,
            text: fixedLogo.textContent, heroText: hero.textContent,
            size: getComputedStyle(fixedLogo).fontSize, heroSize: getComputedStyle(hero).fontSize,
            family: getComputedStyle(fixedLogo).fontFamily, heroFamily: getComputedStyle(hero).fontFamily }
        })
        if (!header.visible || header.top < 48 || header.text !== header.heroText || header.size !== header.heroSize || header.family !== header.heroFamily) throw Error(`TOP fixed header and anchor: ${JSON.stringify(header)}`)
        results.at(-1).header = header
        for (const [query, slug] of [['VOXY','voxy'],['ヴォクシー','voxy'],['N-BOX','n-box'],['JF1','n-box'],['ZRR80','voxy'],['ぼくしー','voxy']]) {
          await page.locator('#model-query').fill(query)
          await page.locator('#model-finder button[type=submit]').click()
          const links = await page.locator('#model-results a').evaluateAll(items=>items.map(a=>a.getAttribute('href')))
          if (!links.some(href=>href?.startsWith(`/cars/${slug}.html`))) throw Error(`Search failed: ${query} -> ${JSON.stringify(links)}`)
        }
        await page.locator('[data-open-year]').last().click()
        if (!await page.locator('#year-finder').evaluate(el=>el.open)) throw Error('Year finder did not expand')
        await page.locator('[data-year-car]').selectOption('voxy')
        await page.locator('[data-year-value]').selectOption('2022')
        await page.locator('[data-year-finder-form] button').click()
        if (!await page.locator('[data-year-result]').innerText().then(text=>text.includes('90系'))) throw Error('Year result missing 90 series')
        await page.locator('#home-menu-toggle').click()
        if (await page.locator('#home-menu').isVisible() === false) throw Error('Menu did not open')
        await page.locator('#home-menu-toggle').click()
        await page.locator('#maker-filter button[data-maker="NISSAN"]').click()
        if (await page.locator('.maker-group:visible').count() !== 1) throw Error('Maker filter did not isolate Nissan')
        const makerTabs = await page.locator('#maker-filter > div').evaluate(el=>({client:el.clientWidth,scroll:el.scrollWidth,buttonHeight:el.querySelector('button').getBoundingClientRect().height}))
        if (makerTabs.scroll<=makerTabs.client || makerTabs.buttonHeight<44) throw Error(`Manufacturer tabs are not horizontally scrollable/tappable: ${JSON.stringify(makerTabs)}`)
        await page.locator('#maker-filter button[data-maker="SUBARU"]').scrollIntoViewIfNeeded()
        await page.locator('#maker-filter button[data-maker="SUBARU"]').click()
        if (await page.locator('.maker-group:visible').count() !== 1 || !await page.locator('.maker-group:visible .maker-name').innerText().then(text=>text==='SUBARU')) throw Error('Scrolled manufacturer tab failed')
        results.at(-1).interactions = 'search 6/6, year, menu, manufacturer passed'
      }
      await page.close()
    }
  } finally { await browser.close() }
  writeFileSync(`${out}/report.json`, JSON.stringify(results,null,2)+'\n')
  console.log(JSON.stringify(results.map(({width,overflow,search,compare,interactions})=>({width,overflow,searchBottom:search.y+search.height,compareTop:compare.y,interactions}))))
})().catch(error=>{console.error(error);process.exitCode=1})
