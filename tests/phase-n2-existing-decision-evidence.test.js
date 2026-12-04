import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { phaseN2ExistingDecisionEvidence } from '../src/data/phase-n2-existing-decision-evidence.js'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'
import { phase19ParkingSeatGuides } from '../src/data/phase19-parking-seat-guides.js'
import { phase21GradeDecisionFollowups } from '../src/data/phase21-grade-decision-followups.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'

test('twenty existing decisions keep page-specific evidence and official grade sources', async () => {
  const gradeGuides = new Map(gradeDecisionGuides.map(item => [item.slug, item]))
  const parkingGuides = new Map(phase19ParkingSeatGuides.map(item => [item.slug, item]))
  const entries = Object.entries(phaseN2ExistingDecisionEvidence)
  assert.equal(entries.length, 20)
  assert.equal(new Set(entries.map(([, item]) => item.record)).size, 20)
  assert.equal(new Set(entries.map(([, item]) => item.inspection)).size, 20)
  for (const [slug, item] of entries) {
    assert.ok(item.record.length >= 55 && item.inspection.length >= 45)
    assert.ok(item.href.startsWith('/') && item.label.length >= 8)
    const grade = gradeGuides.get(slug)
    const parking = parkingGuides.get(slug)
    assert.notEqual(Boolean(grade), Boolean(parking), `${slug}: one existing guide type`)
    const gradePair = grade ? phase21GradeDecisionFollowups[slug] : null
    const car = gradePair?.car ?? parking.car
    const generation = gradePair?.generation ?? parking.generation
    const ids = gradePair ? gradePair.ids : [parking.left, parking.right]
    const specs = ids.map(id => availableComparisonSpecs(car, generation).find(spec => spec.id === id))
    const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
    assert.ok(html.includes(`data-phase-n2-purchase-evidence="${slug}"`))
    assert.ok(html.includes(item.record) && html.includes(item.inspection) && html.includes(item.href))
    for (const spec of specs) {
      assert.ok(spec?.source?.startsWith('https://') && spec.code && spec.grade)
      assert.ok(html.includes(spec.source.replaceAll('&', '&amp;')), `${slug}: exact official source`)
    }
  }
})
