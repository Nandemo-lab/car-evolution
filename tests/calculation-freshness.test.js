import test from 'node:test'
import assert from 'node:assert/strict'
import { bindResultFreshness, syncCalculatedInput } from '../src/calculation-freshness.js'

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

test('changing a linked field invalidates only a calculated result, including an empty or invalid value', () => {
  const field = { value: '170' }
  const output = { textContent: '年間燃料費15万円', querySelector: selector => selector === 'p' ? {} : null }
  assert.equal(syncCalculatedInput(field, '170.5', output, 'p', '再計算してください。'), true)
  assert.deepEqual([field.value, output.textContent], ['170.5', '再計算してください。'])
  output.textContent = '年間燃料費15万円'
  assert.equal(syncCalculatedInput(field, '170.5', output, 'p', '再計算してください。'), false)
  assert.equal(output.textContent, '年間燃料費15万円', 'the same value does not invalidate')
  assert.equal(syncCalculatedInput(field, '', output, 'p', '再計算してください。'), true)
  assert.equal(output.textContent, '再計算してください。', 'clearing a source field invalidates the previous result')
  const pending = { textContent: '候補を選択してください', querySelector: () => null }
  assert.equal(syncCalculatedInput(field, '-5', pending, 'table', '再計算してください。'), true)
  assert.equal(pending.textContent, '候補を選択してください', 'existing eligibility guidance is preserved')
})
