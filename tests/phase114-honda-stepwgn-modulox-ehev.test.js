import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import stepwgn from '../src/cars/stepwgn.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase19Round3SpecsE } from '../src/phase19-round3-specs-e.js'
import { phase114HondaStepwgnModuloEhevSpec } from '../src/phase114-honda-stepwgn-modulox-ehev-spec.js'
import { phase20SecondBuyerGuides } from '../src/data/phase20-second-buyer-guides.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

test('2020 Honda Access e:HEV Modulo X is one distinct 7-seat design-reference column', async () => {
  const row = phase114HondaStepwgnModuloEhevSpec['stepwgn:4'][0]
  const selection = availableComparisonSpecs('stepwgn', 4)
  const existing = phase19Round3SpecsE['stepwgn:4']
  assert.equal(selection.filter(spec => spec.id === row.id).length, 1)
  assert.equal(new Set(selection.map(spec => spec.id)).size, selection.length)
  assert.ok(!existing.some(spec => spec.code === row.code && spec.grade.includes('e:HEV')))
  assert.deepEqual([row.code, row.length, row.width, row.height, row.wheelbase, row.turningRadius, row.seats, row.weight, row.drive],
    ['6AA-RP5', 4760, 1695, 1840, 2890, 5.4, 7, 1830, 'FF'])
  assert.equal(row.fuelEconomy, undefined)
  assert.match(row.sourceColumn, /e:HEV Modulo X Honda SENSING \/ FF \/ 6AA-RP5 \/ 7 \/ maker design value/)
  assert.match(row.sourceCondition, /持ち込み検査時は実測値を適用.*公式表に燃費値なし/)
  assert.deepEqual(validateExactSpec(row, stepwgn.generations[4], `stepwgn:4:${row.id}`), [])
  assert.deepEqual(existing.map(spec => [spec.seats, spec.weight, spec.height, spec.turningRadius]),
    [[7, 1710, 1825, 5.8], [8, 1730, 1825, 5.8]])
  const guide = phase20SecondBuyerGuides.find(item => item.slug === 'stepwgn-rp3-2020-modulox-seven-eight-seat-used')
  assert.match(guide.facts.find(([label]) => label === 'e:HEVとの違い')?.[1] ?? '', /FF・7人・全高1840mm・1830kg、最小回転半径5.4m/)
  assert.match(guide.facts.find(([label]) => label === '車体とタイヤ')?.[1] ?? '', /205\/60R16・5.4m/)
  assert.match(guide.facts.find(([label]) => label === '段差と最低地上高')?.[1] ?? '', /ガソリンRP3が140mm、e:HEV RP5が155mm.*約15mm低いという注記はガソリンModulo X.*e:HEVへ同じ低下幅を転用しない/)
  assert.match(guide.facts.find(([label]) => label === '燃費の空欄')?.[1] ?? '', /ガソリンRP3・e:HEV RP5とも燃費値を掲載していない/)
  assert.match(guide.fieldCheck, /車止め・坂の底・歩道段差とフロント下部の間隔は購入個体で測り/)
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  assert.ok(html.includes('205/60R16・5.4m'))
  assert.ok(html.includes('e:HEV RP5が155mm'))
})
