import assert from 'node:assert/strict'
import test from 'node:test'
import { affiliateDestinations, affiliatePublication, isAuthenticA8Creative, pendingValuationPages, purchasePages, vehicleDecisionHtml } from '../src/affiliate.js'

test('one publication switch suppresses all six approved placements without changing creative', () => {
  assert.equal(affiliatePublication.enabled, true)
  const creative = affiliateDestinations.valuation.creativeHtml
  for (const pagePath of ['/cars/noah.html', '/cars/voxy.html', '/cars/tanto.html',
    '/noah-80-vs-90.html', '/voxy-80-zenki-kouki.html', '/tanto-la600s-vs-la650s.html']) {
    assert.equal(vehicleDecisionHtml(undefined, { pagePath, publicationEnabled: false }), '', pagePath)
    assert.match(vehicleDecisionHtml(undefined, { pagePath }), /data-referral="valuation"/, pagePath)
  }
  assert.equal(affiliateDestinations.valuation.creativeHtml, creative)
})
import { commerceJourneyClickDetails, purchaseToolClickDetails, referralClickDetails } from '../src/referral-events.js'

test('no advertising block appears without an approved and enabled partner', () => {
  assert.equal(vehicleDecisionHtml(), '')
  assert.equal(vehicleDecisionHtml({ valuation: { partner: 'pending', status: 'pending', enabled: true, url: 'https://example.test/' } }), '')
  assert.equal(vehicleDecisionHtml({ valuation: { partner: 'disabled', status: 'approved', enabled: false, url: 'https://example.test/' } }), '')
})

test('only configured HTTPS partners render a labeled sponsored link', () => {
  const html = vehicleDecisionHtml({
    usedCarSearch: { partner: 'approved-partner', status: 'approved', enabled: true, url: 'https://example.test/search?q=1&sort=2' },
    valuation: { partner: 'invalid', status: 'approved', enabled: true, url: 'javascript:alert(1)' },
  }, { pagePath: '/noah-80-used-check.html' })
  assert.match(html, /PR・広告/)
  assert.match(html, /個人情報/)
  assert.match(html, /https:\/\/example\.test\/search\?q=1&amp;sort=2/)
  assert.match(html, /rel="sponsored noopener noreferrer"/)
  assert.match(html, /data-placement="purchase-decision" data-slot="guide-decision"/)
  assert.match(html, /data-offer="used-car-stock-inquiry"/)
  assert.equal((html.match(/href=/g) ?? []).length, 1)
  const anchor = { href: 'https://example.test/search?q=1&sort=2', dataset: { referral: 'usedCarSearch', offer: 'used-car-stock-inquiry', partner: 'approved-partner',
    placement: 'purchase-decision', slot: 'guide-decision' } }
  anchor.closest = () => anchor
  anchor.contains = item => item === anchor
  assert.deepEqual(referralClickDetails(anchor, anchor, '/noah-80-used-check.html'), {
    name: 'click_used_car_search', parameters: { offer: 'used-car-stock-inquiry', partner: 'approved-partner', page_path: '/noah-80-used-check.html',
      placement: 'purchase-decision', placement_slot: 'guide-decision' },
  })
})

test('IDOM stock inquiry remains invisible without exact A8 creative and publication approval', () => {
  assert.equal(affiliateDestinations.usedCarSearch.partner, 'a8_idom_stock_inquiry_04_0916')
  assert.equal(affiliateDestinations.usedCarSearch.program, '04-0916')
  assert.equal(affiliateDestinations.usedCarSearch.status, 'approved')
  assert.equal(affiliateDestinations.usedCarSearch.enabled, false)
  assert.equal(affiliateDestinations.usedCarSearch.creativeHtml, null)
  for (const pagePath of purchasePages) assert.equal(vehicleDecisionHtml(undefined, { pagePath }), '', pagePath)
  assert.equal(vehicleDecisionHtml(undefined, { pagePath: '/cars/voxy.html' }).includes('usedCarSearch'), false)
})

test('an approved A8 creative is shown once only on a purchase-intent page, with source-level click dimensions', () => {
  const creative = '<a href="https://px.a8.net/svt/ejp?a8mat=fixture" rel="nofollow">正式広告文言</a><img border="0" width="1" height="1" src="https://www18.a8.net/0.gif?a8mat=fixture" alt="">'
  const candidate = { ...affiliateDestinations.usedCarSearch, enabled: true, creativeHtml: creative }
  for (const pagePath of purchasePages) {
    const html = vehicleDecisionHtml({ usedCarSearch: candidate }, { pagePath })
    assert.equal((html.match(/px\.a8\.net/g) || []).length, 1)
    assert.match(html, /data-referral="usedCarSearch"/)
    assert.match(html, /data-offer="used-car-stock-inquiry"/)
    assert.match(html, /data-partner="a8_idom_stock_inquiry_04_0916"/)
    assert.match(html, /data-placement="purchase-decision"/)
    assert.match(html, /data-slot="guide-decision"/)
    assert.match(html, /PR・広告/)
    assert.doesNotMatch(html, /data-referral="valuation"/)
  }
  for (const pagePath of ['/cars/voxy.html', '/prius-30-vs-50.html', '/cars/tanto.html']) {
    assert.equal(vehicleDecisionHtml({ usedCarSearch: candidate }, { pagePath }), '')
  }
  assert.equal(vehicleDecisionHtml({ usedCarSearch: { ...candidate, creativeHtml: null } }, { pagePath: '/noah-80-used-check.html' }), '')
})

test('A8 creatives stay byte-for-byte intact and cannot use synthetic text links', () => {
  const creative = '<a href="https://px.a8.net/svt/ejp?a8mat=fixture">公式の広告文言</a><img border="0" width="1" height="1" src="https://www18.a8.net/0.gif?a8mat=fixture" alt="">'
  const enabled = { partner: 'a8_s00000014380003', status: 'approved', enabled: true, creativeHtml: creative }
  const html = vehicleDecisionHtml({ valuation: enabled }, { pagePath: '/cars/noah.html' })
  assert.ok(html.includes(creative))
  assert.match(html, /data-referral="valuation"/)
  assert.match(html, /data-offer="vehicle-valuation"/)
  assert.match(html, /data-placement="replacement-decision"/)
  assert.match(html, /data-slot="car-before-back-home"/)
  assert.equal(vehicleDecisionHtml({ valuation: { ...enabled, creativeHtml: undefined, url: 'https://px.a8.net/' } }, { pagePath: '/cars/noah.html' }), '')
  assert.equal(vehicleDecisionHtml({ valuation: { ...enabled, enabled: false } }, { pagePath: '/cars/noah.html' }), '')
})

test('only selected replacement pages can show the approved valuation creative', () => {
  const approved = { partner: 'a8_s00000014380003', status: 'approved', enabled: true,
    creativeHtml: '<a href="https://px.a8.net/svt/ejp?a8mat=fixture" rel="nofollow">カーネクスト</a>\n<img border="0" width="1" height="1" src="https://www19.a8.net/0.gif?a8mat=fixture" alt="">' }
  assert.match(vehicleDecisionHtml({ valuation: approved }, { pagePath: '/noah-80-vs-90.html' }), /カーネクスト/)
  assert.match(vehicleDecisionHtml({ valuation: approved }, { pagePath: '/noah-80-vs-90.html' }), /<details open data-vehicle-intent="valuation">/)
  assert.match(vehicleDecisionHtml({ valuation: approved }, { pagePath: '/noah-80-vs-90.html' }), /data-slot="comparison-before-more"/)
  assert.equal(vehicleDecisionHtml({ valuation: approved }, { pagePath: '/prius-30-vs-50.html' }), '')
  assert.equal(vehicleDecisionHtml(), '') // A missing page path must never show the creative.
  for (const pagePath of pendingValuationPages) {
    assert.equal(vehicleDecisionHtml({ valuation: approved }, { pagePath }), '', `${pagePath} must remain disabled`)
  }
  assert.match(vehicleDecisionHtml({ valuation: approved }, { pagePath: '/noah-80-vs-90.html' }), /売却手取り/)
  const voxy = vehicleDecisionHtml({ valuation: approved }, { pagePath: '/cars/voxy.html' })
  assert.match(voxy, /\/voxy-80-used-check\.html#replacement-cost-heading/)
  for (const path of ['/cars/noah.html', '/cars/tanto.html', '/noah-80-vs-90.html', '/tanto-la600s-vs-la650s.html']) {
    const html = vehicleDecisionHtml({ valuation: approved }, { pagePath: path })
    assert.match(html, /\/trade-in-vs-separate-sale\.html/, path)
    assert.ok(html.indexOf('trade-in-vs-separate-sale.html') < html.indexOf('data-referral="valuation"'), path)
    assert.equal((html.match(/px\.a8\.net/g) ?? []).length, 1, path)
  }
  assert.equal((voxy.match(/px\.a8\.net/g) ?? []).length, 1) // the approved creative is unchanged
  assert.doesNotMatch(vehicleDecisionHtml({ valuation: approved }, { pagePath: '/cars/noah.html' }), /voxy-80-used-check/)
})

test('A8 creative must keep its supplied link and impression pixel together', () => {
  assert.ok(isAuthenticA8Creative(affiliateDestinations.valuation.creativeHtml))
  const exact = affiliateDestinations.valuation.creativeHtml
  for (const tampered of [
    exact.replace('https://px.a8.net/', 'https://example.test/'),
    exact.replace('https://www19.a8.net/', 'https://example.test/'),
    exact.replace('4BGVY4+36WOJ6+32YG+HYFLU" alt', 'OTHER" alt'),
    exact + '<a href="https://example.test/">extra ad</a>',
    exact.replace('src="https://www19.a8.net/0.gif', 'src="javascript:alert(1)'),
  ]) {
    assert.equal(isAuthenticA8Creative(tampered), false)
    const html = vehicleDecisionHtml({ valuation: { ...affiliateDestinations.valuation, creativeHtml: tampered } }, { pagePath: '/cars/noah.html' })
    assert.equal(html, '')
  }
})

test('referral event only measures a clicked ad anchor and keeps approved dimensions', () => {
  const anchor = { href: 'https://px.a8.net/svt/ejp?a8mat=4BGVY4+36WOJ6+32YG+HYFLU', closest: () => anchor }
  const pixel = { src: 'https://www19.a8.net/0.gif?a8mat=4BGVY4+36WOJ6+32YG+HYFLU' }
  const wrapper = { dataset: { referral: 'valuation', offer: 'vehicle-valuation', partner: 'a8_s00000014380003', placement: 'replacement-decision', slot: 'car-before-back-home' },
    contains: item => item === anchor, querySelector: () => pixel }
  assert.deepEqual(referralClickDetails(wrapper, anchor, '/cars/noah.html'), {
    name: 'click_vehicle_valuation', parameters: { offer: 'vehicle-valuation', partner: 'a8_s00000014380003', page_path: '/cars/noah.html', placement: 'replacement-decision', placement_slot: 'car-before-back-home' },
  })
  assert.equal(referralClickDetails(wrapper, { closest: () => null }, '/cars/noah.html'), null)
  assert.equal(referralClickDetails(wrapper, { closest: () => ({}) }, '/cars/noah.html'), null)
  assert.equal(referralClickDetails(wrapper, anchor, '/cars/noah.html?email=abc'), null)
  assert.equal(referralClickDetails({ ...wrapper, dataset: { ...wrapper.dataset, partner: 'a8 bad' } }, anchor, '/cars/noah.html'), null)
  const unrelated = { href: 'https://carvista.jp/used-car.html', closest: () => unrelated }
  assert.equal(referralClickDetails({ ...wrapper, contains: () => true }, unrelated, '/cars/noah.html'), null)
  assert.equal(referralClickDetails({ ...wrapper, querySelector: () => ({ src: 'https://www19.a8.net/0.gif?a8mat=OTHER' }) }, anchor, '/cars/noah.html'), null)
  assert.equal(referralClickDetails({ ...wrapper, dataset: { ...wrapper.dataset, slot: 'invented' } }, anchor, '/cars/noah.html'), null)
  const stock = { ...wrapper, dataset: { referral: 'usedCarSearch', offer: 'used-car-stock-inquiry', partner: 'a8_idom_stock_inquiry_04_0916', placement: 'purchase-decision' } }
  assert.equal(referralClickDetails({ ...stock, contains: () => true }, unrelated, '/voxy-80-used-check.html'), null)
})

test('pre-ad cost-tool journey records only fixed internal routes and no user input', () => {
  const html = vehicleDecisionHtml(undefined, { pagePath: '/cars/noah.html' })
  assert.match(html, /data-commerce-step="valuation-precheck"/)
  assert.match(html, /data-slot="car-before-back-home"/)
  const link = {
    dataset: { commerceStep: 'valuation-precheck', placement: 'replacement-decision', slot: 'car-before-back-home' },
    getAttribute: name => name === 'href' ? '/trade-in-vs-separate-sale.html' : null,
  }
  assert.deepEqual(commerceJourneyClickDetails(link, '/cars/noah.html'), {
    name: 'open_valuation_precheck',
    parameters: {
      page_path: '/cars/noah.html',
      placement: 'replacement-decision',
      placement_slot: 'car-before-back-home',
      destination: '/trade-in-vs-separate-sale.html',
    },
  })
  assert.equal(commerceJourneyClickDetails({ ...link, getAttribute: () => '/trade-in-vs-separate-sale.html?email=x' }, '/cars/noah.html'), null)
  assert.equal(commerceJourneyClickDetails(link, '/cars/noah.html?query=x'), null)
})

test('editorial purchase-tool journey measures page and position without selected vehicles or form data', () => {
  const link = {
    getAttribute: name => name === 'href' ? '/used-car-estimate-compare.html?spec=voxy%3A3%3Asecret' : null,
    hasAttribute: () => false,
    closest: selector => selector === '.guide-actions' ? {} : null,
  }
  assert.deepEqual(purchaseToolClickDetails(link, '/voxy-80-used-check.html', 'https://carvista.jp'), {
    name: 'open_purchase_tool',
    parameters: { page_path: '/voxy-80-used-check.html', destination: '/used-car-estimate-compare.html',
      placement: 'editorial', placement_slot: 'guide-actions' },
  })
  assert.equal(purchaseToolClickDetails({ ...link, hasAttribute: name => name === 'data-commerce-step' }, '/cars/voxy.html', 'https://carvista.jp'), null)
  assert.equal(purchaseToolClickDetails({ ...link, getAttribute: () => 'https://px.a8.net/svt/ejp?a8mat=x' }, '/cars/voxy.html', 'https://carvista.jp'), null)
  assert.equal(purchaseToolClickDetails({ ...link, getAttribute: () => '/unapproved-destination.html' }, '/cars/voxy.html', 'https://carvista.jp'), null)
  assert.equal(purchaseToolClickDetails(link, '/voxy-80-used-check.html?query=private', 'https://carvista.jp'), null)
  for (const tool of ['/first-year-car-cash-calendar.html', '/car-insurance-deductible-compare.html', '/sale-loan-balance-purchase-cash.html', '/new-vs-used-ownership-cost.html']) {
    const result = purchaseToolClickDetails({ ...link, getAttribute: () => `${tool}?cash=private` },
      '/trade-in-vs-separate-sale.html', 'https://carvista.jp')
    assert.equal(result?.parameters.destination, tool)
    assert.equal(JSON.stringify(result).includes('private'), false)
  }
})

test('decision heading describes only the approved action shown on the page', () => {
  const used = { partner: 'used-partner', status: 'approved', enabled: true, url: 'https://example.test/stock' }
  const sale = { partner: 'a8_s00000014380003', status: 'approved', enabled: true,
    creativeHtml: '<a href="https://px.a8.net/svt/ejp?a8mat=fixture" rel="nofollow">カーネクスト</a>\n<img src="https://www19.a8.net/0.gif?a8mat=fixture" alt="">' }
  const saleOnly = vehicleDecisionHtml({ valuation: sale }, { pagePath: '/cars/noah.html' })
  assert.match(saleOnly, /<h2[^>]*>[^<]*売却[^<]*<\/h2>/)
  assert.equal((saleOnly.match(/data-referral="valuation"/g) ?? []).length, 1)
  assert.doesNotMatch(saleOnly, /data-referral="usedCarSearch"|中古車を探す準備/)
  const purchaseOnly = vehicleDecisionHtml({ usedCarSearch: used }, { pagePath: '/noah-80-used-check.html' })
  assert.match(purchaseOnly, /<h2[^>]*>[^<]*中古車を探す[^<]*<\/h2>/)
  assert.equal((purchaseOnly.match(/data-referral="usedCarSearch"/g) ?? []).length, 1)
  assert.doesNotMatch(purchaseOnly, /data-referral="valuation"|売却準備/)
  assert.equal(vehicleDecisionHtml({ valuation: sale, usedCarSearch: used },
    { pagePath: '/cars/noah.html', publicationEnabled: false }), '')
})
