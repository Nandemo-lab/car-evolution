import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase66HondaStepwgn2022EightSeatSpecs } from '../src/phase66-honda-stepwgn-2022-eight-seat-specs.js'
import { phase66StepwgnSpada4wdEightGuide } from '../src/data/phase66-stepwgn-spada-4wd-eight-guide.js'

test('2022 STEP WGN bench-seat option has six distinct sourced eight-seat rows', async () => {
  const rows = phase66HondaStepwgn2022EightSeatSpecs['stepwgn:5']
  const all = availableComparisonSpecs('stepwgn', 5)
  assert.equal(rows.length, 6)
  assert.equal(new Set(rows.map(row => row.sourceTableColumn)).size, 6)
  for (const row of rows) {
    assert.equal(row.seats, 8)
    assert.equal(row.height, row.drive === '4WD' ? 1855 : 1840)
    assert.equal(row.width, 1750)
    assert.equal(all.filter(item => item.id === row.id).length, 1)
    assert.match(row.releaseSource, /2022\/4220526-stepwgn\.html$/)
    assert.ok(all.some(item => item.seats === 7 && item.code === row.code && item.drive === row.drive && item.grade.includes(row.grade.includes('SPADA') ? 'SPADA' : 'AIR')))
  }
  assert.equal(rows.filter(row => row.drive === '4WD' && row.grade.includes('e:HEV')).length, 0)
  const html = await readFile(new URL(`../${phase66StepwgnSpada4wdEightGuide.slug}.html`, import.meta.url), 'utf8')
  assert.ok(html.includes('22,000円') && html.includes('1855mm') && html.includes('車検証'))
  assert.ok(html.includes('honda-202205-stepwgn-eight-gas-spada-4wd'))
  assert.ok(!html.includes('<img '))
  const preceding = await readFile(new URL('../stepwgn-2022-air-seven-vs-eight-seats.html', import.meta.url), 'utf8')
  assert.ok(preceding.includes(`${phase66StepwgnSpada4wdEightGuide.slug}.html`))
})
