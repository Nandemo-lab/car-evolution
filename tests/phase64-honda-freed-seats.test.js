import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase64HondaFreed2024SeatDriveSpecs } from '../src/phase64-honda-freed-2024-seat-drive-specs.js'
import { phase64FreedSeatDriveGuides } from '../src/data/phase64-freed-seat-drive-guides.js'

test('2024 FREED seat and drive rows preserve the source-specific capacity and dimensions', async () => {
  const rows = phase64HondaFreed2024SeatDriveSpecs['freed:2']
  const all = availableComparisonSpecs('freed', 2)
  assert.equal(rows.length, 10)
  assert.equal(new Set(rows.map(row => row.id)).size, 10)
  for (const row of rows) {
    assert.equal(all.filter(item => item.id === row.id).length, 1)
    assert.match(row.source, /202406\/4240627-freed\.pdf#page=46$/)
    assert.equal(row.height, row.drive === '4WD' ? 1780 : 1755)
    assert.equal(row.width, row.grade.includes('CROSSTAR') ? 1720 : 1695)
  }
  const airSeven = rows.find(row => row.id === 'honda-202406-freed-ehev-air-ex-ff-seven')
  const crossFive = rows.find(row => row.id === 'honda-202406-freed-ehev-crosstar-4wd-five')
  assert.deepEqual([airSeven.code, airSeven.seats, crossFive.code, crossFive.seats], ['6AA-GT5', 7, '6AA-GT8', 5])
  assert.equal(rows.filter(row => row.grade.includes('AIR EX') && row.drive === '4WD' && row.seats === 7).length, 0)
  for (const guide of phase64FreedSeatDriveGuides) {
    const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
    assert.ok(html.includes('2024年') && html.includes('発売時') && html.includes('車検証'))
    assert.ok(html.includes('4240627-freed.pdf#page=46'))
    assert.ok(!html.includes('<img '))
  }
})
