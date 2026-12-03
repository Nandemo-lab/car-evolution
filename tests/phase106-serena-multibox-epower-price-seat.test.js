import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

test('e-POWER Multi Box prices keep year, powertrain source uncertainty and five-seat choice', () => {
  const bed = readFileSync(new URL('../serena-c28-2026-multibox-vs-multibed.html', import.meta.url), 'utf8')
  const seats = readFileSync(new URL('../serena-c28-2026-multibox-five-vs-eight-seats.html', import.meta.url), 'utf8')
  assert.equal(4_154_700 - 4_112_900, 41_800)
  assert.equal(4_237_200 - 4_188_800, 48_400)
  assert.equal(4_112_900 - 3_583_800, 529_100)
  assert.equal(4_237_200 - 3_611_300, 625_900)
  assert.equal((bed.match(/data-phase81-multibox-bed-epower/g) ?? []).length, 1)
  assert.equal((seats.match(/data-phase81-multibox-epower-seats/g) ?? []).length, 1)
  for (const html of [bed, seats]) {
    assert.match(html, /HR14DDe-EM57/)
    assert.match(html, /HR14DDe-EM47/)
    assert.match(html, /誤記か/)
  }
  assert.match(seats, /マルチボックス5人・4,112,900円と通常車8人・3,583,800円/)
  assert.match(bed, /マルチボックス4,237,200円、マルチベッド4,188,800円/)
})
