import { readFile, readdir, access } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import { canonicalLinks, comparisonSpecLinkFailure, inspectSitemap, pathForLocalLink, staticFragmentFailure, toolSpecLinkFailure } from './site-integrity.mjs'
import { inspectPublicImageReferences, publicImageReferencePaths } from './image-reference-policy.mjs'
import { verifiedVehicleRows } from '../src/verified-vehicle-filter.js'

const root = fileURLToPath(new URL('../', import.meta.url))
const dist = join(root, 'dist')
const origin = 'https://carvista.jp'
const live = process.argv.includes('--live')

const sitemapXml = await readFile(join(dist, 'sitemap.xml'), 'utf8')
const sitemapUrls = [...sitemapXml.matchAll(/<loc>([^<]*)<\/loc>/g)].map(match => match[1])
const sitemapIntegrity = inspectSitemap(sitemapXml, origin)
const sitemapPaths = sitemapIntegrity.paths
const trustPaths = new Set(['/about.html', '/contact.html', '/editorial-policy.html', '/privacy.html'])
const failures = [...sitemapIntegrity.failures]
const warnings = []
const pages = []
const publishedKeys = live ? null : new Set(verifiedVehicleRows(await Promise.all(
  (await readdir(join(root, 'src/cars'))).filter(name => name.endsWith('.js'))
    .map(async name => ({ ...(await import(`../src/cars/${name}`)).default, slug: name.slice(0, -3) }))
)).map(row => row.key))
const imageRegistry = new Map((await Promise.all([
  readFile(join(root, 'docs/product/vehicle-image-verification-registry.tsv'), 'utf8'),
  readFile(join(root, 'docs/product/top-reviewed-image-verification.tsv'), 'utf8'),
])).flatMap(content => content.trimEnd().split(/\r?\n/).slice(1))
  .map(row => { const cells = row.split('\t'); return [cells[0], cells[3]] }))
// Separate illustrative hero lineage; existing verification registry is intact.
const studioProfile=JSON.parse(await readFile(join(root,'docs/operations/vehicle-hero-framing-20261223.json'),'utf8'))
const studioRegistry=new Map()
const revisedStudioPaths = new Map([['n-box','n-box-r2'],['spacia','spacia-r2']])
for (const [slug, profile] of Object.entries(studioProfile.vehicles)) {
  if (slug === 'voxy') continue // unchanged original, checked by the legacy registry
  const expected='/images/hero-studio-20261223/'+(revisedStudioPaths.get(slug) || slug)+'.webp'
  if (!/^[a-z0-9-]+$/.test(slug) || profile.image!==expected || profile.image===profile.originalImage ||
      !/^[a-f0-9]{64}$/.test(profile.sha256) || studioRegistry.has(profile.image)) {
    failures.push({type:'invalid-dedicated-studio-profile',slug})
    continue
  }
  try {
    const bytes = live
      ? await (async()=>{const response=await fetch(origin+expected,{redirect:'manual'});if(!response.ok)throw Error('HTTP '+response.status);return Buffer.from(await response.arrayBuffer())})()
      : await readFile(join(dist, expected.slice(1)))
    if(createHash('sha256').update(bytes).digest('hex')!==profile.sha256)throw Error('hash mismatch')
    studioRegistry.set(profile.image,'/cars/'+slug+'.html')
  } catch (error) {
    failures.push({type:'studio-profile-asset-invalid',slug,message:error.message})
  }
}
if(studioRegistry.size!==42)failures.push({type:'dedicated-studio-registry-count',count:studioRegistry.size})


const fileForPath = pathname => join(dist, pathname === '/' ? 'index.html' : pathname.replace(/^\//, ''))
const getHtml = async pathname => {
  if (!live) return readFile(fileForPath(pathname), 'utf8')
  const response = await fetch(`${origin}${pathname}`, { redirect: 'manual' })
  if (response.status !== 200) failures.push({ type: 'http', page: pathname, status: response.status, location: response.headers.get('location') })
  return response.text()
}
const attrs = (tag) => Object.fromEntries([...tag.matchAll(/([\w:-]+)=(?:"([^"]*)"|'([^']*)')/g)].map(match => [match[1], match[2] ?? match[3] ?? '']))
const exists = async path => {
  try { await access(path); return true } catch { return false }
}
const visibleHtml = html => html
  .replace(/<!--[\s\S]*?-->/g, '')
  .replace(/<script[\s\S]*?<\/script>/gi, '')
  .replace(/<style[\s\S]*?<\/style>/gi, '')
const visibleText = html => visibleHtml(html)
  .replace(/<[^>]+>/g, ' ')
  .replace(/&(?:nbsp|#160);/gi, ' ')
  .replace(/&(?:amp|#38);/gi, '&')
  .replace(/\s+/g, ' ')
  .trim()
const unresolvedTokenPattern = /\bundefined\b|\bnull\b|\bNaN\b|\[object Object\]|\$\{[^}]+\}|\{\{[^}]+\}\}|<%[\s\S]*?%>/i
const invalidDisplayPattern = /\bundefined\b|\bnull\b|\bNaN\b|\[object Object\]|\$\{[^}]+\}|\{\{[^}]+\}\}|<%[\s\S]*?%>|\b(?:lorem ipsum|TBD|TODO|PLACEHOLDER)\b/i

const htmlByPath = new Map()
for (const url of sitemapUrls) {
  let parsed
  try { parsed = new URL(url) } catch { continue }
  if (parsed.origin !== origin || !sitemapPaths.has(parsed.pathname)) continue
  const pathname = parsed.pathname
  const html = await getHtml(pathname)
  htmlByPath.set(pathname, html)
}

for (const [pathname, html] of htmlByPath) {
  failures.push(...inspectPublicImageReferences(html, pathname, imageRegistry,studioRegistry))
  if (!live) {
    for (const asset of publicImageReferencePaths(html, pathname)) {
      if (!await exists(join(dist, asset.replace(/^\//, '')))) {
        failures.push({ type: 'image-reference-missing', page: pathname, asset })
      }
    }
  }
  const expectedCanonical = `${origin}${pathname}`
  const canonicals = canonicalLinks(html)
  if (canonicals.length !== 1 || canonicals[0] !== expectedCanonical) failures.push({ type: 'canonical', page: pathname, expected: expectedCanonical, actual: canonicals })
  if ((html.match(/<h1\b/gi) || []).length !== 1) failures.push({ type: 'h1-count', page: pathname, count: (html.match(/<h1\b/gi) || []).length })
  if (/<meta\s+name="robots"[^>]*noindex/i.test(html)) failures.push({ type: 'noindex', page: pathname })
  const renderedHtml = visibleHtml(html)
  const renderedText = visibleText(html)
  if (unresolvedTokenPattern.test(renderedHtml) || invalidDisplayPattern.test(renderedText)) failures.push({ type: 'render-token', page: pathname })
  if (!/<meta\s+property="og:title"/i.test(html) || !/<meta\s+property="og:image"/i.test(html)) failures.push({ type: 'ogp', page: pathname })

  const jsonLd = [...html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)]
  if (!jsonLd.length) failures.push({ type: 'jsonld-missing', page: pathname })
  for (const [, json] of jsonLd) {
    try { JSON.parse(json) } catch (error) { failures.push({ type: 'jsonld-invalid', page: pathname, error: error.message }) }
  }

  const imageTags = [...html.matchAll(/<img\b[^>]*>/gi)].map(match => attrs(match[0]))
  for (const image of imageTags) {
    if (!Object.hasOwn(image, 'alt')) failures.push({ type: 'alt-missing', page: pathname, src: image.src })
    if (/^(?:undefined|null)$/i.test(image.alt ?? '')) failures.push({ type: 'alt-invalid', page: pathname, src: image.src, alt: image.alt })
    if (image.src?.startsWith('/')) {
      const target = pathForLocalLink(pathname, image.src)
      if (!target) { failures.push({ type: 'image-url-invalid', page: pathname, src: image.src }); continue }
      const imagePath = join(dist, target.replace(/^\//, ''))
      if (!await exists(imagePath)) failures.push({ type: 'image-missing', page: pathname, src: image.src })
    }
  }

  const links = [...html.matchAll(/<a\b[^>]*>/gi)].map(match => attrs(match[0])).filter(link => link.href)
  for (const link of links) {
    const href = link.href
    if (publishedKeys) {
      for (const issue of [toolSpecLinkFailure(href, publishedKeys), comparisonSpecLinkFailure(href, publishedKeys)]) {
        if (issue) failures.push({ ...issue, page: pathname })
      }
    }
    if (/^(?:https?:|mailto:|tel:|javascript:)/i.test(href)) continue
    if (href.startsWith('#')) {
      const issue = staticFragmentFailure(html, href)
      if (issue) failures.push({ ...issue, page: pathname, href, target: pathname })
      continue
    }
    const target = pathForLocalLink(pathname, href)
    if (!target) { failures.push({ type: 'internal-link-invalid', page: pathname, href }); continue }
    if (!sitemapPaths.has(target) && !['/favicon.ico', '/favicon.png', '/apple-touch-icon.png', '/site.webmanifest'].includes(target)) {
      failures.push({ type: 'internal-target-outside-sitemap', page: pathname, href, target })
    }
    if (htmlByPath.has(target)) {
      const issue = staticFragmentFailure(htmlByPath.get(target), href)
      if (issue) failures.push({ ...issue, page: pathname, href, target })
    }
  }

  const isContent = pathname !== '/' && !trustPaths.has(pathname)
  if (isContent) {
    const headings = [...renderedHtml.matchAll(/<h([1-4])\b([^>]*)>([\s\S]*?)<\/h\1>/gi)].map(match => ({ attrs: match[2], text: visibleText(match[3]) }))
    const emptyDynamicIds = /\bid="(?:detail-title|facelift-dialog-title)"/
    if (!headings.length || headings.some(heading => (!heading.text && !emptyDynamicIds.test(heading.attrs)) || invalidDisplayPattern.test(heading.text))) failures.push({ type: 'heading-display-value', page: pathname, headings })
    const generationCards = [...renderedHtml.matchAll(/<article\s+class="static-generation-card"[^>]*>([\s\S]*?)<\/article>/gi)].map(match => match[1])
    for (const card of generationCards) {
      const cardText = visibleText(card)
      const model = card.match(/<h3\b[^>]*>([\s\S]*?)<\/h3>/i)?.[1]
      if (!model || invalidDisplayPattern.test(cardText) || !/\b(?:19|20)\d{2}\b|\u767a\u58f2\u4e88\u5b9a/.test(cardText) || !/主な型式：/.test(cardText)) {
        failures.push({ type: 'generation-display-value', page: pathname, value: cardText })
      }
    }
  }
  const externalLinks = [...html.matchAll(/<a\b[^>]*href="(https?:\/\/[^"]+)"/gi)].map(match => match[1])
  if (isContent && externalLinks.length === 0) failures.push({ type: 'source-missing', page: pathname })
  if (isContent && !/FAST ANSWER|最短結論|最短の見分け方|先に結論|先に確認すること|class="(?:facelift|comparison|guide)-answer"/.test(html)) {
    warnings.push({ type: 'answer-label-missing', page: pathname })
  }
  pages.push({ pathname, images: imageTags.length, links: links.length, sources: externalLinks.length })
}

const holdAsset = '/images/cars/serena/c26-2013-post-facelift-20x-v1.png'
for (const [pathname, html] of htmlByPath) {
  if (html.includes(holdAsset)) failures.push({ type: 'hold-asset-published', page: pathname, asset: holdAsset })
}

const report = {
  mode: live ? 'live' : 'dist',
  auditedUrls: sitemapUrls.length,
  contentUrls: pages.filter(page => page.pathname !== '/' && !trustPaths.has(page.pathname)).length,
  totalImages: pages.reduce((sum, page) => sum + page.images, 0),
  totalLinks: pages.reduce((sum, page) => sum + page.links, 0),
  failures,
  warnings,
}
console.log(JSON.stringify(report, null, 2))
if (failures.length) process.exitCode = 1
