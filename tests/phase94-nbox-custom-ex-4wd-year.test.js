import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { phase94HondaNbox2020CustomEx4wdSpecs } from '../src/phase94-honda-nbox-2020-custom-ex-4wd-specs.js'
import { phase94NboxCustomEx4wdYearGuide } from '../src/data/phase94-nbox-custom-ex-4wd-year-guide.js'

test('Custom EX 4WD separates 2019 and 2020 WLTC, parking sensors and FF duplication', async () => {
  const [row] = phase94HondaNbox2020CustomEx4wdSpecs['n-box:1']
  assert.deepEqual([row.code, row.weight, row.fuelEconomy.cycle, row.fuelEconomy.kmPerL],
    ['6BA-JF4', 1000, 'WLTC', 19.8])
  assert.ok(phase94NboxCustomEx4wdYearGuide.actionHref.includes(row.id))
  const html = await readFile(new URL(`../${phase94NboxCustomEx4wdYearGuide.slug}.html`, import.meta.url), 'utf8')
  assert.match(html, /20.4/)
  assert.match(html, /78,100円/)
  const prior = await readFile(new URL('../nbox-jf3-2019-custom-gl-vs-ex-front-seat-budget.html', import.meta.url), 'utf8')
  assert.ok(prior.includes(`${phase94NboxCustomEx4wdYearGuide.slug}.html`))
})
