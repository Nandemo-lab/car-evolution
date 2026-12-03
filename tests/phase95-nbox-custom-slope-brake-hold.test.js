import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { phase95HondaNbox2023CustomSlopeSpecs } from '../src/phase95-honda-nbox-2023-custom-slope-specs.js'
import { phase95NboxCustomSlopeBrakeHoldGuide } from '../src/data/phase95-nbox-custom-slope-brake-hold-guide.js'

test('Custom L slope ending-model standard mass and brake hold decision remain distinct from ramp use', async () => {
  const rows = phase95HondaNbox2023CustomSlopeSpecs['n-box:1']
  assert.deepEqual(rows.map(row => [row.drive, row.weight, row.fuelEconomy.kmPerL]),
    [['FF', 970, 21.2], ['4WD', 1030, 19.8]])
  assert.ok(rows.every(row => row.seats === 4 && row.source.includes('/nbox/2023/')))
  assert.ok(phase95NboxCustomSlopeBrakeHoldGuide.actionHref.includes(rows[0].id))
  const html = await readFile(new URL(`../${phase95NboxCustomSlopeBrakeHoldGuide.slug}.html`, import.meta.url), 'utf8')
  assert.match(html, /ブレーキホールド/)
  assert.match(html, /18,000円/)
  const prior = await readFile(new URL('../nbox-jf3-2020-slope-l-normal-vs-custom-airbag-budget.html', import.meta.url), 'utf8')
  assert.ok(prior.includes(`${phase95NboxCustomSlopeBrakeHoldGuide.slug}.html`))
})
