import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

test('four-wheel-drive Multi Box keeps bed reversal and five-seat premium in each price period', () => {
  const bed = readFileSync(new URL('../serena-c28-2026-multibox-vs-multibed.html', import.meta.url), 'utf8')
  const seats = readFileSync(new URL('../serena-c28-2026-multibox-five-vs-eight-seats.html', import.meta.url), 'utf8')
  assert.equal(3_820_300 - 3_778_500, 41_800)
  assert.equal(3_879_700 - 3_831_300, 48_400)
  assert.equal(3_778_500 - 3_249_400, 529_100)
  assert.equal(3_879_700 - 3_253_800, 625_900)
  assert.equal((bed.match(/data-phase80-multibox-bed-4wd/g) ?? []).length, 1)
  assert.equal((seats.match(/data-phase80-multibox-gas-4wd-seats/g) ?? []).length, 1)
  assert.match(bed, /ガソリン4WD・X XVパッケージベース・5人/)
  assert.match(seats, /通常車3,253,800円で差625,900円/)
  assert.match(seats, /通常車8人・3,249,400円/)
  assert.match(bed, /価格改定の原因を装備一つと推測しません/)
})
