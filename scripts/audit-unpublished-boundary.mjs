import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { unpublishedVehicles } from '../src/data/unpublished-vehicles.js'
import { queuedImageHistory } from '../src/data/queued-image-history.js'

// A draft is only editorial data. Fail the release build if a future change
// accidentally makes an image-pending model discoverable or deliverable.
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const sitemapPath = join(dist, 'sitemap.xml')
if (!existsSync(sitemapPath)) throw Error('Build dist/sitemap.xml before auditing unpublished models')
const sitemap = readFileSync(sitemapPath, 'utf8')
const assetDir = join(dist, 'assets')
const bundles = existsSync(assetDir)
  ? readdirSync(assetDir).filter(file => file.endsWith('.js')).map(file => readFileSync(join(assetDir, file), 'utf8'))
  : []

const slugs = new Set()
const imageJobs = new Set()
if (unpublishedVehicles.length !== 18) throw Error('Staged model count changed without an editorial release review')
const handoff = readFileSync(join(root, 'drafts/image-prompts/all-18-models.md'), 'utf8')
const originalBrief = readFileSync(join(root, 'drafts/image-prompts/five-models.md'), 'utf8')
if (!handoff.includes(originalBrief)) throw Error('Original sixteen image prompts are missing from consolidated handoff')
const originalFiles = [...originalBrief.matchAll(/^## .*?｜([^\n]+)$/gm)].map(match => match[1])
if (originalFiles.length !== 16 || originalFiles.some((file, index) => file !== queuedImageHistory[index]?.filename)) {
  throw Error('The original sixteen image jobs changed identity')
}
for (const draft of unpublishedVehicles) {
  if (!/^[a-z0-9-]+$/.test(draft.slug) || slugs.has(draft.slug)) throw Error(`Invalid draft slug: ${draft.slug}`)
  slugs.add(draft.slug)
  if (draft.images.status !== 'missing' || !existsSync(join(root, 'drafts/models', `${draft.slug}.html`))) {
    throw Error(`Draft or image status needs editorial review: ${draft.slug}`)
  }
  if (draft.plannedRoute !== `/cars/${draft.slug}.html` || draft.images.plannedFiles?.length !== draft.images.count || draft.images.count !== draft.generations.length) {
    throw Error(`Incomplete release preparation: ${draft.slug}`)
  }
  for (const file of draft.images.plannedFiles) {
    if (imageJobs.has(file.filename) || !file.filename.startsWith(`${draft.slug}-`) || !draft.sources.includes(file.referenceURL) || !handoff.includes(file.filename)) {
      throw Error(`Duplicate or incomplete image job: ${draft.slug}/${file.filename}`)
    }
    imageJobs.add(file.filename)
    // Even after a candidate image arrives, it must stay in the editorial
    // directory. Vite copies public/ wholesale, irrespective of page links.
    for (const path of [join(root, 'public/images/cars', draft.slug, file.filename),
      join(dist, 'images/cars', draft.slug, file.filename)]) {
      if (existsSync(path)) throw Error(`Unapproved draft image entered build assets: ${draft.slug}/${file.filename}`)
    }
  }
  for (const file of [
    join(root, 'src/cars', `${draft.slug}.js`),
    join(root, 'cars', `${draft.slug}.html`),
    join(dist, 'cars', `${draft.slug}.html`),
    join(dist, 'drafts/models', `${draft.slug}.html`),
  ]) {
    if (existsSync(file)) throw Error(`Unpublished model entered public catalog/build: ${draft.slug}`)
  }
  if (sitemap.includes(`/cars/${draft.slug}.html`) || sitemap.includes(`/drafts/models/${draft.slug}.html`)) {
    throw Error(`Unpublished model entered sitemap: ${draft.slug}`)
  }
  if (bundles.some(bundle => bundle.includes(draft.uniqueQuestion))) {
    throw Error(`Unpublished editorial data entered browser bundle: ${draft.slug}`)
  }
}
if (imageJobs.size !== 42) throw Error(`Expected 42 unique image jobs; got ${imageJobs.size}`)
console.log(`Unpublished boundary checked: ${slugs.size} image-pending drafts and ${imageJobs.size} unique image jobs excluded from public catalog, bundles and sitemap`)
