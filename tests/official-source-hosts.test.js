import test from 'node:test'
import assert from 'node:assert/strict'
import { isOfficialVehicleSource } from '../scripts/official-source-hosts.mjs'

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
