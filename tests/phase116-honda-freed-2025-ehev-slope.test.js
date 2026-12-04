import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import freed from '../src/cars/freed.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase116HondaFreed2025EhevSlopeSpec } from '../src/phase116-honda-freed-2025-ehev-slope-spec.js'
import { phase108Freed2025SlopeGasEhevGuide } from '../src/data/phase108-freed-2025-slope-gas-ehev-guide.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

test('February 2025 FREED e:HEV slope row does not certify July gasoline or lift-up-seat values', async () => {
  const rows = phase116HondaFreed2025EhevSlopeSpec['freed:2']
  assert.equal(rows.length, 1)
  const row = rows[0]
  const selection = availableComparisonSpecs('freed', 2)
  assert.equal(selection.filter(spec => spec.id === row.id).length, 1)
  assert.equal(new Set(selection.map(spec => spec.id)).size, selection.length)
  assert.deepEqual([row.code, row.length, row.width, row.height, row.wheelbase, row.turningRadius, row.seats, row.weight, row.drive],
    ['6AA-GT6', 4310, 1720, 1755, 2740, 5.2, 6, 1530, 'FF'])
  assert.deepEqual(row.fuelEconomy, { cycle: 'WLTC', kmPerL: 25.0 })
  assert.match(row.grade, /2025年2月 FREED e:HEV CROSSTAR スロープ.*通常時5人／車いす乗車時6人/)
  assert.match(row.sourceTableColumn, /CROSSTAR スロープ \/ 2WD \/ 6AA-GT6 \/ 6.*1530kg.*WLTC25.0/)
  assert.match(row.sourceCondition, /7月改良ガソリン列やリフトアップシート車の重量・燃費を混入しない/)
  assert.deepEqual(validateExactSpec(row, freed.generations[2], `freed:2:${row.id}`), [])
  assert.equal(selection.filter(spec => /2025年7月.*スロープ/.test(spec.grade)).length, 0)
  const guide = phase108Freed2025SlopeGasEhevGuide
  assert.match(guide.facts.find(([label]) => label === 'e:HEVの2月カタログ諸元')?.[1] ?? '', /6AA-GT6.*1,530kg、WLTC25.0km\/L/)
  assert.match(guide.facts.find(([label]) => label === 'ガソリン7月の諸元保留')?.[1] ?? '', /2月版カタログのガソリン列を.*7月改良ガソリン個体の車重・WLTC値として流用しない/)
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  assert.ok(html.includes('WLTC25.0km/L'))
})
