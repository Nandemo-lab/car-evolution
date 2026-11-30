import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { unpublishedVehicles } from '../src/data/unpublished-vehicles.js'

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
for (const draft of unpublishedVehicles) {
  if (!/^[a-z0-9-]+$/.test(draft.slug) || slugs.has(draft.slug)) throw Error(`Invalid draft slug: ${draft.slug}`)
  slugs.add(draft.slug)
  if (draft.images.status !== 'missing' || !existsSync(join(root, 'drafts/models', `${draft.slug}.html`))) {
    throw Error(`Draft or image status needs editorial review: ${draft.slug}`)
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
console.log(`Unpublished boundary checked: ${slugs.size} image-pending vehicle drafts excluded from public catalog, bundles and sitemap`)
