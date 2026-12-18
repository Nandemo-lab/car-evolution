import test from 'node:test'
import assert from 'node:assert/strict'
import spacia from '../src/cars/spacia.js'
import { readFile } from 'node:fs/promises'

test('Spacia model-code landing page answers the observed model-year queries without inventing a fourth generation', () => {
  assert.match(spacia.seo.title, /スペーシアの型式・年式一覧/)
  for (const code of ['MK32S', 'MK42S', 'MK53S', 'MK94S', 'MK54S']) {
    assert.ok(spacia.seo.description.includes(code), code)
    assert.ok(spacia.generationGuide.items.some(item => item.meta.includes(code)), code)
    assert.ok(spacia.generationGuide.intro.includes(code), code)
  }
  assert.equal(spacia.generations.length, 3)
  assert.match(spacia.seo.title, /3世代・5型式/)
  assert.equal(spacia.generationGuide.open,true)
  assert.match(spacia.seo.description, /MK53S（2017年）は2代目、MK54SとMK94S（2023年）は同じ3代目/)
  assert.match(spacia.seo.description, /2015年改良.*ターボの違い.*中古車選び/)
  assert.match(spacia.generationGuide.intro, /MK54SとMK94Sは別世代という意味ではありません/)
  assert.ok(spacia.references.items.some(item => item.url === 'https://www.suzuki.co.jp/about/csr/environmental_info/pdf/spacia.pdf'))
  assert.deepEqual(spacia.quickGuide.links.map(link=>link.href),['/spacia-model-code-years.html','/spacia-mk54s-vs-mk94s-2023-custom-xs-used.html','/spacia-mk53s-used-check.html','/spacia-mk53s-vs-mk94s.html','/compare-n-box-spacia.html'])
})

test('linked model-code guide lists all five codes and separates turbo from 4WD', async () => {
  const guide = await readFile(new URL('../spacia-model-code-years.html', import.meta.url), 'utf8')
  assert.match(guide, /MK32S・MK42S・MK53S・MK94S・MK54S。5つの型式を3世代/)
  assert.match(guide, /カスタムHYBRID XSターボは2WD・4WDともMK54S/)
  assert.match(guide, /標準HYBRID G／XとカスタムHYBRID XSはMK94S/)
  assert.match(guide, /MK54Sを4WD専用の型式と考えず/)
  assert.match(guide, /href="\/spacia-mk54s-vs-mk94s-2023-custom-xs-used.html"/)
  assert.doesNotMatch(guide, /4つの型式を3世代/)
})


test('Spacia model-code guide lets used-car buyers jump to the relevant type and then compare like-for-like', async () => {
  const guide = await readFile(new URL('../spacia-model-code-years.html', import.meta.url), 'utf8')
  for (const code of ['mk32s', 'mk42s', 'mk53s', 'mk94s']) {
    assert.match(guide, new RegExp('href="#' + code + '"'))
    assert.equal((guide.match(new RegExp('id="' + code + '"', 'g')) ?? []).length, 1)
  }
  const first = guide.match(/<article id="mk42s">([\s\S]*?)<\/article>/)[1]
  assert.match(first, /2015年5月は自然吸気車が先行し、ターボ車は同年8月/)
  assert.match(first, /初度登録月だけで改良前後を決めず/)
  const second = guide.match(/<article id="mk53s">([\s\S]*?)<\/article>/)[1]
  assert.match(second, /href="\/spacia-mk53s-used-check\.html"/)
  const third = guide.match(/<article id="mk94s">([\s\S]*?)<\/article>/)[1]
  assert.match(third, /href="\/spacia-mk54s-vs-mk94s-2023-custom-xs-used\.html"/)
  assert.match(third, /href="\/spacia-mk94-hybrid-g-vs-x-2023\.html"/)
})
