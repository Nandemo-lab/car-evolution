import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { unpublishedVehicles, findUnpublishedCandidates } from '../src/data/unpublished-vehicles.js'

const addedSlugs = ['civic', 'leaf', 'mazda3', 'yaris-cross', 'x-trail', 'alto', 'outlander-phev', 'impreza', 'brz', 'odyssey', 'mira-es', 'wagon-r', 'corolla-touring']

test('additional candidates remain editorial-only with official stage references and file plans', () => {
  assert.equal(new Set(unpublishedVehicles.map(item => item.slug)).size, unpublishedVehicles.length)
  for (const slug of addedSlugs) {
    const item = unpublishedVehicles.find(item => item.slug === slug)
    assert.ok(item, slug)
    assert.equal(item.sources.length, 2)
    assert.equal(item.generations.length, 2)
    assert.equal(item.images.status, 'missing')
    assert.equal(item.images.plannedFiles.length, 2)
    assert.ok(item.images.plannedFiles.every(file => item.sources.includes(file.referenceURL) && file.filename.startsWith(slug) && file.referenceYear && file.referenceCode && file.grade && file.bodyColor && file.distinguishingCues))
    assert.ok(existsSync(new URL(`../drafts/models/${slug}.html`, import.meta.url)))
    assert.ok(!existsSync(new URL(`../src/cars/${slug}.js`, import.meta.url)))
    assert.ok(!existsSync(new URL(`../cars/${slug}.html`, import.meta.url)))
  }
})

test('candidate search is editorial-only, while published search cannot surface unfinished models', () => {
  assert.deepEqual(findUnpublishedCandidates('ヤリス クロス').map(item => item.slug), ['yaris-cross'])
  assert.deepEqual(findUnpublishedCandidates('BRZ').map(item => item.slug), ['brz'])
  assert.deepEqual(findUnpublishedCandidates('MH34S').map(item => item.slug), ['wagon-r'])
  assert.deepEqual(findUnpublishedCandidates(''), [])
  const publicModules = ['model-finder.js', 'home-cars-html.js', 'discovery.js']
  for (const name of publicModules) assert.doesNotMatch(readFileSync(new URL(`../src/${name}`, import.meta.url), 'utf8'), /unpublished-(?:vehicles|candidates)/)
})

test('built catalogue and sitemap exclude unfinished candidates', () => {
  if (!existsSync(new URL('../dist/sitemap.xml', import.meta.url))) return
  const sitemap = readFileSync(new URL('../dist/sitemap.xml', import.meta.url), 'utf8')
  const files = new Set(readdirSync(new URL('../dist/cars/', import.meta.url)))
  for (const slug of addedSlugs) {
    assert.doesNotMatch(sitemap, new RegExp(`/cars/${slug}\\.html`))
    assert.ok(!files.has(`${slug}.html`))
  }
})
