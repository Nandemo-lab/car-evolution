import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { qualifiesImageFreeCalculator } from '../scripts/quality-calculator-no-image.mjs'

const html = readFileSync(new URL('../car-insurance-deductible-compare.html', import.meta.url), 'utf8')
const main = html.match(/<main[\s\S]*?<\/main>/)?.[0] || ''
const valid = { url: '/car-insurance-deductible-compare.html', html, main, chars: 1178 }

test('only the complete first-party comparison may be image-free', () => {
  assert.equal(qualifiesImageFreeCalculator(valid), true)
  assert.equal(qualifiesImageFreeCalculator({ ...valid, url: '/unrelated-thin-page.html' }), false)
  assert.equal(qualifiesImageFreeCalculator({ ...valid, chars: 700 }), false)
})

test('removing the result, a required quote input or a primary source rejects the exception', () => {
  assert.equal(qualifiesImageFreeCalculator({ ...valid, main: main.replace('id="insurance-deductible-result"', '') }), false)
  assert.equal(qualifiesImageFreeCalculator({ ...valid, main: main.replace('name="premiumBYen"', 'name="missing"') }), false)
  assert.equal(qualifiesImageFreeCalculator({ ...valid, main: main.replace('https://soudanguide.sonpo.or.jp/car/q049.html', '#') }), false)
})
