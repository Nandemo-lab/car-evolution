// Public, read-only checks. A failed scheduled Action becomes a GitHub
// notification; never request credentials or follow affiliate tracking links.
export const sites = [
  { name: 'CarVista', origin: 'https://carvista.jp', minSitemapUrls: 111 },
  { name: '積立タイムマシン', origin: 'https://tsumitate-timemachine.com', minSitemapUrls: 98 },
  { name: '監督録', origin: 'https://www.kantokuroku.jp', minSitemapUrls: 199 },
]

const safeFetch = (url, fetcher) => fetcher(url, {
  method: 'GET', redirect: 'follow', signal: AbortSignal.timeout(12000),
  headers: { 'user-agent': 'Nandemo-lab-site-health/1.0' },
})

// Probe three stable sitemap locations rather than every page each day.
// Keep requests on the configured origin, never on user-controlled or ad URLs.
export function sampleSitemapPages(xml, origin) {
  const matches = [...xml.matchAll(/<loc>\s*(https:\/\/[^<]+)\s*<\/loc>/gi)]
  const paths = [...new Set(matches.map((match) => {
    try {
      const url = new URL(match[1].trim().replaceAll('&amp;', '&'))
      return url.origin === origin ? url.pathname : null
    } catch { return null }
  }).filter(Boolean))]
  const selected = [paths[0], paths[Math.floor(paths.length / 2)], paths.at(-1)]
  return { count: matches.length, urls: [...new Set(selected.filter(Boolean).map(path => new URL(path, origin).href))] }
}

export async function inspect(targets = sites, fetcher = fetch) {
  const results = []
  for (const { name, origin, minSitemapUrls } of targets) {
    const result = { name, origin, homepage: null, sitemapUrls: null, sampledPages: [], errors: [] }
    try {
      const response = await safeFetch(`${origin}/`, fetcher)
      result.homepage = response.status
      if (!response.ok) result.errors.push(`homepage HTTP ${response.status}`)
    } catch (error) { result.errors.push(`homepage ${error.name}`) }
    try {
      const response = await safeFetch(`${origin}/sitemap.xml`, fetcher)
      if (!response.ok) result.errors.push(`sitemap HTTP ${response.status}`)
      else {
        const body = await response.text()
        const sample = sampleSitemapPages(body, origin)
        result.sitemapUrls = sample.count
        if (result.sitemapUrls < minSitemapUrls) result.errors.push(`sitemap URLs ${result.sitemapUrls} < ${minSitemapUrls}`)
        for (const url of sample.urls) {
          if (url === `${origin}/`) continue // already checked as homepage
          try {
            const page = await safeFetch(url, fetcher)
            result.sampledPages.push({ url, status: page.status })
            if (!page.ok) result.errors.push(`sampled page ${new URL(url).pathname} HTTP ${page.status}`)
          } catch (error) { result.errors.push(`sampled page ${new URL(url).pathname} ${error.name}`) }
        }
      }
    } catch (error) { result.errors.push(`sitemap ${error.name}`) }
    results.push(result)
  }
  return results
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  const results = await inspect()
  console.log(JSON.stringify({ checkedAt: new Date().toISOString(), results }, null, 2))
  if (results.some(result => result.errors.length)) process.exitCode = 1
}
