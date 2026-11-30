import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const site = 'https://carvista.jp'

export function sitemapPaths(xml) {
  const urls = [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map(([, raw]) => raw.trim())
  if (!urls.length) throw new Error('sitemap has no URLs')
  const paths = urls.map(raw => {
    const url = new URL(raw)
    if (url.origin !== site || url.search || url.hash || url.href !== new URL(url.pathname, site).href) {
      throw new Error(`unexpected sitemap URL: ${raw}`)
    }
    return url.pathname
  })
  if (new Set(paths).size !== paths.length) throw new Error('duplicate sitemap URL')
  return paths
}

export function compareSitemaps(before, candidate) {
  const oldPaths = sitemapPaths(before)
  const candidatePaths = sitemapPaths(candidate)
  const oldSet = new Set(oldPaths)
  const candidateSet = new Set(candidatePaths)
  const added = candidatePaths.filter(path => !oldSet.has(path))
  const removed = oldPaths.filter(path => !candidateSet.has(path))
  if (candidatePaths.some(path => path.includes('/drafts/') || path.includes('/unpublished/'))) {
    throw new Error('image-pending draft leaked into release sitemap')
  }
  if (removed.length) throw new Error(`candidate removes ${removed.length} production URLs: ${removed.join(', ')}`)
  return {
    previousUrlCount: oldPaths.length,
    candidateUrlCount: candidatePaths.length,
    newUrlCount: added.length,
    indexingQueue: added.map(path => new URL(path, site).href),
    removed,
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const beforeFile = process.argv[2]
  const candidateFile = process.argv[3]
  const outputDir = process.argv[4]
  if (!beforeFile || !candidateFile || !outputDir) throw new Error('usage: node scripts/release-diff.mjs BEFORE_SITEMAP CANDIDATE_SITEMAP OUTPUT_DIR')
  const report = compareSitemaps(await readFile(beforeFile, 'utf8'), await readFile(candidateFile, 'utf8'))
  await mkdir(outputDir, { recursive: true })
  await writeFile(resolve(outputDir, 'release-diff.json'), JSON.stringify(report, null, 2) + '\n')
  await writeFile(resolve(outputDir, 'new-indexing-urls.txt'), report.indexingQueue.join('\n') + (report.indexingQueue.length ? '\n' : ''))
  console.log(JSON.stringify({ previousUrlCount: report.previousUrlCount, candidateUrlCount: report.candidateUrlCount, newUrlCount: report.newUrlCount, removed: report.removed }))
}
