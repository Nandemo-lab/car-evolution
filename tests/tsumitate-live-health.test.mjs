import assert from 'node:assert/strict'
import test from 'node:test'
import { checkSavingsPublicHealth } from '../scripts/check-tsumitate-live-health.mjs'

const origin = 'https://tsumitate-timemachine.com'
const manifest = { origin, expectedProductionRoutes: 2, paths: ['/', '/guide/nisa-beginner'] }
const xml = paths => '<urlset>' + paths.map(path => '<url><loc>' + origin + path + '</loc></url>').join('') + '</urlset>'
const html = path => '<html><head><link rel="canonical" href="' + origin + path +
  '"><meta name="robots" content="index,follow"></head><body>test</body></html>'
const makeFetch = (paths, badGuide = false) => async url => {
  const path = new URL(url).pathname
  if (path === '/sitemap.xml') return new Response(xml(paths), {
    status: 200, headers: { 'content-type': 'application/xml' },
  })
  if (badGuide && path === '/guide/nisa-beginner') return new Response(html(path).replace('index,follow', 'noindex'), {
    status: 200, headers: { 'content-type': 'text/html' },
  })
  return new Response(html(path), { status: 200, headers: { 'content-type': 'text/html' } })
}
test('full check reads every pinned public path', async () => {
  const snapshots = []
  const report = await checkSavingsPublicHealth(makeFetch(manifest.paths), manifest, new Date('2026-12-13T18:00:00Z'), true,
    async state => snapshots.push(state))
  assert.equal(report.checkedPaths.length, 2)
  assert.deepEqual(report.errors, [])
  assert.deepEqual(snapshots.map(state => [state.complete, state.passed, state.checkedPaths.length]),
    [[false, false, 0], [false, false, 2], [true, true, 2]])
})
test('sitemap scope and noindex cannot silently pass', async () => {
  const report = await checkSavingsPublicHealth(
    makeFetch(['/', '/guide/nisa-beginner', '/new'], true), manifest,
    new Date('2026-12-13T18:00:00Z'), true,
  )
  assert.ok(report.errors.some(error => error.includes('sitemap route scope changed')))
  assert.ok(report.errors.some(error => error.includes('/guide/nisa-beginner: noindex')))
  assert.equal(report.complete, true)
  assert.equal(report.passed, false)
})

test('initial 404 remains an incident when retry recovers and stores only allowlisted headers', async () => {
  let hits = 0
  const fetcher = async (url, options) => {
    const path = new URL(url).pathname
    if (path === '/guide/nisa-beginner' && ++hits === 1)
      return new Response('not saved', { status: 404, headers: {
        'cf-ray': 'abcd1234-NRT', 'cf-cache-status': 'HIT',
        age: '123', date: 'Sun, 13 Dec 2026 19:00:00 GMT',
        'set-cookie': 'secret=must-not-appear', 'location': '/private?token=secret',
      } })
    return makeFetch(manifest.paths)(url, options)
  }
  const snapshots = []
  const report = await checkSavingsPublicHealth(fetcher, manifest,
    new Date('2026-12-13T18:00:00Z'), true, state => snapshots.push(state))
  assert.equal(hits, 2)
  assert.equal(report.complete, true)
  assert.equal(report.passed, false)
  assert.ok(report.errors.includes('/guide/nisa-beginner: initial HTTP 404 before retry'))
  assert.equal(report.initial404s.length, 1)
  assert.equal(report.initial404s[0].path, '/guide/nisa-beginner')
  assert.equal(report.initial404s[0].firstStatus, 404)
  assert.equal(report.initial404s[0].retryStatus, 200)
  assert.ok(Number.isFinite(Date.parse(report.initial404s[0].firstSeenAtUtc)))
  assert.deepEqual(report.initial404s[0].headers, {
    date: 'Sun, 13 Dec 2026 19:00:00 GMT', cfRay: 'abcd1234-NRT',
    cfCacheStatus: 'HIT', age: '123',
  })
  assert.equal(JSON.stringify(report).includes('secret'), false)
  assert.equal(snapshots.at(-1).passed, false)
})

test('sitemap initial 404 is retained when retry succeeds', async () => {
  let hits = 0
  const fetcher = async (url, options) => {
    if (new URL(url).pathname === '/sitemap.xml' && ++hits === 1)
      return new Response('', { status: 404 })
    return makeFetch(manifest.paths)(url, options)
  }
  const report = await checkSavingsPublicHealth(fetcher, manifest, new Date('2026-12-13T18:00:00Z'), true)
  assert.equal(report.checkedPaths.length, 2)
  assert.equal(report.observedSitemapRoutes, 2)
  assert.equal(report.passed, false)
  assert.equal(report.initial404s[0].path, '/sitemap.xml')
  assert.equal(report.initial404s[0].retryStatus, 200)
})
