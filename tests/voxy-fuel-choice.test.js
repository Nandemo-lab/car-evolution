import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { test } from 'node:test'
import { compareVoxyFuelChoice } from '../src/voxy-fuel-choice-math.js'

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
