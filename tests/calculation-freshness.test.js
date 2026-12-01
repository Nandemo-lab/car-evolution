import test from 'node:test'
import assert from 'node:assert/strict'
import { bindResultFreshness } from '../src/calculation-freshness.js'

test('changing a calculated input or select removes the previous result', () => {
  const form = new EventTarget()
  const result = { textContent: '幅270 mm、高さ105 mm' }
  const invalidate = bindResultFreshness(form, result, '条件が変わりました。再計算してください。')

  form.dispatchEvent(new Event('input'))
  assert.equal(result.textContent, '条件が変わりました。再計算してください。')

  result.textContent = '年間燃料費15万円'
  form.dispatchEvent(new Event('change'))
  assert.equal(result.textContent, '条件が変わりました。再計算してください。')

  result.textContent = '旧車両の寸法差'
  invalidate() // programmatic grade prefill also changes the result context
  assert.equal(result.textContent, '条件が変わりました。再計算してください。')
})
