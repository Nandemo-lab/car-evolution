import test from 'node:test'
import assert from 'node:assert/strict'
import { bindStandaloneValuationEvents } from '../src/referral-events.js'

const approvedAnchor = 'https://px.a8.net/svt/ejp?a8mat=4BGVY4+36WOJ6+32YG+HYFLU'
const approvedPixel = 'https://www19.a8.net/0.gif?a8mat=4BGVY4+36WOJ6+32YG+HYFLU'

for (const [path, destination, vehicle] of [
  ['/voxy-80-zenki-kouki.html', '/voxy-80-used-check.html#replacement-cost-heading', 'VOXY'],
  ['/tanto-la600s-vs-la650s.html', '/trade-in-vs-separate-sale.html', 'TANTO'],
]) {
  test(`${path}: prerendered valuation and editorial precheck clicks emit separate first-party events`, () => {
    const handlers = {}
    const anchor = { href: approvedAnchor, closest: () => anchor }
    const wrapper = {
      dataset: { referral: 'valuation', offer: 'vehicle-valuation', partner: 'a8_s00000014380003',
        placement: 'replacement-decision', slot: 'comparison-before-more' },
      contains: item => item === anchor,
      querySelector: () => ({ src: approvedPixel }),
      addEventListener: (type, callback) => { handlers.ad = callback },
    }
    const precheck = {
      dataset: { commerceStep: 'valuation-precheck', placement: 'replacement-decision', slot: 'comparison-before-more' },
      getAttribute: name => name === 'href' ? destination : null,
      addEventListener: (type, callback) => { handlers.precheck = callback },
    }
    const root = { querySelectorAll: selector => selector.includes('data-referral') ? [wrapper] : [precheck] }
    const received = []
    bindStandaloneValuationEvents(root, path, (name, parameters) => received.push({ name, parameters }), { vehicle })
    handlers.ad({ target: { closest: () => null } })
    handlers.ad({ target: anchor })
    handlers.precheck()
    assert.deepEqual(received.map(({ name }) => name), ['click_vehicle_valuation', 'open_valuation_precheck'])
    assert.deepEqual(received.map(({ parameters }) => parameters.page_path), [path, path])
    assert.deepEqual(received.map(({ parameters }) => parameters.placement_slot),
      ['comparison-before-more', 'comparison-before-more'])
    assert.equal(received[0].parameters.vehicle, vehicle)
    assert.equal(received[1].parameters.destination, destination)
    assert.doesNotMatch(JSON.stringify(received), /a8mat|vin|chassis/)
  })
}
