const assert = require('node:assert/strict')
const { createHash } = require('node:crypto')
const { readFileSync, writeFileSync } = require('node:fs')
const { chromium } = require('playwright')

const reference = require('../tests/visual/reference/top-design-baseline.json')
const report = JSON.parse(readFileSync('top-refresh-evidence/report.json', 'utf8'))
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex')
const findings = []

assert.equal(sha256(readFileSync('src/home-refresh.css')), reference.cssSha256,
  'Approved TOP CSS changed; an explicit owner design instruction and a new baseline are required')

;(async () => {
  const { getDiscoveryStyle } = await import('../src/discovery.js')
  for (const [slug, scale] of Object.entries({
    kicks: 1.23, 'cr-v': 1.27, insight: 1.20, 'super-one': 1.28,
    voxy: 1.07, noah: 1.05, prius: 1.08, vezel: 1.08, stepwgn: 1.18,
    legacy: 1.1, tanto: 1.15, 'n-box': 1.07, spacia: 1.07,
  })) {
    assert.equal(getDiscoveryStyle({ slug }), `--top-card-scale:${scale}`, `${slug} TOP image scale changed`)
  }

  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || undefined })
  try {
    const page = await browser.newPage()
    for (const width of [390, 1440]) {
      const expected = reference.screenshots[width]
      const observed = report.find(item => item.width === width)
      assert.ok(observed, `${width}px browser capture missing`)
      assert.ok(observed.cardCount >= 43 && observed.cardImages === observed.cardCount && observed.heldCards.length === 0,
        `${width}px current published catalogue must show an image for every listed model`)
      for (const [part, coordinates] of Object.entries(expected.geometry)) {
        const actual = observed[part]
        for (const [index, field] of ['x', 'y', 'width', 'height'].entries()) {
          if (coordinates[index] === undefined) break
          // Different local Chromium/font builds can vary a few glyph pixels.
          const tolerance = part === 'title' && field === 'width' ? 10 : 4
          assert.ok(Math.abs(actual[field] - coordinates[index]) <= tolerance,
            `${width}px ${part}.${field}: ${actual[field]} differs from approved ${coordinates[index]}`)
        }
      }
      const baseline = readFileSync(`tests/visual/reference/home-${width}.png`)
      assert.equal(sha256(baseline), expected.sha256, `${width}px approved screenshot changed`)
      const current = readFileSync(`top-refresh-evidence/home-${width}.png`)
      const pixels = await page.evaluate(async ({ first, second, width, bottom }) => {
        const decode = async base64 => {
          const image = new Image()
          image.src = `data:image/png;base64,${base64}`
          await image.decode()
          const canvas = document.createElement('canvas')
          canvas.width = width
          canvas.height = bottom
          const context = canvas.getContext('2d', { willReadFrequently: true })
          context.drawImage(image, 0, 0)
          return context.getImageData(0, 0, width, bottom).data
        }
        const a = await decode(first)
        const b = await decode(second)
        let absolute = 0
        let changed = 0
        for (let index = 0; index < a.length; index += 4) {
          const red = Math.abs(a[index] - b[index])
          const green = Math.abs(a[index + 1] - b[index + 1])
          const blue = Math.abs(a[index + 2] - b[index + 2])
          absolute += red + green + blue
          if (Math.max(red, green, blue) > 32) changed++
        }
        const count = width * bottom
        return { meanAbsolute: absolute / (count * 3), fractionChanged: changed / count }
      }, { first: baseline.toString('base64'), second: current.toString('base64'), width, bottom: expected.fixedRegionBottom })
      findings.push({ width, cards: observed.cardCount, fixedRegionBottom: expected.fixedRegionBottom, ...pixels })
      assert.ok(pixels.meanAbsolute < 8 && pixels.fractionChanged < 0.1,
        `${width}px approved TOP appearance changed: ${JSON.stringify(pixels)}`)
    }
  } finally {
    await browser.close()
    writeFileSync('top-refresh-evidence/design-regression.json', `${JSON.stringify({ approvedCommit: reference.approvedCommit, findings }, null, 2)}\n`)
  }
  console.log(JSON.stringify({ approvedCommit: reference.approvedCommit, findings }))
})().catch(error => { console.error(error); process.exitCode = 1 })
