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
// The shared policy is installed on a service-worker-blocked context, before any page exists.
export async function installQaNetworkGuard(context, origin, onDecision = () => {}) {
  validateQaOrigin(origin)
  return installReadOnlyGuard(context, req => qaNetworkAction(origin, req.url(), req.method(), req.resourceType()), onDecision)
}
// Official-source discovery has an explicit manufacturer/delegated-host allowlist,
// never the site's affiliate/analytics domains. No browser traffic is followed
// across an HTTP redirect; an unexpected redirect is an acquisition hold.
export async function installOfficialResearchNetworkGuard(context, allowOfficial) {
  if (typeof allowOfficial !== 'function') throw Error('Official research allowlist required')
  return installReadOnlyGuard(context, req => {
    try {
      const u=new URL(req.url())
      if (!['GET','HEAD'].includes(req.method()) || u.protocol!=='https:' || u.username || u.password || u.port ||
          /(^|\.)(?:a8\.net|google-analytics\.com|googletagmanager\.com|cloudflareinsights\.com)$/.test(u.hostname)) return 'deny'
      return allowOfficial(u.href)===true ? 'first-party' : 'deny'
    } catch { return 'deny' }
  })
}
async function installReadOnlyGuard(context, classify, onDecision = () => {}) {
  const stats = { firstParty: 0, mockedPixel: 0, mockedScript: 0, denied: 0, deniedRedirect: 0, fetchFailure: 0 }
  if (typeof context.routeWebSocket !== 'function') throw new Error('QA requires WebSocket interception support')
  await context.routeWebSocket('**/*', ws => { stats.denied++; onDecision('deny-websocket', null); return ws.close() })
  await context.route('**/*', async route => {
    const req = route.request()
    const action = classify(req)
    if (action === 'pixel') {
      stats.mockedPixel++; onDecision('pixel', req)
      return route.fulfill({status: 200, contentType: 'image/gif', body: Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64')})
    }
    if (action === 'script') {
      stats.mockedScript++; onDecision('script', req)
      return route.fulfill({status: 200, contentType: 'application/javascript', body: ''})
    }
    if (action === 'first-party') {
      let response
      try { response = await route.fetch({maxRedirects: 0, maxRetries: 0}) }
      catch { stats.fetchFailure++; onDecision('fetch-failure', req); return route.abort('failed') }
      if (response.status() >= 300 && response.status() < 400 && response.headers().location) {
        stats.deniedRedirect++; onDecision('deny-redirect', req)
        await response.dispose()
        return route.abort('blockedbyclient')
      }
      stats.firstParty++; onDecision('first-party', req)
      try { return await route.fulfill({response}) } finally { await response.dispose() }
    }
    stats.denied++; onDecision('deny', req)
    return route.abort('blockedbyclient')
  })
  return stats
}

export function qaFirstPartyUrl(origin,path){
  validateQaOrigin(origin)
  const url=new URL(path,origin)
  if(url.origin!==origin||url.username||url.password)throw Error('Non-first-party QA API URL')
  return url.href
}
