import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { phaseTNextBuyers } from '../src/data/phase-t-next-buyers.js'
import rav4Comparison from '../src/data/comparisons/rav4-50-vs-60.js'

const slug = 'rav4-50-2019-x-vs-gz-tire-replacement-cost'
const item = phaseTNextBuyers.find(page => page.slug === slug)
test('RAV4 2019 tire quote guide fixes the exact grade and separates equipment table from individual catalog rows', () => {
  assert.equal(phaseTNextBuyers.filter(page => page.slug === slug).length, 1)
  assert.match(item.answer, /Xは225\/65R17・17×7J、G“Z package”は235\/55R19・19×7\.5J/)
  assert.match(item.answer, /同じ6BA-MXAA54・2\.0Lガソリン4WD/)
  assert.match(item.facts.find(([label]) => label === '出典の照合')[1], /個別諸元のタイヤ欄は「‐」.*同年トヨタ公式主要装備表/)
  assert.match(item.facts.find(([label]) => label.includes('18インチの参考仕様'))[1], /225\/60R18・18×7J.*6AA-AXAH54.*別仕様/)
  assert.match(item.decisionNote.intro, /流用を許す意味ではありません/)
  assert.match(item.decisionTable.body, /18インチのG／HYBRID Gを候補に加えるなら、その個体の指定と実装着を確定/)
  assert.ok(item.sources.some(([, url]) => url.endsWith('/201904/10120929/')))
  assert.equal(item.image, '/images/cars/rav4/axah54-2019-hybrid-g.webp')
  assert.match(item.intro, /6代目の60系や別年式の装備は含みません/)
  assert.ok(item.sources.some(([,url]) => url.endsWith('rav4_main_s_201904.pdf#page=9')))
  assert.ok(item.sources.some(([,url]) => url.endsWith('/201904/10120927/')))
  assert.ok(item.sources.some(([,url]) => url.endsWith('/201904/10120925/')))
  assert.match(item.inspection, /四輪の側面表示.*荷重・速度記号/)
  assert.match(item.decision, /セット価格には4本分を再加算しません/)
  assert.match(item.decision, /製品適合、安全性能の数値を径だけから推測しません/)
  assert.match(item.decisionTable.body, /未確認の費用は0円とせず/)
})
test('RAV4 tire article renders the source-backed values and uses the approved reference image without speculative visual fitment', async () => {
  const page = await readFile(new URL('../' + slug + '.html', import.meta.url), 'utf8')
  assert.ok(page.includes(item.answer))
  assert.ok(page.includes(item.decisionTable.title))
  assert.match(page, /メーカー公式資料/)
  assert.match(page, /<img src="\/images\/cars\/rav4\/axah54-2019-hybrid-g\.webp"/)
  assert.match(page, /HYBRID G E-Four（6AA-AXAH54）を題材にした既存制作画像/)
  assert.match(page, /主比較のX／G Zパッケージの姿ではありません/)
  assert.match(page, /タイヤサイズ・実装着・適合は画像から判定せず/)
  const car = await readFile(new URL('../cars/rav4.html', import.meta.url), 'utf8')
  assert.ok(car.includes('href="/' + slug + '.html"'))
  assert.ok(rav4Comparison.links.some(link => link.href === '/' + slug + '.html'))
  for (const href of [item.related, item.actionHref, item.decisionNote.href]) {
    assert.ok(page.includes('href="' + href + '"'))
    assert.ok((await readFile(new URL('..' + href, import.meta.url), 'utf8')).includes('<main'))
  }
})
