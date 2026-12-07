import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { warrantyWindow } from '../src/warranty-window.js'

test('calendar and mileage cap can separately end a written warranty', () => {
  const two = warrantyWindow({ startKm: 35000, annualKm: 12000, durationMonths: 24, limitKm: 60000, ownershipMonths: 84 })
  assert.equal(two.endsBy, 'time')
  assert.equal(two.expiresMonths, 24)
  assert.equal(two.uncoveredMonths, 60)
  const five = warrantyWindow({ startKm: 35000, annualKm: 12000, durationMonths: 60, limitKm: 100000, ownershipMonths: 84 })
  assert.equal(five.endsBy, 'time')
  assert.equal(five.uncoveredMonths, 24)
  const highMileage = warrantyWindow({ startKm: 35000, annualKm: 25000, durationMonths: 60, limitKm: 60000, ownershipMonths: 36 })
  assert.equal(highMileage.endsBy, 'distance')
  assert.equal(highMileage.uncoveredMonths, 24)
})

test('missing or impossible warranty terms do not become zero or a new promise', () => {
  for (const values of [
    { startKm: 1000, annualKm: '', durationMonths: 24, limitKm: 2000, ownershipMonths: 36 },
    { startKm: 1000, annualKm: 5000, durationMonths: 24, limitKm: 999, ownershipMonths: 36 },
    { startKm: 1000, annualKm: 5000, durationMonths: 24.5, limitKm: 2000, ownershipMonths: 36 },
    { startKm: 1000, annualKm: 5000, durationMonths: 24, limitKm: 2000, ownershipMonths: -1 },
  ]) assert.throws(() => warrantyWindow(values), RangeError)
})

test('a scheduled long journey advances mileage expiry only if it occurs before the existing limit', () => {
  const quote = { startKm: 35000, annualKm: 12000, durationMonths: 60, limitKm: 60000, ownershipMonths: 72 }
  const ordinary = warrantyWindow(quote)
  assert.equal(ordinary.expiresMonths, 25)
  const journey = warrantyWindow({ ...quote, oneTimeKm: 10000, oneTimeMonth: 12 })
  assert.equal(journey.expiresMonths, 15)
  assert.equal(journey.tripAdvancesByMonths, 10)
  assert.equal(journey.uncoveredMonths, 57)
  const crosses = warrantyWindow({ ...quote, oneTimeKm: 20000, oneTimeMonth: 12 })
  assert.equal(crosses.expiresMonths, 12)
  assert.equal(warrantyWindow({ ...quote, oneTimeKm: 10000, oneTimeMonth: 30 }).expiresMonths, 25)
  assert.throws(() => warrantyWindow({ ...quote, oneTimeKm: 10000 }), /両方/)
  assert.throws(() => warrantyWindow({ ...quote, oneTimeMonth: 12 }), /両方/)
  assert.throws(() => warrantyWindow({ ...quote, oneTimeKm: 1000, oneTimeMonth: 73 }), /保有予定期間内/)
})

test('static warranty explanation remains present without executing the calculator', async () => {
  const html = await readFile(new URL('../used-car-warranty-end-before-ownership-term.html', import.meta.url), 'utf8')
  assert.match(html, /id="warranty-window-form"/)
  assert.match(html, /保証外の期間/)
  assert.match(html, /https:\/\/www\.aftc\.or\.jp\/contents\/am\/kiyaku\/chuuko\/hitsuyou\.html/)
  assert.match(html, /src="\/src\/warranty-window-page\.js"/)
})
