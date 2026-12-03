import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase80ToyotaAlphard2002MxSideLiftFourSpec } from '../src/phase80-toyota-alphard-2002-mx-side-lift-four-spec.js'
import { phase79AlphardSideLiftFfEngineGuide } from '../src/data/phase79-alphard-side-lift-ff-engine-guide.js'

test('2002 MX L side-lift 4WD is an independently registered physical specification', () => {
  const all = availableComparisonSpecs('alphard', 0)
  const [mx] = phase80ToyotaAlphard2002MxSideLiftFourSpec['alphard:0']
  assert.deepEqual([mx.code, mx.length, mx.width, mx.height, mx.turningRadius, mx.seats, mx.weight, mx.fuelEconomy],
    ['TA-MNH15W', 4800, 1805, 1935, 5.8, 7, 1990, { cycle: '10・15', kmPerL: 8.6 }])
  assert.equal(all.filter(other => other.source === mx.source).length, 1)
  assert.equal(all.filter(other => other.code === mx.code && other.length === mx.length && other.width === mx.width && other.height === mx.height && other.weight === mx.weight && other.seats === mx.seats).length, 1)
})

test('existing side-lift guide distinguishes AX/MX and FF/4WD without a duplicate page', async () => {
  const guide = phase79AlphardSideLiftFfEngineGuide
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  assert.ok(html.includes('1011198/') && html.includes('1990kg') && html.includes('5.8m'))
  assert.ok(guide.fieldCheck.includes('5.6/5.8m') && guide.decision.includes('FFより公表車重が100kg増え'))
})
