import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { test } from 'node:test'
import { compareVoxyFuelChoice, compareVoxyOwnership } from '../src/voxy-fuel-choice-math.js'

const example = { distance: 10000, fuelPrice: 180, gasTotal: 3390000, hybridTotal: 3740000, gasEconomy: 15, hybridEconomy: 23 }

test('2022 S-Z FF example is fuel-only and does not double count purchase price', () => {
  const result = compareVoxyFuelChoice(example)
  assert.equal(result.gasAnnualFuel, 120000)
  assert.ok(Math.abs(result.hybridAnnualFuel - 78260.87) < 0.01)
  assert.equal(result.purchaseGap, 350000)
  assert.ok(result.fuelOnlyYears > 8 && result.fuelOnlyYears < 9)
})

test('actual used-car estimate and reverse fuel economy do not claim a recovery period', () => {
  assert.equal(compareVoxyFuelChoice({ ...example, gasTotal: 3900000, hybridTotal: 3500000 }).fuelOnlyYears, null)
  assert.equal(compareVoxyFuelChoice({ ...example, gasEconomy: 30, hybridEconomy: 20 }).fuelOnlyYears, null)
  assert.equal(compareVoxyFuelChoice({ ...example, distance: 0 }).fuelOnlyYears, null)
})

test('missing or impossible inputs cannot produce a fabricated result', () => {
  for (const override of [{ fuelPrice: NaN }, { gasTotal: NaN }, { hybridEconomy: 0 }, { distance: -1 }]) {
    assert.throws(() => compareVoxyFuelChoice({ ...example, ...override }), RangeError)
  }
})

test('render preserves prior launch figures and links while keeping the live calculator', () => {
  const root = new URL('../', import.meta.url)
  execFileSync(process.execPath, ['scripts/render-powertrain-guides.mjs', '--slug=voxy-90-gas-vs-hybrid-choice', '--check'], { cwd: root })
  const html = readFileSync(new URL('../voxy-90-gas-vs-hybrid-choice.html', import.meta.url), 'utf8')
  assert.match(html, /data-phase34-fuel-scenario/)
  assert.match(html, /350,000円/)
  assert.match(html, /WLTC公表燃費<\/th><td>15\.0 km\/L<\/td><td>23\.0 km\/L/)
  assert.match(html, /voxy-fuel-choice-form/)
  assert.match(html, /voxy-90-hybrid-sg-ff-efour-parking-height\.html/)
  assert.match(html, /\/src\/voxy-fuel-choice\.js/)
})

test('fixed five-year horizon keeps purchase plus fuel separate from unknown maintenance and resale', () => {
  const result = compareVoxyOwnership({ ...example, holdingYears: 5 })
  assert.equal(result.gasFuelSubtotal, 3990000)
  assert.equal(Math.round(result.hybridFuelSubtotal), 4131304)
  assert.equal(Math.round(result.fuelIncludedGap), 141304)
  assert.equal(Math.ceil(result.breakEvenAnnualDistance), 16771)
  assert.equal(result.adjusted, null)
  assert.equal(result.incompleteOwnershipInputs, false)
  for (const [holdingYears, gap] of [[3, 224783], [8, 16087], [10, -67391]]) {
    const scenario = compareVoxyOwnership({ ...example, holdingYears })
    assert.equal(Math.round(scenario.fuelIncludedGap), gap)
  }
})

test('user-entered recurring costs and resale can reverse the fuel-only subtotal without double counting', () => {
  const result = compareVoxyOwnership({
    ...example, holdingYears: 5, gasNonFuelAnnual: 150000, hybridNonFuelAnnual: 140000,
    gasResale: 1200000, hybridResale: 1500000
  })
  assert.equal(result.adjusted.gasOwnershipNet, 3540000)
  assert.equal(Math.round(result.adjusted.hybridOwnershipNet), 3331304)
  assert.equal(Math.round(result.adjusted.ownershipNetGap), -208696)
  assert.ok(result.fuelIncludedGap > 0)
})

test('blank optional values are not assumed to be zero, explicitly entered zero is valid', () => {
  const partial = compareVoxyOwnership({
    ...example, holdingYears: 5, gasNonFuelAnnual: 0, hybridNonFuelAnnual: null,
    gasResale: null, hybridResale: null
  })
  assert.equal(partial.adjusted, null)
  assert.equal(partial.incompleteOwnershipInputs, true)
  const zeros = compareVoxyOwnership({
    ...example, holdingYears: 5, gasNonFuelAnnual: 0, hybridNonFuelAnnual: 0,
    gasResale: 0, hybridResale: 0
  })
  assert.equal(zeros.adjusted.ownershipNetGap, zeros.fuelIncludedGap)
  assert.equal(zeros.incompleteOwnershipInputs, false)
})

test('holding period and advanced inputs must be finite and in range; no false break-even for reverse prices', () => {
  for (const patch of [{ holdingYears: 0 }, { holdingYears: 1.5 }, { holdingYears: 21 },
    { holdingYears: NaN }, { gasNonFuelAnnual: -1 }, { hybridNonFuelAnnual: Infinity },
    { gasResale: NaN }, { hybridResale: 100000001 }]) {
    assert.throws(() => compareVoxyOwnership({ ...example, holdingYears: 5, ...patch }), RangeError)
  }
  assert.equal(compareVoxyOwnership({ ...example, holdingYears: 5, hybridEconomy: 15 }).breakEvenAnnualDistance, null)
  assert.equal(compareVoxyOwnership({ ...example, holdingYears: 5, hybridEconomy: 10 }).breakEvenAnnualDistance, null)
  assert.equal(compareVoxyOwnership({ ...example, holdingYears: 5, hybridTotal: 3000000 }).breakEvenAnnualDistance, null)
})

test('mobile-friendly advanced inputs retain a fuel-only fallback and explain assumptions', () => {
  const html = readFileSync(new URL('../voxy-90-gas-vs-hybrid-choice.html', import.meta.url), 'utf8')
  assert.match(html, /name="holdingYears"[^>]+min="1"[^>]+max="20"[^>]+value="5"[^>]+required/)
  for (const field of ['gasNonFuelAnnual', 'hybridNonFuelAnnual', 'gasResale', 'hybridResale']) {
    const input = html.match(new RegExp('<input name="' + field + '"[^>]+>'))?.[0]
    assert.ok(input)
    assert.doesNotMatch(input, /\b(value|required)\b/)
  }
  assert.match(html, /<summary>税・保険・整備費と売却見込額も含める（任意）<\/summary>/)
  assert.match(html, /入力された年額費用・売却見込額/)
  assert.match(html, /現在の販売価格や実際の売却額ではありません/)
  const css = readFileSync(new URL('../src/voxy-fuel-choice.css', import.meta.url), 'utf8')
  assert.match(css, /@media\(max-width:640px\)\{\.voxy-fuel-extra-fields\{grid-template-columns:1fr\}\}/)
})
