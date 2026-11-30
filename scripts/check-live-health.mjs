import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { canonicalLinks, inspectSitemap } from './site-integrity.mjs'

const fixedPaths = ['/', '/cars/voxy.html']

export function dailySample(paths, date = new Date()) {
  const candidates = [...paths].filter(path => !fixedPaths.includes(path))
  if (!candidates.length) return []
  const day = Math.floor(date.getTime() / 86400000)
  // Spread the samples across the sitemap, shifting each day without randomness.
  return [...new Set([0, 1, 2, 3].map(slot => candidates[(day + Math.floor(slot * candidates.length / 4)) % candidates.length]))]
}

export async function checkLiveHealth(fetcher = fetch, origin = 'https://carvista.jp', date = new Date()) {
  const errors = []
  const checkedPaths = []
  const check = async path => {
    checkedPaths.push(path)
    try {
      // Fetch HTML only. No JavaScript, analytics events, ads, or affiliate URLs are invoked.
      const response = await fetcher(new URL(path, origin), { signal: AbortSignal.timeout(15000), redirect: 'error' })
      const body = await response.text()
      if (response.status !== 200) { errors.push(`${path}: HTTP ${response.status}`); return null }
      if (path.endsWith('.xml')) {
        const integrity = inspectSitemap(body, origin)
        if (!/<urlset\b/.test(body) || integrity.failures.length) errors.push(`${path}: invalid sitemap`)
        return integrity.failures.length ? null : integrity.paths
      } else {
        const canonical = new URL(path, origin).href
        if (canonicalLinks(body).length !== 1 || canonicalLinks(body)[0] !== canonical) errors.push(`${path}: canonical missing`)
        const robotsMeta = [...body.matchAll(/<meta\b[^>]*>/gi)].some(([tag]) =>
          /\bname\s*=\s*["']robots["']/i.test(tag) && /\bcontent\s*=\s*["'][^"']*noindex/i.test(tag))
        if (robotsMeta || /\bnoindex\b/i.test(response.headers?.get?.('x-robots-tag') || '')) errors.push(`${path}: noindex`)
      }
    } catch (error) {
      errors.push(`${path}: ${error.message}`)
    }
    return null
  }
  for (const path of fixedPaths) await check(path)
  const sitemapPaths = await check('/sitemap.xml')
  if (sitemapPaths) for (const path of dailySample(sitemapPaths, date)) await check(path)
  return { origin, checkedPaths, errors }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let result
  for (let attempt = 0; attempt < 3; attempt++) {
    result = await checkLiveHealth()
    if (!result.errors.length) break
    if (attempt < 2) await new Promise(done => setTimeout(done, 3000))
  }
  console.log(JSON.stringify(result))
  if (result.errors.length) process.exitCode = 1
}
