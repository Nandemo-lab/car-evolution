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

export async function inspect(targets = sites, fetcher = fetch) {
  const results = []
  for (const { name, origin, minSitemapUrls } of targets) {
    const result = { name, origin, homepage: null, sitemapUrls: null, errors: [] }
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
        result.sitemapUrls = (body.match(/<loc>\s*https:\/\//g) ?? []).length
        if (result.sitemapUrls < minSitemapUrls) result.errors.push(`sitemap URLs ${result.sitemapUrls} < ${minSitemapUrls}`)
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
