import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase65HondaFreed2024CompletionSpecs } from '../src/phase65-honda-freed-2024-completion-specs.js'
import { phase65FreedCrosstarFive4wdGuide } from '../src/data/phase65-freed-crosstar-five-4wd-guide.js'

test('June 2024 FREED launch configuration matrix stays complete without duplicate seats', async () => {
  const six = phase65HondaFreed2024CompletionSpecs['freed:2']
  const launch = availableComparisonSpecs('freed', 2).filter(row => row.grade.startsWith('2024年6月 '))
  assert.equal(six.length, 6)
  assert.equal(launch.length, 18)
  assert.equal(new Set(launch.map(row => `${row.grade}|${row.code}|${row.drive}|${row.seats}`)).size, 18)
  assert.equal(launch.filter(row => row.grade.includes('AIR EX') && row.drive === '4WD' && row.seats === 7).length, 0)
  for (const row of six) {
    assert.equal(row.height, row.drive === '4WD' ? 1780 : 1755)
    assert.equal(row.width, row.grade.includes('CROSSTAR') ? 1720 : 1695)
  }
  const gas = launch.find(row => row.id === 'honda-202406-freed-gas-crosstar-4wd-five')
  const hybrid = launch.find(row => row.id === 'honda-202406-freed-ehev-crosstar-4wd-five')
  assert.deepEqual([gas.code, hybrid.code, gas.seats, hybrid.seats], ['5BA-GT4', '6AA-GT8', 5, 5])
  const html = await readFile(new URL(`../${phase65FreedCrosstarFive4wdGuide.slug}.html`, import.meta.url), 'utf8')
  assert.ok(html.includes('349,800円') && html.includes('車検証'))
  assert.ok(html.includes(gas.id) && html.includes(hybrid.id))
  assert.ok(!html.includes('<img '))
  const inbound = await readFile(new URL('../freed-gt-2024-air-ex-crosstar-4wd-width-seats.html', import.meta.url), 'utf8')
  assert.ok(inbound.includes(`${phase65FreedCrosstarFive4wdGuide.slug}.html`))
})
