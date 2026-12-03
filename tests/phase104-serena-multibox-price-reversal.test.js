import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

test('Serena Multi Box and Multi Bed price order is tied to the release month', () => {
  const bed = readFileSync(new URL('../serena-c28-2026-multibox-vs-multibed.html', import.meta.url), 'utf8')
  const seats = readFileSync(new URL('../serena-c28-2026-multibox-five-vs-eight-seats.html', import.meta.url), 'utf8')
  assert.equal(3_614_600 - 3_572_800, 41_800)
  assert.equal(3_674_000 - 3_625_600, 48_400)
  assert.equal(3_572_800 - 3_043_700, 529_100)
  assert.equal(3_674_000 - 3_048_100, 625_900)
  assert.equal((bed.match(/data-phase79-multibox-bed-year/g) ?? []).length, 1)
  assert.equal((seats.match(/data-phase79-multibox-seat-year/g) ?? []).length, 1)
  assert.match(bed, /2026年11月改定後の税込本体<\/th><td>3,674,000円<\/td><td>3,625,600円/)
  assert.match(seats, /マルチボックスは5人・3,674,000円、通常車は8人・3,048,100円で差625,900円/)
  assert.match(bed, /261105-01-j/)
  assert.match(seats, /251218-01-j/)
})
