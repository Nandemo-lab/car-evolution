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

// These tools can load without a grade, but a supplied grade must resolve to
// one exact, published comparison row. A path-only link audit cannot see this.
export function toolSpecLinkFailure(href, publishedKeys) {
  let url
  try { url = new URL(href.replaceAll('&amp;', '&'), 'https://carvista.jp/') }
  catch { return null }
  if (url.origin !== 'https://carvista.jp' ||
      !['/parking-clearance.html', '/used-car-estimate-compare.html', '/used-car-condition-checklist.html'].includes(url.pathname) ||
      !url.searchParams.has('spec')) return null
  const values = url.searchParams.getAll('spec')
  return values.length === 1 && publishedKeys.has(values[0]) ? null : { type: 'tool-spec-unpublished', href }
}

// Comparison links may use either the current compact `left=slug:index`
// parameters or the legacy split car/generation parameters.  When a grade is
// supplied it must resolve to the same published car and generation; otherwise
// the comparison UI silently falls back and the guide no longer compares the
// manufacturer grade stated in its text.
export function comparisonSpecLinkFailure(href, publishedKeys) {
  let url
  try { url = new URL(href.replaceAll('&amp;', '&'), 'https://carvista.jp/') }
  catch { return null }
  if (url.origin !== 'https://carvista.jp' || url.pathname !== '/choose-two-vehicles.html') return null

  for (const side of ['left', 'right']) {
    const gradeValues = url.searchParams.getAll(`${side}Grade`)
    if (!gradeValues.length) continue
    if (gradeValues.length !== 1) return { type: 'comparison-spec-unpublished', href, side }

    const compactValues = url.searchParams.getAll(side)
    const carValues = url.searchParams.getAll(`${side}Car`)
    const generationValues = url.searchParams.getAll(`${side}Generation`)
    let key
    if (compactValues.length === 1 && /^[-a-z0-9]+:\d+$/.test(compactValues[0])) {
      key = `${compactValues[0]}:${gradeValues[0]}`
    } else if (carValues.length === 1 && generationValues.length === 1 &&
      /^[-a-z0-9]+$/.test(carValues[0]) && /^\d+$/.test(generationValues[0])) {
      key = `${carValues[0]}:${generationValues[0]}:${gradeValues[0]}`
    }
    if (!key || !publishedKeys.has(key)) return { type: 'comparison-spec-unpublished', href, side }
  }
  return null
}

export function staticFragmentFailure(targetHtml, href) {
  const encoded = href.includes('#') ? href.slice(href.indexOf('#') + 1) : ''
  if (!encoded) return null
  let fragment
  try { fragment = decodeURIComponent(encoded) }
  catch { return { type: 'target-anchor-invalid', fragment: encoded } }
  const ids = new Set([...targetHtml.matchAll(/\sid=["']([^"']+)["']/g)].map(match => match[1]))
  return ids.has(fragment) ? null : { type: 'target-anchor-missing', fragment }
}
