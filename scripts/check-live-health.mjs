import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { writeFile } from 'node:fs/promises'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { canonicalLinks, inspectSitemap } from './site-integrity.mjs'

const fixedPaths = ['/', '/cars/voxy.html']
const minimumPublishedRoutes = 1018
const incidentMarker = /<!-- carvista-health-paths:(\[[^\n]*\]) -->/
const safePath = path => typeof path === 'string' && /^\/(?:[a-z0-9._-]+\/)*[a-z0-9._-]*$/i.test(path) && !path.includes('//') && !path.split('/').some(part => part === '.' || part === '..')
const pathHash = paths => createHash('sha256').update([...paths].sort().join('\n')+'\n').digest('hex')

export function validateProductionHealthPin(pin) {
  assert.match(pin?.sourceSha ?? '', /^[a-f0-9]{40}$/)
  assert.match(pin?.releaseEvidence ?? '', /^https:\/\/github\.com\/Nandemo-lab\/car-evolution\/actions\/runs\/\d+$/)
  assert(Number.isSafeInteger(pin.urlCount) && pin.urlCount > 0)
  assert.match(pin?.publishedPathsSha256 ?? '', /^[a-f0-9]{64}$/)
  assert(Array.isArray(pin.held) && pin.held.every(safePath) && new Set(pin.held).size===pin.held.length)
  assert(Array.isArray(pin.redirects) && pin.redirects.every(row => safePath(row.path) && safePath(row.target) && row.path!==row.target && row.status===308))
  const aliases=new Set(pin.redirects.map(row => row.path))
  assert.equal(aliases.size,pin.redirects.length)
  assert(pin.held.every(path => !aliases.has(path)))
  return pin
}
export function loadProductionHealthPin() {
  return validateProductionHealthPin(JSON.parse(readFileSync(new URL('../config/carvista-live-health-production.json',import.meta.url),'utf8')))
}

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
    if (/\/sitemap\.xml: (invalid sitemap|published route count|published path hash|pinned )/.test(error)) return 'サイトマップの内容と公開済みURLの承認済み固定範囲を確認する'
    if (/pinned redirect|held URL/.test(error)) return '旧URLのリダイレクトと隔離URLの公開境界を確認する'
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

export async function checkLiveHealth(fetcher = fetch, origin = 'https://carvista.jp', date = new Date(), incidentPaths = [], onResponse = () => {}, pin = null) {
  const errors = []
  const checkedPaths = []
  if(pin) validateProductionHealthPin(pin)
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
  if (sitemapPaths) {
    if(pin){
      if(sitemapPaths.size!==pin.urlCount) errors.push(`/sitemap.xml: published route count ${sitemapPaths.size} differs from pinned ${pin.urlCount}`)
      if(pathHash(sitemapPaths)!==pin.publishedPathsSha256) errors.push('/sitemap.xml: published path hash differs from approved release')
      if(pin.held.some(path=>sitemapPaths.has(path))) errors.push('/sitemap.xml: pinned held URL appeared')
      if(pin.redirects.some(row=>sitemapPaths.has(row.path)||!sitemapPaths.has(row.target))) errors.push('/sitemap.xml: pinned redirect source/target inventory differs')
    }
    const extra = incidentPaths.filter(path => path === '/sitemap.xml' || sitemapPaths.has(path))
    // A weekly full pass catches isolated 404s that the four-page daily sample can miss.
    // Bound concurrent requests so a large sitemap cannot create a traffic spike.
    const candidates = date.getUTCDay() === 0 ? [...sitemapPaths] : dailySample(sitemapPaths, date)
    const paths = [...new Set([...candidates, ...extra])].filter(path => !checkedPaths.includes(path))
    for (let index = 0; index < paths.length; index += 8) {
      await Promise.all(paths.slice(index, index + 8).map(check))
    }
    const special=new Set(pin?[...pin.held,...pin.redirects.map(r=>r.path)]:[])
    for (const path of incidentPaths.filter(path => path !== '/sitemap.xml' && !sitemapPaths.has(path) && !special.has(path))) {
      errors.push(`${path}: previously failed URL absent from current sitemap`)
    }
  }
  // Independently verify redirects and absences; never follow an alias, send
  // an affiliate request, or treat an expected quarantine 404 as an incident.
  if(pin){
    const day=Math.floor(date.getTime()/86400000)
    const held=date.getUTCDay()===0?pin.held:pin.held.length?
      [...new Set([pin.held[day%pin.held.length],pin.held[(day+Math.floor(pin.held.length/2))%pin.held.length],...incidentPaths.filter(path=>pin.held.includes(path))])]:[]
    const checks=[...pin.redirects,...held.map(path=>({path,status:404}))]
    for(let i=0;i<checks.length;i+=8) await Promise.all(checks.slice(i,i+8).map(async row=>{
      checkedPaths.push(row.path)
      try{
        const response=await fetcher(new URL(row.path,origin),{signal:AbortSignal.timeout(15000),redirect:'manual'})
        if(row.status===308) onResponse(row.path,response)
        if(row.status===404){
          if(response.status!==404)errors.push(`${row.path}: held URL returned HTTP ${response.status}, expected 404`)
        }else{
          const location=response.headers?.get?.('location')
          if(response.status!==308 || !location || new URL(location,origin).href!==new URL(row.target,origin).href)
            errors.push(`${row.path}: pinned redirect expected 308 to ${row.target}, got HTTP ${response.status}`)
        }
      }catch(error){errors.push(`${row.path}: ${row.status===404?'held URL':'pinned redirect'} check failed (${error.name})`)}
    }))
  }
  return { origin, checkedPaths, errors, observedSitemapRoutes: sitemapPaths?.size ?? null,
    ...(pin?{sourceSha:pin.sourceSha,releaseEvidence:pin.releaseEvidence,observedPathsSha256:sitemapPaths?pathHash(sitemapPaths):null}:{}) }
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
  minRoutes = minimumPublishedRoutes, pin = null) {
  const attempts = date.getUTCDay() === 0 ? 1 : 3
  const first404s = new Map()
  const finalStatuses = new Map()
  let result
  for (let attempt = 1; attempt <= attempts; attempt++) {
    result = await checkLiveHealth(fetcher, origin, date, [], (path, response) => {
      finalStatuses.set(path, response.status)
      if (response.status === 404 && !first404s.has(path))
        first404s.set(path, initial404Incident(path, response, attempt))
    },pin)
    if (!pin && result.observedSitemapRoutes !== null && result.observedSitemapRoutes < minRoutes)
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
  const pin=loadProductionHealthPin()
  const result = await checkLiveHealthWithRetries(fetch, 'https://carvista.jp', new Date(), undefined, pin.urlCount, pin)
  console.log(JSON.stringify(result))
  if (process.env.HEALTH_REPORT_PATH) await writeFile(process.env.HEALTH_REPORT_PATH, JSON.stringify(result))
  if (result.errors.length) process.exitCode = 1
}

