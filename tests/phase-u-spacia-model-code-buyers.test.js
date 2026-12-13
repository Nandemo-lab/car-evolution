import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { phaseUSpaciaModelCodeBuyers } from '../src/data/phase-u-spacia-model-code-buyers.js'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'

test('2023 Custom XS model codes distinguish powertrain rather than generation or drive', async () => {
  const [guide] = phaseUSpaciaModelCodeBuyers
  assert.equal(phaseUSpaciaModelCodeBuyers.length, 1)
  assert.match(guide.answer, /MK94S.*23\.9km\/L.*MK54S.*21\.9km\/L/)
  assert.match(guide.facts[2][1], /同じ3代目.*2WDと4WD/)
  assert.match(guide.inspection, /過給機.*保証範囲/)
  assert.match(guide.decision, /実際の年間燃料費.*断定せず/)
  assert.ok(guide.sources.every(([, source]) => source.startsWith('https://www.suzuki.co.jp/')))
  assert.equal(gradeDecisionGuides.filter(row => row.slug === guide.slug).length, 1)
  const page = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  const hub = await readFile(new URL('../dist/cars/spacia.html', import.meta.url), 'utf8')
  assert.ok(page.includes(guide.answer) && page.includes(guide.decisionTable.title))
  assert.ok(hub.includes(`href="/${guide.slug}.html"`))
  execFileSync(process.execPath, [new URL('../scripts/render-grade-decision-guides.mjs', import.meta.url).pathname,
    '--check', `--slug=${guide.slug}`])
})
