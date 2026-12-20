import { installQaNetworkGuard } from './carvista-qa-network-guard.mjs'
import { chromium } from 'playwright'

const browser = await chromium.launch({ headless: true })
try {
  for (const width of [375, 390, 430, 1440]) {
    const context = await browser.newContext({serviceWorkers:'block', viewport:{width,height:900}})
    await installQaNetworkGuard(context,'http://127.0.0.1:4173')
    const page=await context.newPage()
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto('http://127.0.0.1:4173/rav4-50-vs-60.html', { waitUntil: 'networkidle' })
    const form = page.locator('[data-rav4-parking] form')
    if (await form.count() !== 1) throw new Error(`RAV4 form absent at ${width}px`)
    await form.locator('[name=width]').fill('2000')
    await form.locator('[name=height]').fill('1800')
    await form.locator('[name=margin]').fill('50')
    await form.locator('button').click()
    const result = await page.locator('.rav4-parking-result').innerText()
    if (!result.includes('2019年 HYBRID G：車体幅との差 145mm、高さとの差 115mm') ||
        !result.includes('2025年 HEV Z：車体幅との差 145mm、高さとの差 120mm')) {
      throw new Error(`RAV4 result mismatch at ${width}px: ${result}`)
    }
    const sizes = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, visible: document.documentElement.clientWidth }))
    if (sizes.scroll > sizes.visible + 1) throw new Error(`RAV4 horizontal overflow at ${width}px: ${JSON.stringify(sizes)}`)
    if (errors.length) throw new Error(`RAV4 page errors at ${width}px: ${errors.join('; ')}`)
    console.log(`RAV4 garage worksheet ${width}px: result and layout OK`)
    await context.close()
  }
} finally {
  await browser.close()
}
