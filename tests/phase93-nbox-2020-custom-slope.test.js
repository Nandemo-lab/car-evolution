import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { phase93HondaNbox2020CustomSlopeSpecs } from '../src/phase93-honda-nbox-2020-custom-slope-specs.js'
import { phase93Nbox2020CustomSlopeGuide } from '../src/data/phase93-nbox-2020-custom-slope-guide.js'

test('2020 Custom L slope keeps standard vehicle mass, drive, and wheelchair scope', async () => {
  const rows = phase93HondaNbox2020CustomSlopeSpecs['n-box:1']
  assert.deepEqual(rows.map(row => [row.drive, row.code, row.weight, row.fuelEconomy.kmPerL]), [
    ['FF', '6BA-JF3', 960, 21.2], ['4WD', '6BA-JF4', 1020, 19.8],
  ])
  assert.ok(rows.every(row => row.seats === 4 && row.source.includes('honda.co.jp/auto-archive/nbox/2021/')))
  assert.ok(phase93Nbox2020CustomSlopeGuide.actionHref.includes(rows[0].id))
  const html = await readFile(new URL(`../${phase93Nbox2020CustomSlopeGuide.slug}.html`, import.meta.url), 'utf8')
  assert.match(html, /241,000円/)
  assert.match(html, /ウインチ/)
  const prior = await readFile(new URL('../nbox-jf3-2020-g-slope-vs-l-slope-wheelchair-budget.html', import.meta.url), 'utf8')
  assert.ok(prior.includes(`${phase93Nbox2020CustomSlopeGuide.slug}.html`))
})
