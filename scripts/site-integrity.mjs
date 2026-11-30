/** Build-artifact checks. Dynamic URLs and fragments share the canonical page path. */
export function inspectSitemap(xml, origin) {
  const urls = [...xml.matchAll(/<loc>([^<]*)<\/loc>/g)].map(match => match[1])
  const failures = []
  const paths = new Set()
  if (!urls.length) failures.push({ type: 'sitemap-empty' })
  for (const url of urls) {
    let parsed
    try { parsed = new URL(url) } catch { failures.push({ type: 'sitemap-url-invalid', url }); continue }
    if (parsed.origin !== origin || parsed.search || parsed.hash || !parsed.pathname.startsWith('/')) {
      failures.push({ type: 'sitemap-url-invalid', url }); continue
    }
    if (paths.has(parsed.pathname)) failures.push({ type: 'sitemap-duplicate', path: parsed.pathname })
    paths.add(parsed.pathname)
  }
  return { paths, failures }
}

export function canonicalLinks(html) {
  return [...html.matchAll(/<link\b[^>]*>/gi)]
    .map(match => match[0])
    .filter(tag => /\brel=["']canonical["']/i.test(tag))
    .map(tag => tag.match(/\bhref=["']([^"']+)["']/i)?.[1] ?? '')
}

export function pathForLocalLink(from, href) {
  try {
    const url = new URL(href.replaceAll('&amp;', '&'), `https://carvista.jp${from}`)
    if (url.origin !== 'https://carvista.jp') return null
    return url.pathname
  } catch { return null }
}
