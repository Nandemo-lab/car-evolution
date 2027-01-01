import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { compareOwnershipCosts } from '../src/ownership-cost.js'

test('entry worked example agrees with the existing ownership engine and discloses assumptions', () => {
  const base = { powertrain: 'ガソリン', taxYen: 30000, insuranceYen: 60000,
    maintenanceYen: 50000, resaleYen: { 5: 800000 } }
  const result = compareOwnershipCosts({ candidates: [
    { ...base, key: 'lowerPurchase', economy: { cycle: 'WLTC', kmPerL: 15 }, purchaseYen: 2500000, downPaymentYen: 2500000 },
    { ...base, key: 'lowerFuel', economy: { cycle: 'WLTC', kmPerL: 20 }, purchaseYen: 2700000, downPaymentYen: 2700000 }
  ], distanceKm: 10000, yenPerLitre: 180, periodYears: [5] })
  const [a, b] = result.rows
  assert.equal(a.fuelYen, 120000)
  assert.equal(b.fuelYen, 90000)
  assert.equal((a.fuelYen - b.fuelYen) * 5, 150000)
  assert.equal(b.years[0].totalYen - a.years[0].totalYen, 50000)
  const html = readFileSync(new URL('../choose-two-vehicles.html', import.meta.url), 'utf8')
  for (const phrase of ['年1万km・180円/L', '年12万円と9万円', '5年で15万円差', '5年で5万円多く', '架空の比較条件', '借入利息', '売却見込額']) assert.ok(html.includes(phrase), phrase)
})

// A static alternative is required, not a text-length exemption for the JS-only tool.
test('entry has a usable no-script handoff without changing the normal comparison UI', () => {
  const html = readFileSync(new URL('../choose-two-vehicles.html', import.meta.url), 'utf8')
  const blocks = [...html.matchAll(/<noscript>([\s\S]*?)<\/noscript>/g)].map(m => m[1])
  assert.equal(blocks.length, 2)
  assert.ok(blocks[0].includes('.cv-ux-modes,#verified-vehicle-finder,#custom-compare-result{display:none}'))
  const handoff = blocks[1]
  for (const phrase of ['車種の選択・自動試算にはJavaScriptが必要', '年間燃料費＝年間走行距離（km）÷公表燃費（km/L）×燃料単価（円/L）', '未確認の金額は空欄', 'href="#compare-evidence"']) assert.ok(handoff.includes(phrase), phrase)
  assert.match(html, /<details class="cv-ux-detail" id="compare-evidence"><summary>世代比較の例と公式資料/)
  for (const path of ['/cars/voxy.html', '/voxy-70-2007-vs-2010-face.html', '/parking-length-5000-large-minivan.html', '/used-car-estimate-repair-warranty-total.html']) {
    assert.ok(handoff.includes('href="' + path + '"'), path)
    assert.match(readFileSync(new URL('..' + path, import.meta.url), 'utf8'), /<h1[ >]/)
  }
  assert.ok(html.includes('<form id="custom-compare">'))
  assert.ok(html.includes('<script type="module" src="/src/compare-your-cars.js">'))
  assert.equal((10000 / 15 * 180) - (10000 / 20 * 180), 30000)
})
