import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { phase97HondaNbox2023CustomL4wdSpecs } from '../src/phase97-honda-nbox-2023-custom-l-4wd-specs.js'
import { phase97NboxCustomL4wdWinterGuide } from '../src/data/phase97-nbox-custom-l-4wd-winter-guide.js'

test('Custom L 4WD winter guide separates later parking brake from earlier rear sonar', async () => {
  const [row] = phase97HondaNbox2023CustomL4wdSpecs['n-box:1']
  assert.deepEqual([row.code, row.weight, row.fuelEconomy.cycle, row.fuelEconomy.kmPerL],
    ['6BA-JF4', 980, 'WLTC', 19.8])
  assert.ok(phase97NboxCustomL4wdWinterGuide.actionHref.includes(row.id))
  const html = await readFile(new URL(`../${phase97NboxCustomL4wdWinterGuide.slug}.html`, import.meta.url), 'utf8')
  assert.match(html, /19,800円/)
  assert.match(html, /後方ソナー/)
  const prior = await readFile(new URL('../nbox-jf3-2020-l-normal-vs-custom-side-airbag.html', import.meta.url), 'utf8')
  assert.ok(prior.includes(`${phase97NboxCustomL4wdWinterGuide.slug}.html`))
})
