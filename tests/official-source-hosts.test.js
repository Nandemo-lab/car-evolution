import test from 'node:test'
import assert from 'node:assert/strict'
import { isOfficialVehicleSource, officialSourceLinks, fetchOfficialSource } from '../scripts/official-source-hosts.mjs'

test('published vehicle articles require a real manufacturer or public consumer source', () => {
  for (const url of [
    'https://global.toyota/en/newsroom/toyota/1234.html',
    'https://www.honda.co.jp/auto-archive/',
    'https://global.nissannews.com/en/releases/abc',
    'https://www.suzuki.co.jp/car/',
    'https://www.kokusen.go.jp/',
  ]) assert.equal(isOfficialVehicleSource(url), true, url)
})

test('an advertisement, lookalike host or insecure URL cannot stand in for an official source', () => {
  for (const url of [
    'https://px.a8.net/svt/ejp',
    'https://global.toyota.example.net/newsroom/',
    'https://nottoyota.jp/',
    'http://toyota.jp/',
    'javascript:alert(1)',
  ]) assert.equal(isOfficialVehicleSource(url), false, url)
})

test('source reachability checks never request an affiliate, analytics or social URL', () => {
  const html = '<a href="https://www.suzuki.co.jp/car/">catalogue</a><a href="https://px.a8.net/svt/ejp">PR</a><a href="https://x.com/example">social</a><a href="https://www.honda.co.jp/auto-archive/">Honda</a>'
  assert.deepEqual(officialSourceLinks(html), ['https://www.suzuki.co.jp/car/', 'https://www.honda.co.jp/auto-archive/'])
})

test('source redirects cannot move a reachability check to an advertising host', async () => {
  const visited = []
  const response = await fetchOfficialSource('https://toyota.jp/catalog/', async url => {
    visited.push(url)
    return { status: 302, headers: { get: () => 'https://px.a8.net/track' } }
  })
  assert.deepEqual(visited, ['https://toyota.jp/catalog/'])
  assert.equal(response.outcome, 'blocked')
})
