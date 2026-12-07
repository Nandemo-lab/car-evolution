import test from 'node:test'
import assert from 'node:assert/strict'
import { phaseWSubaruXvForesterGradeSpecs } from '../src/phase-w-subaru-xv-forester-grade-specs.js'

test('GT 1.6 and SK turbo special grades retain measured configurations', () => {
  const xv = phaseWSubaruXvForesterGradeSpecs['crosstrek:1'][0]
  const [sti, xt] = phaseWSubaruXvForesterGradeSpecs['forester:4']
  assert.equal(xv.code, 'DBA-GT3')
  assert.equal(xv.weight, 1410)
  assert.equal(sti.height, 1715)
  assert.equal(xt.height, 1730)
  assert.ok(sti.releaseSource && xt.releaseSource)
  assert.notEqual(sti.source, xt.source)
})
