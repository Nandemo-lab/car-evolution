import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { seatDriveDecisions } from '../src/data/seat-drive-decisions.js'

test('2022 Sienta hybrid X seats use separate official prices without treating room length as cargo length', async () => {
  const guide = seatDriveDecisions.find(item => item.slug === 'sienta-10-hybrid-x-five-seven-cargo')
  const rows = availableComparisonSpecs('sienta', 2)
  const five = rows.find(item => item.id === guide.left)
  const seven = rows.find(item => item.id === guide.right)
  assert.deepEqual([five.seats, seven.seats], [5, 7])
  assert.deepEqual([five.weight, seven.weight], [1330, 1350])
  const html = await readFile(new URL('../sienta-10-hybrid-x-five-seven-cargo.html', import.meta.url), 'utf8')
  for (const phrase of ['238万円', '242万円', '4万円差', '2030/2545mm', '荷室長', '1700mm制限', '名目5mm', '中古車の支払総額', '/sienta-10-2022-gas-x-five-vs-seven-ff.html']) {
    assert.ok(html.includes(phrase), phrase)
  }
})
