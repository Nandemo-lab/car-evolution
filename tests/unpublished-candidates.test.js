import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { unpublishedVehicles, findUnpublishedCandidates } from '../src/data/unpublished-vehicles.js'
import { queuedImageHistory } from '../src/data/queued-image-history.js'
import { unpublishedStageSpecs } from '../src/data/unpublished-stage-specs.js'

const addedSlugs = ['civic', 'leaf', 'mazda3', 'yaris-cross', 'x-trail', 'alto', 'outlander-phev', 'impreza', 'brz', 'odyssey', 'mira-es', 'wagon-r', 'corolla-touring']

test('additional candidates remain editorial-only with official stage references and file plans', () => {
  assert.equal(new Set(unpublishedVehicles.map(item => item.slug)).size, unpublishedVehicles.length)
  for (const slug of addedSlugs) {
    const item = unpublishedVehicles.find(item => item.slug === slug)
    assert.ok(item, slug)
    assert.ok(item.sources.length >= 2)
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

test('the sixteen original image jobs and twenty-six later jobs form one unique 18-model handoff', () => {
  const original = readFileSync(new URL('../drafts/image-prompts/five-models.md', import.meta.url), 'utf8')
  const consolidated = readFileSync(new URL('../drafts/image-prompts/all-18-models.md', import.meta.url), 'utf8')
  const originalFiles = [...original.matchAll(/^## .*?｜([^\n]+)$/gm)].map(match => match[1])
  assert.equal(originalFiles.length, 16)
  assert.deepEqual(originalFiles, queuedImageHistory.map(stage => stage.filename))
  assert.ok(consolidated.includes(original), 'original sixteen production prompts must be retained verbatim')
  const plans = unpublishedVehicles.flatMap(vehicle => vehicle.images.plannedFiles)
  assert.equal(plans.length, 42)
  assert.equal(new Set(plans.map(plan => plan.filename)).size, 42)
  assert.deepEqual(plans.slice(0, 16).map(plan => plan.filename), originalFiles)
  for (const plan of plans) assert.ok(consolidated.includes(plan.filename), plan.filename)
  assert.deepEqual(unpublishedVehicles.slice(0, 5).map(vehicle => vehicle.generations.length), [4, 3, 2, 5, 2])
})

test('staged comparison routes link only to published cars and stay outside public search', () => {
  assert.equal(unpublishedVehicles.length, 18)
  for (const model of unpublishedVehicles) {
    assert.equal(model.plannedRoute, `/cars/${model.slug}.html`)
    const draftHtml = readFileSync(new URL(`../drafts/models/${model.slug}.html`, import.meta.url), 'utf8')
    for (const slug of model.relatedPublished) {
      assert.ok(existsSync(new URL(`../src/cars/${slug}.js`, import.meta.url)), slug)
      assert.ok(draftHtml.includes(`/cars/${slug}.html`))
    }
    assert.ok(draftHtml.includes('公開検索・比較・サイトマップへ登録しません'))
  }
})

test('staged grade specifications remain attached to a matching official year and drive', () => {
  assert.equal(unpublishedStageSpecs.length, 12)
  assert.deepEqual(new Set(unpublishedStageSpecs.map(spec => spec.slug)), new Set(['c-hr', 'corolla-touring', 'alto', 'wagon-r', 'civic', 'yaris-cross', 'x-trail']))
  const identities = new Set()
  for (const spec of unpublishedStageSpecs) {
    const vehicle = unpublishedVehicles.find(item => item.slug === spec.slug)
    const stage = vehicle?.generations[spec.generationIndex]
    assert.ok(stage && stage.period.includes(String(spec.year)), spec.slug)
    assert.ok(stage.exampleCode.includes(spec.code) || stage.exampleCode.includes(spec.code.replace(/^[^-]+-/, '')), `${spec.slug}: model code must match stage`)
    assert.ok(vehicle.sources.includes(spec.source) && spec.source.startsWith('https://'), spec.slug)
    assert.equal(stage.verifiedSpec, spec)
    for (const key of ['length', 'width', 'height', 'wheelbase', 'weightKg']) assert.ok(Number.isInteger(spec[key]) && spec[key] > 0, `${spec.slug}: ${key}`)
    assert.ok(spec.turningRadius >= 3 && spec.turningRadius <= 10 && spec.seats >= 2 && spec.seats <= 8)
    assert.ok(['FF', '4WD'].includes(spec.drive) && spec.grade && spec.powertrain)
    const identity = [spec.slug, spec.year, spec.grade, spec.drive, spec.code].join('/')
    assert.ok(!identities.has(identity), `duplicate exact grade: ${identity}`)
    identities.add(identity)
    assert.ok(readFileSync(new URL(`../drafts/models/${spec.slug}.html`, import.meta.url), 'utf8').includes(spec.source))
  }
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
