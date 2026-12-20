// Read-only QA transport. No real affiliate/analytics requests, including
// on live-page audits. First-party redirects fail closed to prevent crossing
// an origin after interception. The official HTML/tag is never changed.
export function validateQaOrigin(origin) {
  const url = new URL(origin)
  if (url.origin !== origin || url.username || url.password ||
      !(origin === 'https://carvista.jp' || /^http:\/\/127\.0\.0\.1:\d+$/.test(origin)))
    throw new Error('QA origin must be the exact published origin or loopback preview')
  return origin
}
export function qaNetworkAction(origin, url, method, type) {
  try {
    const u = new URL(url)
    if (!['GET', 'HEAD'].includes(method) || u.username || u.password) return 'deny'
    if (u.origin === origin) return 'first-party'
    if (u.protocol !== 'https:' || u.port) return 'deny'
    if (/^www\d+\.a8\.net$/.test(u.hostname) && u.pathname === '/0.gif' && type === 'image') return 'pixel'
    if (u.hostname === 'www.googletagmanager.com' && type === 'script') return 'script'
    if (u.hostname === 'static.cloudflareinsights.com' && type === 'script' && /^\/beacon\.min\.js(?:\/[A-Za-z0-9_-]+)?$/.test(u.pathname)) return 'script'
    return 'deny'
  } catch { return 'deny' }
}
export async function installQaNetworkGuard(context, origin) {
  validateQaOrigin(origin)
  const stats = { firstParty: 0, mockedPixel: 0, mockedScript: 0, denied: 0, deniedRedirect: 0, fetchFailure: 0 }
  if (typeof context.routeWebSocket !== 'function') throw new Error('QA requires WebSocket interception support')
  await context.routeWebSocket('**/*', ws => { stats.denied++; ws.close() })
  await context.route('**/*', async route => {
    const req = route.request()
    const action = qaNetworkAction(origin, req.url(), req.method(), req.resourceType())
    if (action === 'pixel') {
      stats.mockedPixel++
      return route.fulfill({status: 200, contentType: 'image/gif', body: Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64')})
    }
    if (action === 'script') {
      stats.mockedScript++
      return route.fulfill({status: 200, contentType: 'application/javascript', body: ''})
    }
    if (action === 'first-party') {
      let response
      try { response = await route.fetch({maxRedirects: 0, maxRetries: 0}) }
      catch { stats.fetchFailure++; return route.abort('failed') }
      if (response.status() >= 300 && response.status() < 400 && response.headers().location) {
        stats.deniedRedirect++
        await response.dispose()
        return route.abort('blockedbyclient')
      }
      stats.firstParty++
      try { return await route.fulfill({response}) } finally { await response.dispose() }
    }
    stats.denied++
    return route.abort('blockedbyclient')
  })
  return stats
}
