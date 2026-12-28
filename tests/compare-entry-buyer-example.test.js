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
