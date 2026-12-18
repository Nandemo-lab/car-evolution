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

test('new-versus-used calculator needs a complete two-candidate form, worked answer and primary references', () => {
  const page = readFileSync(new URL('../new-vs-used-ownership-cost.html', import.meta.url), 'utf8')
  const section = page.match(/<main[\s\S]*?<\/main>/)?.[0] || ''
  const complete = { url: '/new-vs-used-ownership-cost.html', html: page, main: section, chars: 2200 }
  assert.equal(qualifiesImageFreeCalculator(complete), true)
  assert.equal(qualifiesImageFreeCalculator({ ...complete, url: '/another-page.html' }), false)
  assert.equal(qualifiesImageFreeCalculator({ ...complete, main: section.replace('name="usedResaleYen"', 'name="missing"') }), false)
  assert.equal(qualifiesImageFreeCalculator({ ...complete, main: section.replace('name="noDuplicates"', 'name="missing"') }), false)
  assert.equal(qualifiesImageFreeCalculator({ ...complete, main: section.replaceAll('205万円', '0万円') }), false)
  assert.equal(qualifiesImageFreeCalculator({ ...complete, main: section.replace('https://www.jpuc.or.jp/useful/article/car-appraisal-guide-1/', '#') }), false)
})
