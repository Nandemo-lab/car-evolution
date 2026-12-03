import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase77HondaNbox2017CustomGlSpecs } from '../src/phase77-honda-nbox-2017-custom-gl-specs.js'
import { phase77Nbox2017CustomSeatGuide } from '../src/data/phase77-nbox-2017-custom-seat-guide.js'

test('2017 Custom G L bench and G EX front super-slide compare with SENSING mass', async () => {
  const rows = phase77HondaNbox2017CustomGlSpecs['n-box:1']
  const all = availableComparisonSpecs('n-box', 1)
  assert.deepEqual(rows.map(x => [x.weight, x.fuelEconomy.kmPerL, x.height]),
    [[900, 27.0, 1790], [970, 25.4, 1815]])
  assert.equal(new Set(rows.map(x => x.sourceTableColumn)).size, 2)
  for (const row of rows) assert.equal(all.filter(x => x.id === row.id).length, 1)
  const ex = all.filter(x => /honda-201708-nbox-second-[78]$/.test(x.id))
  assert.deepEqual(ex.map(x => x.weight), [930, 1000])
  const html = await readFile(new URL(`../${phase77Nbox2017CustomSeatGuide.slug}.html`, import.meta.url), 'utf8')
  assert.ok(html.includes('570mm') && html.includes('54,000円') && html.includes('非装着'))
  assert.ok(html.includes('honda-201708-custom-gl-sensing-ff-phase77'))
  assert.ok(!html.includes('<img '))
  const prior = await readFile(new URL('../nbox-jf1-2013-g-vs-custom-g-safety-options.html', import.meta.url), 'utf8')
  assert.ok(prior.includes(`${phase77Nbox2017CustomSeatGuide.slug}.html`))
})
