import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const paths = ['/', '/cars/voxy.html', '/sitemap.xml']

export async function checkLiveHealth(fetcher = fetch, origin = 'https://carvista.jp') {
  const errors = []
  for (const path of paths) {
    try {
      // Fetch HTML only. No JavaScript, analytics events, ads, or affiliate URLs are invoked.
      const response = await fetcher(new URL(path, origin), { signal: AbortSignal.timeout(15000), redirect: 'error' })
      const body = await response.text()
      if (response.status !== 200) errors.push(`${path}: HTTP ${response.status}`)
      else if (path.endsWith('.xml')) {
        if (!/<urlset\b/.test(body) || !body.includes('<loc>https://carvista.jp/')) errors.push(`${path}: invalid sitemap`)
      } else {
        const canonical = new URL(path, 'https://carvista.jp').href
        if (!body.includes(`rel="canonical" href="${canonical}"`) && !body.includes(`href="${canonical}" rel="canonical"`)) {
          errors.push(`${path}: canonical missing`)
        }
        const robotsMeta = [...body.matchAll(/<meta\b[^>]*>/gi)].some(([tag]) =>
          /\bname\s*=\s*["']robots["']/i.test(tag) && /\bcontent\s*=\s*["'][^"']*noindex/i.test(tag))
        if (robotsMeta || /\bnoindex\b/i.test(response.headers?.get?.('x-robots-tag') || '')) errors.push(`${path}: noindex`)
      }
    } catch (error) {
      errors.push(`${path}: ${error.message}`)
    }
  }
  return { origin, checkedPaths: paths, errors }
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
