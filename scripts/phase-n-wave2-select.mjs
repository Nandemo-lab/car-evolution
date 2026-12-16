import { readFile, stat, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { sitemapPaths } from './release-diff.mjs'

const origin = 'https://carvista.jp'
const officialHost = /(?:^|\.)(?:toyota\.jp|global\.toyota|honda\.co\.jp|global\.honda|nissan\.co\.jp|nissannews\.com|subaru\.jp|subaru\.co\.jp|suzuki\.co\.jp|daihatsu\.co\.jp|mazda\.co\.jp|newsroom\.mazda\.com|mitsubishi-motors\.(?:co\.jp|com))$/
const prefixFamilies = ['land-cruiser', 'corolla-cross', 'n-box', 'n-one', 'cx-5', 'cx-8', 'cr-v', 'e:hev']
const routeFile = (dist, path) => join(dist, path === '/' ? 'index.html' : path.endsWith('/') ? `${path.slice(1)}index.html` : path.slice(1))
const unique = values => [...new Set(values)]
const urls = html => [...html.matchAll(/\bhref\s*=\s*(["'])(.*?)\1/gi)].map(([, , href]) => {
  try { return new URL(href, origin) } catch { return null }
}).filter(Boolean)
const family = path => {
  const name = path.slice(1).replace(/\.html$/, '')
  return prefixFamilies.find(prefix => name.startsWith(prefix + '-')) ?? name.split('-')[0]
}
const mainContent = html => {
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? ''
  return main.replace(/<nav\b[\s\S]*?<\/nav>/gi, ' ')
    .replace(/<footer\b[\s\S]*?<\/footer>/gi, ' ')
    .replace(/<ul class="sources"[\s\S]*?<\/ul>/gi, ' ')
    .replace(/<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]*>/g, ' ').replace(/&[^;]+;/g, ' ').replace(/\s+/g, ' ').trim()
}

const canonicalPath = html => {
  const href = html.match(/<link\b[^>]*\brel=["']canonical["'][^>]*\bhref=["']([^"']+)["']|<link\b[^>]*\bhref=["']([^"']+)["'][^>]*\brel=["']canonical["']/i)
  if (!href) return null
  try {
    const url = new URL(href[1] ?? href[2], origin)
    return url.origin === origin ? url.pathname : null
  } catch { return null }
}

const internalHtmlPaths = (html, path) => unique(urls(html)
  .filter(url => url.origin === origin && (url.pathname === '/' || url.pathname.endsWith('.html') || url.pathname.endsWith('/')))
  .map(url => url.pathname === path ? null : url.pathname)
  .filter(Boolean))

const localImagePaths = html => unique([...html.matchAll(/<img\b[^>]*\bsrc=["'](\/[^"']+)["']/gi)]
  .map(([, src]) => {
    try { return new URL(src, origin).pathname } catch { return null }
  }).filter(Boolean))

export async function assertSelectionBoundary({ dist, path, html, candidateSet }) {
  if (canonicalPath(html) !== path) throw new Error(`${path}: exact self-canonical is required`)
  if (/name=["']robots["'][^>]+noindex|content=["'][^"']*noindex/i.test(html)) throw new Error(`${path}: noindex candidate`)
  const missingDependencies = internalHtmlPaths(html, path).filter(dependency => !candidateSet.has(dependency))
  if (missingDependencies.length) throw new Error(`${path}: missing internal dependency ${missingDependencies.slice(0, 5).join(', ')}`)
  for (const image of localImagePaths(html)) {
    try {
      if (!(await stat(join(dist, image.slice(1)))).isFile()) throw new Error('not a file')
    } catch { throw new Error(`${path}: missing local image ${image}`) }
  }
}

export function assessWave2Page(path, html, livePaths) {
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? ''
  const text = mainContent(html)
  const links = urls(main)
  const sources = unique(links.filter(url => officialHost.test(url.hostname)).map(url => url.href))
  const relatedLive = unique(links.filter(url => url.origin === origin && livePaths.has(url.pathname) && url.pathname !== path).map(url => url.pathname))
  const visibleImage = /<img\b[^>]*\bsrc=["']\/(?!assets\/logos)[^"']+["'][^>]*\balt=["'][^"']+["']/i.test(main)
  const officialPhoto = links.some(url => officialHost.test(url.hostname) && /写真|画像|photo/i.test(main.slice(Math.max(0, main.indexOf(url.href) - 120), main.indexOf(url.href) + 240)))
  const tableRows = (main.match(/<tr\b/gi) ?? []).length
  const purchaseTerms = (text.match(/購入|中古|見積|乗り換え|売却|現車|下取り|支払|費用|保有|燃費|駐車/g) ?? []).length
  const exactFacts = (text.match(/\d+(?:\.\d+)?\s*(?:mm|kg|km\/L|万円|人|年|L\b)/g) ?? []).length
  const actionable = /現車で|購入前|比較する表|同じ条件|確認する項目|見積書/.test(text)
  const decisionLinks = relatedLive.filter(p => /choose-two-vehicles|used-car-estimate|trade-in|parking-clearance|auto-loan|used-car-condition/.test(p)).length
  // Search intent is a path/topic proxy, not measured Google query volume.
  const intent = /used|vs|compare|grade|parking|family|fuel|cost|estimate|trade-in|loan|seats|budget|中古|比較/.test(path) ? 1 : 0
  const score = Math.min(sources.length, 8) * 7 + Math.min(text.length, 2400) / 120 +
    Math.min(tableRows, 10) * 1.3 + Math.min(purchaseTerms, 16) * 1.3 + Math.min(exactFacts, 20) * 0.8 +
    Math.min(relatedLive.length, 6) * 2 + Math.min(decisionLinks, 2) * 4 +
    (visibleImage ? 7 : officialPhoto ? 2 : 0) + (actionable ? 5 : 0) + intent * 4
  return { path, score: Number(score.toFixed(2)), family: family(path), signals: {
    officialSources: sources.length, substantiveCharacters: text.length, tableRows, exactFacts,
    purchaseTerms, relatedLivePages: relatedLive.length, decisionLinks,
    image: visibleImage ? 'local-image-asset' : officialPhoto ? 'official-photo-link' : 'no-image-evidence',
    actionable, searchIntentProxy: intent,
  } }
}

export async function selectWave2({ dist, liveXml, candidateXml, sourceCandidateSha, targetCount = 200 }) {
  if (!/^[0-9a-f]{40}$/.test(sourceCandidateSha)) throw new Error('full source SHA required')
  if (!Number.isInteger(targetCount) || targetCount < 150 || targetCount > 250) throw new Error('second wave requires 150-250 pages')
  const live = sitemapPaths(liveXml)
  const candidates = sitemapPaths(candidateXml)
  if (live.length !== 261 || new Set(live).size !== 261) throw new Error('261-URL production baseline required')
  if (live.some(path => !candidates.includes(path))) throw new Error('candidate omits an existing production URL')
  const liveSet = new Set(live)
  const candidateSet = new Set(candidates)
  const previousSelection = JSON.parse(await readFile(new URL('../docs/operations/phase-n-staged-urls.json', import.meta.url), 'utf8'))
  if (previousSelection.selected.some(({ path }) => !liveSet.has(path))) throw new Error('first stage selection is not live')
  const rows = []
  for (const path of candidates) {
    if (liveSet.has(path)) continue
    const html = await readFile(routeFile(dist, path), 'utf8')
    await assertSelectionBoundary({ dist, path, html, candidateSet })
    const row = assessWave2Page(path, html, liveSet)
    if (row.signals.officialSources < 1 || row.signals.substantiveCharacters < 450 || row.signals.purchaseTerms < 2 ||
        row.signals.image === 'no-image-evidence') continue
    rows.push(row)
  }
  rows.sort((a, b) => b.score - a.score || a.path.localeCompare(b.path))
  const selected = []
  const counts = new Map()
  for (const row of rows) {
    if (selected.length === targetCount) break
    if ((counts.get(row.family) ?? 0) >= 20) continue
    selected.push(row)
    counts.set(row.family, (counts.get(row.family) ?? 0) + 1)
  }
  if (selected.length < targetCount) {
    const picked = new Set(selected.map(row => row.path))
    for (const row of rows) {
      if (selected.length === targetCount) break
      if (!picked.has(row.path)) selected.push(row)
    }
  }
  if (selected.length !== targetCount) throw new Error(`only ${selected.length} qualified candidates`)
  const selectedPaths = new Set(selected.map(row => row.path))
  return {
    version: 2, sourceCandidateSha, baselineUrlCount: 261, targetCount,
    policy: 'Official sources and substantive purchase decisions, existing-page links, image evidence, and per-model diversity. Search intent is a proxy, not measured volume.',
    candidateCount: candidates.length, eligibleCount: rows.length, deferredCount: candidates.length - live.length - targetCount,
    familyCounts: Object.fromEntries([...new Set(selected.map(row => row.family))].sort().map(name => [name, selected.filter(row => row.family === name).length])),
    selected: selected.map(({ family: group, ...row }) => row),
    deferred: candidates.filter(path => !liveSet.has(path) && !selectedPaths.has(path)),
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [livePath, candidatePath, dist, output, sha, count] = process.argv.slice(2)
  if (!livePath || !candidatePath || !dist || !output) throw new Error('usage: LIVE_XML CANDIDATE_XML DIST OUTPUT SOURCE_SHA [COUNT]')
  const result = await selectWave2({ dist, liveXml: await readFile(livePath, 'utf8'), candidateXml: await readFile(candidatePath, 'utf8'), sourceCandidateSha: sha, targetCount: count ? Number(count) : 200 })
  await writeFile(output, JSON.stringify(result, null, 2) + '\n')
  console.log(JSON.stringify({ sourceCandidateSha: sha, live: 261, selected: result.selected.length, deferred: result.deferredCount, families: result.familyCounts }))
}
