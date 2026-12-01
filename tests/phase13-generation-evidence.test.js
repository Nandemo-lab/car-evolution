import test from 'node:test'
import assert from 'node:assert/strict'
import { phase13GenerationDecisions } from '../src/data/phase13-generation-decisions.js'
import { withPhase13GenerationDecision } from '../src/phase13-generation-enrichment.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'

test('generation decisions cite two exact catalog years and do not compare mixed fuel cycles', () => {
  assert.equal(Object.keys(phase13GenerationDecisions).length, 15)
  for (const [key, decision] of Object.entries(phase13GenerationDecisions)) {
    const pair = [decision.left, decision.right].map(([car, generation, id]) =>
      availableComparisonSpecs(car, generation).find(spec => spec.id === id))
    for (const spec of pair) assert.ok(spec?.source?.startsWith('https://') && spec?.grade && spec?.code, key)
    assert.notDeepEqual(decision.left, decision.right, key)
    const [vehicle, intent] = key.split(':')
    const enriched = withPhase13GenerationDecision({ vehicle, intent, used: [], links: [], sources: [] })
    assert.ok(enriched.used[0].text.includes(pair[0].grade) && enriched.used[0].text.includes(pair[1].grade), key)
    assert.equal(enriched.sources.length, 2, key)
    assert.ok(enriched.links[0].href.includes(`leftGrade=${pair[0].id}`) && enriched.links[0].href.includes(`rightGrade=${pair[1].id}`), key)
    if (pair[0].fuelEconomy?.cycle && pair[1].fuelEconomy?.cycle && pair[0].fuelEconomy.cycle !== pair[1].fuelEconomy.cycle) {
      assert.ok(/JC08|WLTC|測定方式|測定法/.test(decision.decision), key)
    }
  }
})
