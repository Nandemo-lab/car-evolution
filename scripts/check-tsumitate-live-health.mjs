import { readFile, rename, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const manifestUrl = new URL('./tsumitate-live98-paths.json', import.meta.url)
const fixedPaths = ['/', '/guide/nisa-beginner', '/compare/orukan-vs-sp500']

function attr(tag, name) {
  const match = tag.match(new RegExp('\\b' + name + '\\s*=\\s*(["\\x27])([^"\\x27]*)\\1', 'i'))
  return match?.[2] ?? null
}
export function sitemapPaths(xml, origin) {
  if (!/<urlset\b/i.test(xml)) throw new Error('missing urlset')
  const locations = [...xml.matchAll(/<loc>([^<]+)<\/loc>/gi)].map(match => match[1].replace(/&amp;/g, '&'))
  const paths = locations.map(location => {
    const url = new URL(location)
    if (url.origin !== origin || url.search || url.hash) throw new Error('unexpected sitemap origin or query')
    return url.pathname
  })
  if (paths.length !== new Set(paths).size) throw new Error('duplicate sitemap path')
  return paths
}
export function selectPaths(paths, date, full = false) {
  if (full || date.getUTCDay() === 0) return paths
  const extra = paths.filter(path => !fixedPaths.includes(path))
  const day = Math.floor(date.getTime() / 86400000)
  const rotating = [0, 1, 2, 3, 4, 5].map(slot =>
    extra[(day + Math.floor(slot * extra.length / 6)) % extra.length])
  return [...new Set([...fixedPaths.filter(path => paths.includes(path)), ...rotating])]
}
function safeHeader(value, pattern) {
  return value && pattern.test(value) ? value : null
}
function first404Record(response, path) {
  return {
    path, firstStatus: 404, firstSeenAtUtc: new Date().toISOString(),
    headers: {
      date: safeHeader(response.headers.get('date'), /^[A-Za-z0-9, :]{1,64}$/),
      cfRay: safeHeader(response.headers.get('cf-ray'), /^[A-Za-z0-9-]{1,128}$/),
      cfCacheStatus: safeHeader(response.headers.get('cf-cache-status'), /^[A-Za-z-]{1,32}$/),
      age: safeHeader(response.headers.get('age'), /^[0-9]{1,10}$/),
    },
    retryStatus: null,
  }
}
async function get(fetcher, url, path, initial404s, errors) {
  let last
  let incident = null
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetcher(url, {
        redirect: 'manual', signal: AbortSignal.timeout(8000),
      })
      last = response
      if (attempt === 0 && response.status === 404) {
        incident = first404Record(response, path)
        initial404s.push(incident)
        errors.push(path + ': initial HTTP 404 before retry')
      }
      if (attempt === 1 && incident) incident.retryStatus = response.status
      if (response.status === 200 || attempt === 1) return response
    } catch (error) {
      last = error
      if (attempt === 1) throw error
    }
    await new Promise(done => setTimeout(done, 1000))
  }
  if (last instanceof Error) throw last
  return last
}
export async function checkSavingsPublicHealth(fetcher = fetch, manifest, date = new Date(), full = false, onProgress = async () => {}) {
  const errors = []
  const checkedPaths = []
  const initial404s = []
  const expected = manifest.paths
  const origin = manifest.origin
  if (expected.length !== manifest.expectedProductionRoutes || new Set(expected).size !== expected.length)
    throw new Error('invalid pinned route manifest')
  const selected = selectPaths(expected, date, full)
  let observed = []
  const snapshot = complete => ({
    origin, dateUtc: date.toISOString(), expectedRoutes: expected.length,
    observedSitemapRoutes: observed.length, mode: full || date.getUTCDay() === 0 ? 'full' : 'daily-sample',
    complete, passed: complete && errors.length === 0 && checkedPaths.length === selected.length,
    checkedPaths: [...checkedPaths].sort(), errors: [...errors].sort(),
    initial404s: initial404s.map(incident => ({ ...incident, headers: { ...incident.headers } })),
  })
  try {
    const response = await get(fetcher, origin + '/sitemap.xml', '/sitemap.xml', initial404s, errors)
    if (response.status !== 200) throw new Error('HTTP ' + response.status)
    if (!/xml/i.test(response.headers.get('content-type') || '')) throw new Error('non-XML content type')
    observed = sitemapPaths(await response.text(), origin)
    const missing = expected.filter(path => !observed.includes(path))
    const extra = observed.filter(path => !expected.includes(path))
    if (observed.length !== manifest.expectedProductionRoutes || missing.length || extra.length)
      errors.push('sitemap route scope changed: expected ' + expected.length + ', observed ' + observed.length +
        ', missing ' + missing.slice(0, 5).join(',') + ', extra ' + extra.slice(0, 5).join(','))
  } catch (error) {
    errors.push('sitemap: ' + String(error.message || error))
  }
  await onProgress(snapshot(false))
  for (let offset = 0; offset < selected.length; offset += 6) {
    await Promise.all(selected.slice(offset, offset + 6).map(async path => {
      checkedPaths.push(path)
      try {
        const response = await get(fetcher, origin + path, path, initial404s, errors)
        if (response.status !== 200) { errors.push(path + ': HTTP ' + response.status); return }
        if (!/text\/html/i.test(response.headers.get('content-type') || '')) {
          errors.push(path + ': non-HTML content type'); return
        }
        const html = await response.text()
        const canonicalTags = [...html.matchAll(/<link\b[^>]*>/gi)]
          .map(match => match[0]).filter(tag => attr(tag, 'rel')?.toLowerCase() === 'canonical')
        const canonical = canonicalTags.length === 1 ? attr(canonicalTags[0], 'href') : null
        if (canonicalTags.length !== 1 || !canonical ||
          new URL(canonical, origin).href !== new URL(path, origin).href)
          errors.push(path + ': canonical mismatch')
        const robotTags = [...html.matchAll(/<meta\b[^>]*>/gi)]
          .map(match => match[0]).filter(tag => attr(tag, 'name')?.toLowerCase() === 'robots')
        if (robotTags.some(tag => /\bnoindex\b/i.test(attr(tag, 'content') || '')) ||
          /\bnoindex\b/i.test(response.headers.get('x-robots-tag') || ''))
          errors.push(path + ': noindex')
      } catch (error) {
        errors.push(path + ': ' + String(error.message || error))
      }
    }))
    await onProgress(snapshot(false))
  }
  const result = snapshot(true)
  await onProgress(result)
  return result
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const manifest = JSON.parse(await readFile(manifestUrl, 'utf8'))
  const saveReport = async report => {
    if (!process.env.HEALTH_REPORT_PATH) return
    const target = process.env.HEALTH_REPORT_PATH
    await writeFile(target + '.tmp', JSON.stringify(report) + '\n')
    await rename(target + '.tmp', target)
  }
  const result = await checkSavingsPublicHealth(fetch, manifest, new Date(), process.argv.includes('--full'), saveReport)
  console.log(JSON.stringify(result))
  if (result.errors.length) process.exitCode = 1
}
