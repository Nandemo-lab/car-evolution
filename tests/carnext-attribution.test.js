import test from 'node:test'
import assert from 'node:assert/strict'
import { affiliateDestinations, vehicleDecisionHtml } from '../src/affiliate.js'
import { approvedCarnextMat, approvedCarnextPartner, approvedCarnextSlots } from '../src/carnext-attribution.js'
import { referralClickDetails } from '../src/referral-events.js'

const approvedLink = 'https://px.a8.net/svt/ejp?a8mat=4BGVY4+36WOJ6+32YG+HYFLU'
const approvedPixel = 'https://www19.a8.net/0.gif?a8mat=4BGVY4+36WOJ6+32YG+HYFLU'

function fixture(pagePath, overrides = {}) {
  const anchor = { href: overrides.href ?? approvedLink }
  anchor.closest = () => anchor
  const wrapper = {
    dataset: { referral: 'valuation', offer: 'vehicle-valuation', partner: approvedCarnextPartner,
      placement: 'replacement-decision', slot: approvedCarnextSlots[pagePath], ...overrides.dataset },
    contains: item => item === anchor,
    querySelector: () => ({ src: overrides.pixel ?? approvedPixel }),
  }
  return { wrapper, anchor }
}

test('all six published Carnext page/slot pairs match the measured campaign', () => {
  assert.equal(Object.keys(approvedCarnextSlots).length, 6)
  assert.equal(affiliateDestinations.valuation.partner, approvedCarnextPartner)
  assert.equal(new URL(approvedLink).searchParams.get('a8mat'), approvedCarnextMat)
  for (const [path, slot] of Object.entries(approvedCarnextSlots)) {
    const html = vehicleDecisionHtml(undefined, { pagePath: path })
    assert.match(html, new RegExp(`data-referral="valuation"[^>]*data-slot="${slot}"`), path)
    const { wrapper, anchor } = fixture(path)
    const click = referralClickDetails(wrapper, anchor, path)
    assert.equal(click?.name, 'click_vehicle_valuation', path)
    assert.deepEqual(click.parameters, { offer: 'vehicle-valuation', partner: approvedCarnextPartner,
      page_path: path, placement: 'replacement-decision', placement_slot: slot }, path)
    assert.equal(JSON.stringify(click).includes('a8mat'), false)
  }
})

test('copying a wrapper to another page or position cannot contaminate six-slot attribution', () => {
  const { wrapper, anchor } = fixture('/cars/noah.html')
  assert.equal(referralClickDetails(wrapper, anchor, '/cars/other.html'), null)
  assert.equal(referralClickDetails(wrapper, anchor, '/noah-80-vs-90.html'), null)
  assert.equal(referralClickDetails({ ...wrapper, dataset: { ...wrapper.dataset, placement: 'guide' } }, anchor, '/cars/noah.html'), null)
  assert.equal(referralClickDetails({ ...wrapper, dataset: { ...wrapper.dataset, partner: 'a8_other' } }, anchor, '/cars/noah.html'), null)
  assert.equal(referralClickDetails(wrapper, anchor, '/cars/noah.html?email=x'), null)
})

test('changed A8 campaign or unexpected link parameters are not attributed to Carnext', () => {
  for (const overrides of [
    { href: approvedLink.replace('4BGVY4', 'OTHER'), pixel: approvedPixel.replace('4BGVY4', 'OTHER') },
    { href: `${approvedLink}&vin=private` },
    { pixel: `${approvedPixel}&vin=private` },
    { href: `https://visitor@px.a8.net/svt/ejp?a8mat=4BGVY4+36WOJ6+32YG+HYFLU` },
    { href: `${approvedLink}#private` },
  ]) {
    const { wrapper, anchor } = fixture('/cars/noah.html', overrides)
    assert.equal(referralClickDetails(wrapper, anchor, '/cars/noah.html'), null)
  }
})
