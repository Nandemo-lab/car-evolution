import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile, access } from 'node:fs/promises'
import { seatDriveDecisions } from '../src/data/seat-drive-decisions.js'
import { practicalGuides } from '../src/data/practical-guides.js'
import { practicalVerification } from '../src/data/practical-verification.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'

test('distinct seat and drive decisions retain two exact official rows', async () => {
  assert.ok(seatDriveDecisions.length >= 12)
  assert.equal(new Set(seatDriveDecisions.map(item => item.slug)).size, seatDriveDecisions.length)
  for (const guide of seatDriveDecisions) {
    const specs = availableComparisonSpecs(guide.car, guide.generation)
    const [left, right] = [guide.left, guide.right].map(id => specs.find(spec => spec.id === id))
    assert.ok(left?.source && right?.source && left.id !== right.id, guide.slug)
    assert.equal(left.fuelEconomy?.cycle, right.fuelEconomy?.cycle, guide.slug)
    const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
    for (const spec of [left, right]) {
      assert.ok(html.includes(spec.source) && html.includes(spec.grade) && html.includes(spec.code), guide.slug)
      assert.ok(html.includes(`${spec.weight} kg`) && html.includes(`${spec.seats}人`), guide.slug)
    }
    assert.ok(html.includes(`leftGrade=${left.id}`) && html.includes(`rightGrade=${right.id}`), guide.slug)
    assert.ok((html.includes('証明しません') || html.includes('外観照合で不一致')) && html.includes('保証しません'), guide.slug)
    if (guide.image) await access(new URL(`../public${guide.image}`, import.meta.url))
    else assert.ok(html.includes('掲載を停止しました') && html.includes(left.source), guide.slug)
  }
})

test('every existing practical guide has a scenario-specific additional check', async () => {
  assert.ok(practicalGuides.length >= 27)
  assert.deepEqual(new Set(Object.keys(practicalVerification)), new Set(practicalGuides.map(item => item.slug)))
  for (const guide of practicalGuides) {
    const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
    assert.ok(html.includes(practicalVerification[guide.slug]), guide.slug)
  }
  const worked = await readFile(new URL('../hybrid-wltc-reading-guide.html', import.meta.url), 'utf8')
  assert.ok(worked.includes('約161,392円') && worked.includes('leftGrade=2019-10120928'))
})
