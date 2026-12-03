import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { phase96HondaNbox2023ExTurboSpecs } from '../src/phase96-honda-nbox-2023-ex-turbo-specs.js'
import { phase96NboxExTurboBrakeHoldGuide } from '../src/data/phase96-nbox-ex-turbo-brake-hold-guide.js'

test('EX Turbo after brake hold update uses standard mass and same-cycle year comparison', async () => {
  const rows = phase96HondaNbox2023ExTurboSpecs['n-box:1']
  assert.deepEqual(rows.map(row => [row.drive, row.weight, row.fuelEconomy.kmPerL]),
    [['FF', 950, 20.2], ['4WD', 1010, 19.0]])
  assert.ok(rows.every(row => row.seats === 4 && row.powertrain.includes('ターボ')))
  assert.ok(phase96NboxExTurboBrakeHoldGuide.actionHref.includes(rows[0].id))
  const html = await readFile(new URL(`../${phase96NboxExTurboBrakeHoldGuide.slug}.html`, import.meta.url), 'utf8')
  assert.match(html, /19,800円/)
  assert.match(html, /渋滞追従/)
  const prior = await readFile(new URL('../nbox-jf3-2020-l-turbo-vs-ex-turbo-front-seat.html', import.meta.url), 'utf8')
  assert.ok(prior.includes(`${phase96NboxExTurboBrakeHoldGuide.slug}.html`))
})
