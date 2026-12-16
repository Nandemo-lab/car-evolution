import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'

test('2020 C27 final official columns preserve drive and ProPILOT standard boundary', async () => {
  const rows = availableComparisonSpecs('serena', 4)
  const added = rows.filter(row => row.id.startsWith('nissan-202008-serena-c27-') && (row.id.endsWith('epower-g-ff') || row.id.endsWith('g-4wd')))
  assert.deepEqual(added.map(row => [row.code, row.length, row.width, row.height, row.weight, row.seats, row.turningRadius, row.fuelEconomy.cycle, row.fuelEconomy.kmPerL]), [
    ['6AA-HC27', 4685, 1695, 1865, 1760, 7, 5.5, 'WLTC', 18.0],
    ['5AA-GNC27', 4685, 1695, 1875, 1770, 8, 5.5, 'WLTC', 11.8],
  ])
  const originalColumns = rows.filter(row => row.grade.startsWith('2020年8月') && !row.id.startsWith('nissan-phase-p-202008-'))
  assert.equal(originalColumns.length, 17)
  assert.equal(new Set(originalColumns.map(row => `${row.grade}/${row.code}/${row.drive}/${row.seats}`)).size, 17)
  assert.match(added[0].sourceCondition, /16インチアルミ.*WLTC17.2km\/L/)
  assert.match(added[1].sourceCondition, /Gを含まず/)
  const html = await readFile(new URL('../serena-c27-c28-propilot-used-check.html', import.meta.url), 'utf8')
  assert.match(html, /data-phase88-2020-g-boundary/)
  assert.match(html, /差18,700円は当時の新車本体価格/)
  assert.match(html, /leftGrade=nissan-202008-serena-c27-g-4wd/)
  assert.match(html, /rightGrade=nissan-202008-serena-c27-12/)
})
