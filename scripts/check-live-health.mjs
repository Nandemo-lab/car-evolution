import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { canonicalLinks, inspectSitemap } from './site-integrity.mjs'

const fixedPaths = ['/', '/cars/voxy.html']
const minimumPublishedRoutes = 461
const incidentMarker = /<!-- carvista-health-paths:(\[[^\n]*\]) -->/

// Read the last confirmed production inventory, not development routes.
const safeHtmlPath = path => typeof path === 'string' && /^\/(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.html$/.test(path)
export function validateHealthBaseline(record) {
  if (!Number.isSafeInteger(record?.urlCount) || record.urlCount < minimumPublishedRoutes ||
      !/^[a-f0-9]{64}$/.test(record.publishedPathsSha256 ?? '') ||
      !/^[a-f0-9]{40}$/.test(record.sourceSha ?? '')) throw Error('Invalid confirmed production health inventory')
  const aliases = record.legacyRedirects ?? []
  if (!Array.isArray(aliases) || aliases.length > 20 || aliases.some(entry =>
    !safeHtmlPath(entry?.source) || !safeHtmlPath(entry?.target) || entry.source === entry.target || entry.status !== 308) ||
    new Set(aliases.map(entry => entry.source)).size !== aliases.length ||
    aliases.some(entry => aliases.some(other => other.source === entry.target))) throw Error('Invalid confirmed legacy redirects')
  return {urlCount:record.urlCount, publishedPathsSha256:record.publishedPathsSha256, legacyRedirects:aliases}
}
export async function loadHealthBaseline() {
  return validateHealthBaseline(JSON.parse(await readFile(new URL('../config/trend-affiliate-production.json', import.meta.url), 'utf8')))
}
const pathHash = paths => createHash('sha256').update([...paths].sort().join('\n')+'\n').digest('hex')


export function incidentPathsFromBody(body = '') {
  const raw = String(body).match(incidentMarker)?.[1]
  if (!raw) return []
  try {
    const paths = JSON.parse(raw)
    if (!Array.isArray(paths)) return []
    return [...new Set(paths.filter(path => typeof path === 'string' &&
      /^\/(?:[a-z0-9._-]+\/)*[a-z0-9._-]*$/i.test(path) &&
      !path.split('/').includes('..') && !path.includes('//')))].slice(0, 20)
  } catch { return [] }
}

export function dailySample(paths, date = new Date()) {
  const candidates = [...paths].filter(path => !fixedPaths.includes(path))
  if (!candidates.length) return []
  const day = Math.floor(date.getTime() / 86400000)
  // Spread the samples across the sitemap, shifting each day without randomness.
  return [...new Set([0, 1, 2, 3].map(slot => candidates[(day + Math.floor(slot * candidates.length / 4)) % candidates.length]))]
}

export function healthIncidentBody(report, runUrl) {
  const errors = Array.isArray(report?.errors) ? report.errors : []
  const paths = (Array.isArray(report?.checkedPaths) ? report.checkedPaths : [])
    .filter(path => errors.some(error => error.startsWith(`${path}: `)))
  const marker = `<!-- carvista-health-paths:${JSON.stringify([...new Set(paths)].slice(0, 20))} -->`
  const details = errors.slice(0, 8).map(error => `- ${String(error).replace(/[\r\n`]/g, ' ').slice(0, 240)}`)
  const categories = new Set(errors.map(error => {
    if (/\/sitemap\.xml: (invalid sitemap|confirmed path|published route count)/.test(error)) return 'サイトマップの内容と公開済みURLを確認する'
    if (/legacy redirect/.test(error)) return '旧URLの恒久転送先とsitemapの掲載範囲を確認する'
    if (/canonical missing|noindex/.test(error)) return '該当ページのcanonical・robots・配信ヘッダーを確認する'
    if (/HTTP \d{3}/.test(error)) return '該当URLのHTTP応答と直近の配信差分を確認する'
    return '接続・DNS・配信サービスの状態を確認する'
  }))
  return [
    '公開HTMLとサイトマップの読み取り検査で障害を検出しました。広告・計測リンクは開いていません。',
    `実行記録: ${runUrl}`,
    '',
    '検出箇所:',
    ...(details.length ? details : ['- 詳細レポートを取得できませんでした。実行ログを確認してください。']),
    '',
    '原因の切り分け:',
    ...[...categories].map(item => `- ${item}`),
    '',
    '復旧確認: 原因への対応後、同じURLとサイトマップを再検査してください。正常時の次回実行でこのIssueを閉じます。公開版の切り戻しやDNS操作は承認済み手順に従ってください。',
    'このIssueが開いている間は同じ障害通知を重複作成しません。',
    marker,
  ].join('\n')
}

export async function checkLiveHealth(fetcher = fetch, origin = 'https://carvista.jp', date = new Date(), incidentPaths = [], onResponse = () => {}, baseline = null) {
  const errors = []
  const checkedPaths = []
  const aliases = baseline?.legacyRedirects ?? []
  const aliasPaths = new Set(aliases.map(entry => entry.source))
  const check = async path => {
    checkedPaths.push(path)
    try {
      // Fetch HTML only. No JavaScript, analytics events, ads, or affiliate URLs are invoked.
      const response = await fetcher(new URL(path, origin), { signal: AbortSignal.timeout(15000), redirect: 'error' })
      onResponse(path, response)
      if (response.status !== 200) { errors.push(`${path}: HTTP ${response.status}`); return null }
      const body = await response.text()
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
  if (sitemapPaths && baseline) {
    if (sitemapPaths.size !== baseline.urlCount || pathHash(sitemapPaths) !== baseline.publishedPathsSha256)
      errors.push('/sitemap.xml: confirmed path inventory mismatch (count or exact SHA-256)')
  }
  // Read the exact Location header, never follow the redirect or load page scripts/ads.
  for (const {source,target,status} of aliases) {
    checkedPaths.push(source)
    if (sitemapPaths && (sitemapPaths.has(source) || !sitemapPaths.has(target)))
      errors.push(`${source}: legacy redirect must be excluded and target present in sitemap`)
    try {
      const response = await fetcher(new URL(source, origin), {signal:AbortSignal.timeout(15000), redirect:'manual'})
      onResponse(source,response)
      if (response.status !== status) errors.push(`${source}: HTTP ${response.status} (legacy redirect expected ${status})`)
      else {
        const location = response.headers?.get?.('location')
        if (!location || new URL(location, origin).href !== new URL(target, origin).href)
          errors.push(`${source}: legacy redirect destination mismatch`)
      }
    } catch (error) { errors.push(`${source}: ${error.message}`) }
  }
  if (sitemapPaths) {
    const extra = incidentPaths.filter(path => path === '/sitemap.xml' || sitemapPaths.has(path))
    // A weekly full pass catches isolated 404s that the four-page daily sample can miss.
    // Bound concurrent requests so a large sitemap cannot create a traffic spike.
    const candidates = date.getUTCDay() === 0 ? [...sitemapPaths] : dailySample(sitemapPaths, date)
    const paths = [...new Set([...candidates, ...extra])].filter(path => !checkedPaths.includes(path))
    for (let index = 0; index < paths.length; index += 8) {
      await Promise.all(paths.slice(index, index + 8).map(check))
    }
    for (const path of incidentPaths.filter(path => path !== '/sitemap.xml' && !sitemapPaths.has(path) && !aliasPaths.has(path))) {
      errors.push(`${path}: previously failed URL absent from current sitemap`)
    }
  }
  return { origin, checkedPaths, errors, observedSitemapRoutes: sitemapPaths?.size ?? null }
}

function safeHeader(value, pattern) {
  return value && pattern.test(value) ? value : null
}
function initial404Incident(path, response, attempt) {
  return {
    path, firstStatus: 404, firstSeenAtUtc: new Date().toISOString(), attempt,
    headers: {
      date: safeHeader(response.headers?.get?.('date'), /^[A-Za-z0-9, :]{1,64}$/),
      cfRay: safeHeader(response.headers?.get?.('cf-ray'), /^[A-Za-z0-9-]{1,128}$/),
      cfCacheStatus: safeHeader(response.headers?.get?.('cf-cache-status'), /^[A-Za-z-]{1,32}$/),
      age: safeHeader(response.headers?.get?.('age'), /^[0-9]{1,10}$/),
    },
    finalStatus: null,
  }
}
export async function checkLiveHealthWithRetries(fetcher = fetch, origin = 'https://carvista.jp',
  date = new Date(), pause = () => new Promise(done => setTimeout(done, 3000)),
  minRoutes = minimumPublishedRoutes, baseline = null) {
  const attempts = date.getUTCDay() === 0 ? 1 : 3
  const first404s = new Map()
  const finalStatuses = new Map()
  let result
  for (let attempt = 1; attempt <= attempts; attempt++) {
    result = await checkLiveHealth(fetcher, origin, date, [], (path, response) => {
      finalStatuses.set(path, response.status)
      if (response.status === 404 && !first404s.has(path))
        first404s.set(path, initial404Incident(path, response, attempt))
    }, baseline)
    if (result.observedSitemapRoutes !== null && result.observedSitemapRoutes < minRoutes)
      result.errors.push('/sitemap.xml: published route count ' + result.observedSitemapRoutes +
        ' below frozen minimum ' + minRoutes)
    if (!result.errors.length) break
    if (attempt < attempts) await pause()
  }
  result.initial404s = [...first404s.values()].map(incident => ({
    ...incident, finalStatus: finalStatuses.get(incident.path) ?? null,
  }))
  for (const incident of result.initial404s) {
    if (!result.errors.includes(incident.path + ': HTTP 404'))
      result.errors.push(incident.path + ': initial HTTP 404 before retry')
  }
  return result
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const baseline = await loadHealthBaseline()
  const result = await checkLiveHealthWithRetries(fetch, 'https://carvista.jp', new Date(), undefined, baseline.urlCount, baseline)
  console.log(JSON.stringify(result))
  if (process.env.HEALTH_REPORT_PATH) await writeFile(process.env.HEALTH_REPORT_PATH, JSON.stringify(result))
  if (result.errors.length) process.exitCode = 1
}
