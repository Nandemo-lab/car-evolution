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
