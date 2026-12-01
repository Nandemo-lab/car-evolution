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

test('all forty-two image jobs remain gated after specification checks', () => {
  const rows = readFileSync(new URL('../docs/product/image-production-readiness-42.tsv', import.meta.url), 'utf8').trimEnd().split('\n').map(line => line.split('\t'))
  assert.equal(rows.length, 43)
  const [header, ...jobs] = rows
  assert.deepEqual(header, ['filename', 'model', 'generation', 'year', 'grade', 'spec_status', 'spec_reference', 'production_status', 'missing_evidence', 'after_production', 'public_status'])
  assert.deepEqual(new Set(jobs.map(row => row[0])), new Set(unpublishedVehicles.flatMap(vehicle => vehicle.images.plannedFiles.map(file => file.filename))))
  assert.equal(jobs.filter(row => row[5] === '諸元確定').length, unpublishedStageSpecs.length)
  assert.ok(jobs.every(row => ['追加資料要', '代替制作条件確定'].includes(row[7]) && row[9].includes('制作後照合要') && row[10] === '画像未完成・公開除外'))
  assert.equal(jobs.filter(row => row[7] === '代替制作条件確定').length, 1)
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
  assert.equal(unpublishedStageSpecs.length, 42)
  assert.deepEqual(new Set(unpublishedStageSpecs.map(spec => spec.slug)), new Set(['fit', 'odyssey', 'brz', 'note', 'dayz', 'swift', 'impreza', 'mira-es', 'c-hr', 'corolla-touring', 'alto', 'wagon-r', 'civic', 'yaris-cross', 'x-trail', 'leaf', 'mazda3', 'outlander-phev']))
  const identities = new Set()
  for (const spec of unpublishedStageSpecs) {
    const vehicle = unpublishedVehicles.find(item => item.slug === spec.slug)
    const stage = vehicle?.generations[spec.generationIndex]
    assert.ok(stage && stage.period.includes(String(spec.year)), spec.slug)
    assert.ok(stage.exampleCode.includes(spec.code) || stage.exampleCode.includes(spec.code.replace(/^[^-]+-/, '')) ||
      (spec.slug === 'impreza' && stage.exampleCode.includes('GU系') && spec.code === '3BA-GU6'), `${spec.slug}: model code must match stage`)
    assert.ok(vehicle.sources.includes(spec.source) && spec.source.startsWith('https://'), spec.slug)
    for (const url of spec.supportingSources || []) assert.ok(vehicle.sources.includes(url) && url.startsWith('https://'), `${spec.slug}: supporting source`)
    assert.equal(stage.verifiedSpec, spec)
    for (const key of ['length', 'width', 'height', 'wheelbase', 'weightKg']) assert.ok(Number.isInteger(spec[key]) && spec[key] > 0, `${spec.slug}: ${key}`)
    if (spec.turningRadius === undefined) assert.deepEqual([spec.slug, spec.generationIndex, spec.grade], ['alto', 1, 'L CVT'])
    else assert.ok(spec.turningRadius >= 3 && spec.turningRadius <= 10)
    assert.ok(spec.seats >= 2 && spec.seats <= 8)
    assert.ok(['FF', '4WD', 'FR'].includes(spec.drive) && spec.grade && spec.powertrain)
    const identity = [spec.slug, spec.year, spec.grade, spec.drive, spec.code].join('/')
    assert.ok(!identities.has(identity), `duplicate exact grade: ${identity}`)
    identities.add(identity)
    assert.ok(readFileSync(new URL(`../drafts/models/${spec.slug}.html`, import.meta.url), 'utf8').includes(spec.source))
  }
})

test('five newly fixed draft specifications preserve year, grade, drive and option conditions', () => {
  const expected = [
    ['note', 1, 2012, 'X', 'DBA-E12', 'FF', 4100, 1695, 1525, 2600, 4.7, 5, 1040, '15インチ'],
    ['dayz', 1, 2019, 'X', '5BA-B43W', 'FF', 3395, 1475, 1640, 2495, 4.5, 4, 830, '非装着'],
    ['swift', 4, 2023, 'HYBRID MZ CVT', '5AA-ZCEDS', 'FF', 3860, 1695, 1500, 2450, 4.8, 5, 950, '2WD'],
    ['swift', 3, 2017, 'XG CVT', 'DBA-ZC83S', 'FF', 3840, 1695, 1500, 2450, 4.8, 5, 870, 'C11列'],
    ['swift', 2, 2010, 'XG CVT', 'DBA-ZC72S', 'FF', 3850, 1695, 1510, 2430, 4.8, 5, 990, '20.6km/L'],
    ['swift', 1, 2004, '1.3XG 5MT', 'DBA-ZC11S', 'FF', 3695, 1690, 1510, 2390, 5.2, 5, 1000, '18.8km/L'],
    ['swift', 0, 2000, 'SE 4AT', 'GH-HT51S', 'FF', 3615, 1600, 1540, 2360, 4.9, 5, 920, '別系列'],
    ['impreza', 1, 2023, 'ST', '3BA-GU6', 'FF', 4475, 1780, 1450, 2670, 5.3, 5, 1380, 'ルーフアンテナ'],
    ['mira-es', 1, 2017, 'L', 'DBA-LA350S', 'FF', 3395, 1475, 1500, 2455, 4.4, 4, 650, '他グレード共通'],
  ]
  for (const [slug, generationIndex, year, grade, code, drive, length, width, height, wheelbase, turningRadius, seats, weightKg, condition] of expected) {
    const row = unpublishedStageSpecs.find(spec => spec.slug === slug && spec.generationIndex === generationIndex)
    assert.ok(row, slug)
    assert.deepEqual([row.year, row.grade, row.code, row.drive, row.length, row.width, row.height, row.wheelbase, row.turningRadius, row.seats, row.weightKg],
      [year, grade, code, drive, length, width, height, wheelbase, turningRadius, seats, weightKg])
    assert.ok(row.conditions.includes(condition), slug)
    const draft = readFileSync(new URL(`../drafts/models/${slug}.html`, import.meta.url), 'utf8')
    assert.ok(draft.includes(row.conditions), slug)
  }
})

test('BRZ draft comparison keeps the two official six-speed columns separate', () => {
  const [first, second] = [0, 1].map(generationIndex => unpublishedStageSpecs.find(spec => spec.slug === 'brz' && spec.generationIndex === generationIndex))
  assert.deepEqual([first.code, first.length, first.weightKg, second.code, second.length, second.weightKg],
    ['DBA-ZC6', 4240, 1230, '3BA-ZD8', 4265, 1270])
  assert.equal(first.drive, 'FR')
  assert.equal(second.drive, 'FR')
  assert.match(second.conditions, /6ATや限定仕様/)
  assert.match(readFileSync(new URL('../drafts/models/brz.html', import.meta.url), 'utf8'), /scdam\.subaru\.jp/)
})

test('2023 return of Odyssey stays within the RC5 editorial draft', () => {
  const row = unpublishedStageSpecs.find(spec => spec.slug === 'odyssey' && spec.generationIndex === 1)
  assert.deepEqual([row.year, row.grade, row.code, row.seats, row.weightKg], [2023, 'e:HEV ABSOLUTE', '6AA-RC5', 7, 1920])
  assert.match(row.conditions, /EXやBLACK EDITIONは車重が1950kg/)
  const draft = readFileSync(new URL('../drafts/models/odyssey.html', import.meta.url), 'utf8')
  assert.match(draft, /6AA-RC5/)
  assert.match(draft, /公開検索・比較・サイトマップへ登録しません/)
})

test('built catalogue and sitemap exclude unfinished candidates', () => {
  if (!existsSync(new URL('../dist/sitemap.xml', import.meta.url))) return
  const sitemap = readFileSync(new URL('../dist/sitemap.xml', import.meta.url), 'utf8')
  const carsDir = new URL('../dist/cars/', import.meta.url)
  const files = new Set(existsSync(carsDir) ? readdirSync(carsDir) : [])
  for (const slug of addedSlugs) {
    assert.doesNotMatch(sitemap, new RegExp(`/cars/${slug}\\.html`))
    assert.ok(!files.has(`${slug}.html`))
  }
})
