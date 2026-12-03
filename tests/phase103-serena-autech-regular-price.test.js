import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

test('November AUTECH LINE four drivetrain premiums use same-period regular grades', () => {
  const html = readFileSync(new URL('../serena-c28-2026-autech-line-eight-seat.html', import.meta.url), 'utf8')
  assert.equal((html.match(/data-phase78-autech-normal-price/g) ?? []).length, 1)
  assert.equal((html.match(/data-phase77-autech-year-prices/g) ?? []).length, 1)
  const pairs = [
    ['ガソリン・2WD・8人', 3_275_800, 3_385_800],
    ['ガソリン・4WD・8人', 3_542_000, 3_652_000],
    ['e-POWER・2WD・8人', 3_822_500, 3_932_500],
    ['e-4ORCE・4WD・7人', 4_188_800, 4_298_800],
  ]
  for (const [drive, regular, autech] of pairs) {
    assert.equal(autech - regular, 110_000)
    assert.match(html, new RegExp(`${drive}</th><td>${regular.toLocaleString('en-US')}円</td><td>${autech.toLocaleString('en-US')}円</td><td>110,000円`))
  }
  assert.match(html, /2026年2月の価格を11月の同時比較へ転用しません/)
})
