import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { sitemapPaths } from './release-diff.mjs'
import { pathForLocalLink } from './site-integrity.mjs'

// Search engines and people need an HTML link to reach an editorial page.
// Sitemap entries and links created only after JavaScript runs do not count.
export function orphanPages(htmlByPath) {
  const known = new Set(htmlByPath.keys())
  const inbound = new Map([...known].map(path => [path, new Set()]))
  for (const [page, rawHtml] of htmlByPath) {
    const html = rawHtml.replace(/<!--[^]*?-->/g, '').replace(/<script\b[^]*?<\/script>/gi, '')
    for (const match of html.matchAll(/<a\b[^>]*\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')[^>]*>/gi)) {
      const target = pathForLocalLink(page, match[1] ?? match[2])
      if (target && target !== page && known.has(target)) inbound.get(target).add(page)
    }
  }
  return [...inbound].filter(([path, sources]) => path !== '/' && sources.size === 0).map(([path]) => path).sort()
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dist = resolve(fileURLToPath(new URL('../dist/', import.meta.url)))
  const paths = sitemapPaths(await readFile(resolve(dist, 'sitemap.xml'), 'utf8'))
  const pages = new Map(await Promise.all(paths.map(async path => [path,
    await readFile(resolve(dist, path === '/' ? 'index.html' : path.slice(1)), 'utf8')])))
  const orphans = orphanPages(pages)
  console.log(JSON.stringify({ pages: pages.size, orphans }, null, 2))
  if (orphans.length) process.exitCode = 1
}
