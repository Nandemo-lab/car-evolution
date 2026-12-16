import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { phaseVSpacia2015Buyers } from '../src/data/phase-v-spacia-2015-buyers.js'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'

test('2015 Spacia decisions separate May naturally aspirated X, August turbo T, and winter drive', async () => {
  const [grade, winter] = phaseVSpacia2015Buyers
  assert.equal(phaseVSpacia2015Buyers.length, 2)
  assert.match(grade.answer, /X・2WD.*32\.0km\/L.*T・2WD.*26\.8km\/L/)
  assert.match(grade.facts[0][1], /30\.6km\/L/)
  assert.match(grade.inspection, /カメラ支援.*保証/)
  assert.match(winter.answer, /2WDが26\.8km\/L、4WDが25\.6km\/L/)
  assert.match(winter.fieldCheck, /発売資料にない全高差を推測しません/)
  assert.notEqual(grade.decisionTable.title, winter.decisionTable.title)
  const model = await readFile(new URL('../cars/spacia.html', import.meta.url), 'utf8')
  for (const item of phaseVSpacia2015Buyers) {
    assert.equal(gradeDecisionGuides.filter(row => row.slug === item.slug).length, 1)
    assert.ok(item.sources.every(([, url]) => url.startsWith('https://www.suzuki.co.jp/')))
    const html = await readFile(new URL(`../${item.slug}.html`, import.meta.url), 'utf8')
    assert.ok(html.includes(item.answer) && html.includes(item.decisionTable.title))
    assert.ok(model.includes(`href="/${item.slug}.html"`))
    execFileSync(process.execPath, [new URL('../scripts/render-grade-decision-guides.mjs', import.meta.url).pathname, '--check', `--slug=${item.slug}`])
  }
})
