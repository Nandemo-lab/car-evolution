import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const source = readFileSync(new URL('../src/car-page.js', import.meta.url), 'utf8')
const start = source.indexOf('export function initCarPage(')
const end = source.indexOf('// These three model pages', start)
assert.ok(start >= 0 && end > start)
const init = source.slice(start, end).replace('export function', 'function')
const removeCall = "document.querySelector('.static-crawl-fallback')?.remove()"

function execute(count, failure, present = true) {
  const calls = []
  const generic = { classList: { toggle() {} }, remove() {}, addEventListener() {}, setAttribute() {}, insertAdjacentElement() {}, prepend() {} }
  const nodes = new Map(['car-page','heritage','timeline','compare'].map(key => [key, generic]))
  const ctx = {
    document: {
      documentElement: { dataset: {} },
      getElementById(key) { return nodes.get(key) },
      createElement() { return { ...generic } },
      querySelector(selector) {
        assert.equal(selector, '.static-crawl-fallback')
        calls.push('fallback-lookup')
        return present ? { remove() { calls.push('fallback-remove') } } : null
      },
    },
    getSlugFromPath() { return 'fixture' },
    getDetailRefs() { return { detail: generic, text: generic, facelistToggle: generic, image: {} } },
    withImageFallback() {},
    createDetailEngine() { return { render() { if (failure === 'detail') throw Error('fixture failure') } } },
    config: { generations: Array.from({length:count}, () => ({})), defaultIndex: 0, vehicleName: 'fixture' },
  }
  for (const name of ['renderHero','renderShare','renderTimeline','renderQuickGuide','initCompare','renderComparisonFollowups','renderGenerationGuide','renderEvolutionNotes','renderNextDiscovery','renderGuideLinks','renderVehicleDecision','renderReferences','renderTrustNav']) {
    ctx[name] = () => { calls.push(name); if (failure === name) throw Error('fixture failure') }
  }
  if (failure) assert.throws(() => runInNewContext(init + '\ninitCarPage(config)', ctx), /fixture failure/)
  else runInNewContext(init + '\ninitCarPage(config)', ctx)
  return calls
}

test('static fallback is not removed by module evaluation', () => {
  assert.equal(source.split(removeCall).length, 2)
  assert.ok(!source.slice(0, start).includes(removeCall))
  assert.ok(init.includes(removeCall))
})
for (const count of [1, 2]) {
  test('successful '+count+'-generation initialization removes fallback after trust navigation', () => {
    assert.deepEqual(execute(count).slice(-3), ['renderTrustNav','fallback-lookup','fallback-remove'])
  })
}
for (const failure of ['renderHero','detail','renderReferences','renderTrustNav']) {
  test('initialization error at '+failure+' preserves fallback', () => {
    assert.ok(!execute(2, failure).includes('fallback-lookup'))
  })
}
test('development HTML without injected fallback still initializes', () => {
  assert.deepEqual(execute(2, null, false).slice(-2), ['renderTrustNav','fallback-lookup'])
})
