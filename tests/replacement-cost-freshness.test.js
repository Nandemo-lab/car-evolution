import test from 'node:test'
import assert from 'node:assert/strict'
import { bindReplacementCost } from '../src/bind-replacement-cost.js'

test('editing either quote after comparing removes the old winning option until recalculation', () => {
  const form = new EventTarget()
  const result = { textContent: '' }
  const values = { purchaseWithTrade: '250', purchaseWithoutTrade: '245', tradeIn: '80', separateSale: '95' }
  const originalDocument = globalThis.document
  const originalFormData = globalThis.FormData
  globalThis.document = { getElementById: id => id === 'replacement-cost-form' ? form : id === 'replacement-cost-result' ? result : null }
  globalThis.FormData = class { constructor() {} entries() { return Object.entries(values) } }
  try {
    bindReplacementCost('trade-in-vs-separate-sale')
    const submit = () => form.dispatchEvent(new Event('submit', { cancelable: true }))
    submit()
    assert.match(result.textContent, /別売却の負担が小さく/)
    assert.match(result.textContent, /購入額を現金一括で払う場合は、売却代金の入金前に245万円を支払います/)
    assert.match(result.textContent, /最終負担への追加費用ではありません/)
    values.separateSale = '50'
    form.dispatchEvent(new Event('input'))
    assert.equal(result.textContent, '見積額が変わりました。再計算してください。')
    submit()
    assert.match(result.textContent, /下取りの負担が小さく/)
    values.purchaseWithTrade = ''
    form.dispatchEvent(new Event('change'))
    assert.equal(result.textContent, '見積額が変わりました。再計算してください。')
    submit()
    assert.match(result.textContent, /4つの金額/)
  } finally {
    if (originalDocument === undefined) delete globalThis.document
    else globalThis.document = originalDocument
    globalThis.FormData = originalFormData
  }
})
