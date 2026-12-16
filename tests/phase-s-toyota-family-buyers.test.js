import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { phaseSToyotaFamilyBuyers } from '../src/data/phase-s-toyota-family-buyers.js'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'

test('Toyota family purchase questions retain exact seats, safety and source boundaries', async () => {
  assert.equal(phaseSToyotaFamilyBuyers.length, 8)
  assert.equal(new Set(phaseSToyotaFamilyBuyers.map(guide => guide.slug)).size, 8)
  for (const guide of phaseSToyotaFamilyBuyers) {
    assert.equal(gradeDecisionGuides.filter(item => item.slug === guide.slug).length, 1)
    assert.ok(guide.sources.length >= 3 && guide.sources.every(([, url]) => url.startsWith('https://')))
    assert.ok(guide.inspection.length > 75 && guide.fieldCheck.length > 75 && guide.decision.length > 75)
    assert.equal(guide.checkSteps.length, 3)
    const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
    assert.match(html, /車検証|装備票/)
    assert.match(html, /トヨタ/)
    const model = await readFile(new URL(`../cars/${guide.car}.html`, import.meta.url), 'utf8')
    assert.ok(model.includes(`href="/${guide.slug}.html"`))
    execFileSync(process.execPath, [new URL('../scripts/render-grade-decision-guides.mjs', import.meta.url).pathname, '--check', `--slug=${guide.slug}`])
  }
  const [noah, voxy, alphardSeats, alphardEngine, crossModel, suvVsMinivan, noahTradeUp, alphardDownsize] = phaseSToyotaFamilyBuyers
  assert.match(noah.answer, /X系ではオプション.*Si W×B IIなどその他は標準/)
  assert.match(voxy.answer, /ガソリン8人.*ハイブリッド7人/)
  assert.match(alphardSeats.answer, /5\.6m.*5\.8m/)
  assert.match(alphardEngine.answer, /1935mm.*1950mm/)
  assert.match(crossModel.answer, /250mm長く155mm幅広く110mm高く/)
  assert.match(suvVsMinivan.answer, /205mm長い一方、95mm狭く275mm高い/)
  assert.match(suvVsMinivan.inspection, /8人仕様.*転用しません/)
  assert.match(noahTradeUp.answer, /35mm幅広く70mm高く/)
  assert.match(noahTradeUp.facts[4][1], /JC08.*WLTC.*試験方式が違う/)
  assert.match(alphardDownsize.answer, /250mm短く120mm狭く40mm低い/)
  assert.match(alphardDownsize.fieldCheck, /35mm超過.*差は5mm/)
  assert.deepEqual(noah.decisionTable.rows.map(row => row[0]), ['車庫幅1700mmの例', 'ICSが必要な場合', '同じ8人席で比較'])
  assert.match(noah.decisionTable.body, /5mmの数値差を入庫保証にしません/)
  assert.match(voxy.decisionTable.rows[0][2], /7人定員.*8人を乗せる候補にはできない/)
  assert.match(voxy.decisionTable.body, /JC08値.*実燃費/)
  assert.match(suvVsMinivan.decisionTable.rows[0][1], /25mm超過/)
  assert.match(suvVsMinivan.decisionTable.rows[1][2], /差は5mm/)
})
