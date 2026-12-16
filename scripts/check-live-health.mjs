import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { writeFile } from 'node:fs/promises'
import { canonicalLinks, inspectSitemap } from './site-integrity.mjs'

const fixedPaths = ['/', '/cars/voxy.html']
const incidentMarker = /<!-- carvista-health-paths:(\[[^\n]*\]) -->/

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
    if (error.includes('/sitemap.xml: invalid sitemap')) return 'サイトマップの内容と公開済みURLを確認する'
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

export async function checkLiveHealth(fetcher = fetch, origin = 'https://carvista.jp', date = new Date(), incidentPaths = []) {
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
  if (sitemapPaths) {
    const extra = incidentPaths.filter(path => path === '/sitemap.xml' || sitemapPaths.has(path))
    // A weekly full pass catches isolated 404s that the four-page daily sample can miss.
    // Bound concurrent requests so a large sitemap cannot create a traffic spike.
    const candidates = date.getUTCDay() === 0 ? [...sitemapPaths] : dailySample(sitemapPaths, date)
    const paths = [...new Set([...candidates, ...extra])].filter(path => !checkedPaths.includes(path))
    for (let index = 0; index < paths.length; index += 8) {
      await Promise.all(paths.slice(index, index + 8).map(check))
    }
    for (const path of incidentPaths.filter(path => path !== '/sitemap.xml' && !sitemapPaths.has(path))) {
      errors.push(`${path}: previously failed URL absent from current sitemap`)
    }
  }
  return { origin, checkedPaths, errors }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let result
  // A full pass is expensive; the daily follow-up already rechecks failed URLs.
  const attempts = new Date().getUTCDay() === 0 ? 1 : 3
  for (let attempt = 0; attempt < attempts; attempt++) {
    result = await checkLiveHealth()
    if (!result.errors.length) break
    if (attempt + 1 < attempts) await new Promise(done => setTimeout(done, 3000))
  }
  console.log(JSON.stringify(result))
  if (process.env.HEALTH_REPORT_PATH) await writeFile(process.env.HEALTH_REPORT_PATH, JSON.stringify(result))
  if (result.errors.length) process.exitCode = 1
}
