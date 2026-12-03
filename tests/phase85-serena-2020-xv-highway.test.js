import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase85NissanSerenaC272020GradeSpecs } from '../src/phase85-nissan-serena-c27-2020-grade-specs.js'

test('2020 Serena XV and Highway trim rows preserve seven/eight seats and option tire boundary', async () => {
  const rows = availableComparisonSpecs('serena', 4)
  const phase85Ids = new Set(phase85NissanSerenaC272020GradeSpecs['serena:4'].map(row => row.id))
  const added = rows.filter(row => phase85Ids.has(row.id))
  assert.equal(added.length, 9)
  assert.deepEqual(added.map(row => [row.code, row.length, row.width, row.height, row.weight, row.seats, row.turningRadius, row.fuelEconomy.kmPerL]), [
    ['6AA-HC27', 4685, 1695, 1865, 1760, 7, 5.5, 18],
    ['6AA-HFC27', 4770, 1740, 1865, 1740, 7, 5.5, 18],
    ['6AA-HFC27', 4770, 1740, 1865, 1780, 7, 5.5, 18],
    ['5AA-GC27', 4685, 1695, 1865, 1680, 8, 5.5, 13.2],
    ['5AA-GC27', 4685, 1695, 1865, 1690, 8, 5.5, 13.2],
    ['5AA-GFC27', 4770, 1740, 1865, 1670, 8, 5.5, 13.2],
    ['5AA-GFC27', 4770, 1740, 1865, 1710, 8, 5.7, 13.2],
    ['5AA-GNC27', 4685, 1695, 1875, 1770, 8, 5.5, 11.8],
    ['5AA-GFNC27', 4770, 1740, 1875, 1760, 8, 5.5, 11.8],
  ])
  assert.ok(added.every(row => row.fuelEconomy.cycle === 'WLTC'))
  assert.match(added[0].sourceCondition, /16インチアルミ.*17.2km\/L/)
  assert.doesNotMatch(added[1].sourceCondition, /16インチアルミ/)
  assert.match(added[2].sourceCondition, /16インチアルミ.*17.2km\/L/)
  const guide = await readFile(new URL('../serena-c27-2020-epower-xv-highwaystar-v-width-propilot.html', import.meta.url), 'utf8')
  assert.match(guide, /356,400円/)
  assert.ok(guide.includes(added[0].source) && !guide.includes('<img '))
  const existing = await readFile(new URL('../serena-c27-2021-urban-chrome-epower-seven-vs-gas-eight.html', import.meta.url), 'utf8')
  assert.ok(existing.includes('/serena-c27-2020-epower-xv-highwaystar-v-width-propilot.html'))
})
