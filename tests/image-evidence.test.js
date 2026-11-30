import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import serena from '../src/cars/serena.js'
import roomy from '../src/cars/roomy.js'

const registry = readFileSync(new URL('../docs/product/vehicle-image-verification-registry.tsv', import.meta.url), 'utf8')
  .trim().split(/\r?\n/).slice(1).map(line => line.split('\t'))
const byPath = new Map(registry.map(row => [row[0], row]))

test('image evidence has a unique row and an explicit verification scope', () => {
  assert.equal(byPath.size, registry.length)
  for (const row of registry) {
    assert.ok(['VERIFIED', 'CORRECTED', 'PARTIAL', 'MISMATCH', 'UNVERIFIED', 'HOLD'].includes(row[3]), row[0])
    if (['VERIFIED', 'CORRECTED', 'PARTIAL'].includes(row[3])) assert.match(row[4], /^https:\/\//, row[0])
    assert.ok(row[5] && row[6], row[0])
    if (row[3] === 'VERIFIED') assert.doesNotMatch(row[5], /メーカー／車種群の参照起点/, row[0])
  }
})

test('C28 artwork does not inherit C27 2019 source or unverified emblem equipment', () => {
  for (const image of [
    '/images/cars/serena/gen6-2022.webp',
    '/images/cars/serena/hero-gen6-3q.webp',
    '/images/cars/serena/top-card-v2.webp',
    '/images/top-cards/serena.webp',
  ]) {
    const row = byPath.get(image)
    assert.ok(row, image)
    assert.equal(row[4], 'https://global.nissannews.com/ja-JP/releases/221128-01-j')
    assert.notEqual(row[3], 'VERIFIED', image)
  }
  assert.equal(byPath.get('/images/cars/serena/top-card-v2.webp')[3], 'PARTIAL')
  assert.equal(byPath.get('/images/top-cards/serena.webp')[3], 'PARTIAL')
  assert.doesNotMatch(serena.generations.at(-1).annotations.map(item => item.label).join(' '), /発光する.*エンブレム/)
  assert.match(serena.generationGuide.intro, /制作画像は年式・グレード/)
})

test('C27 image year cues are tied to the matching manufacturer release', () => {
  const pre = byPath.get('/images/cars/serena/c27-highwaystar-pre-facelift-v1.png')
  const post = byPath.get('/images/cars/serena/c27-highwaystar-post-facelift-v1.png')
  const generation = byPath.get('/images/cars/serena/gen5-2016.webp')
  assert.equal(pre[3], 'HOLD')
  assert.match(pre[4], /160824-01-j$/)
  assert.equal(post[3], 'PARTIAL')
  assert.match(post[4], /190801-02-j$/)
  assert.equal(generation[3], 'PARTIAL')
  assert.match(generation[4], /180228-01-j$/)
  assert.match(serena.generationGuide.intro, /C27の制作画像には2018年追加のe-POWER/)
})

test('2026 Roomy artwork does not certify the color or optional exterior of a catalog grade', () => {
  const row = byPath.get('/images/cars/roomy/m900a-2026-custom-gt-ff-v1.webp')
  assert.equal(row[3], 'PARTIAL')
  assert.match(row[4], /roomy_spec_202610\.pdf$/)
  assert.match(roomy.representativeColor, /未照合/)
  assert.doesNotMatch(roomy.representativeColor, /Plum Brown Crystal Mica/)
  assert.match(roomy.generationGuide.intro, /色や細部装備は証明しません/)
})
