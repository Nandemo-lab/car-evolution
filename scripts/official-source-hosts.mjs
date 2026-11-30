const officialHosts = [
  'toyota.jp', 'global.toyota', 'honda.co.jp', 'global.honda',
  'nissan.co.jp', 'nissan-global.com', 'global.nissannews.com',
  'suzuki.co.jp', 'daihatsu.com', 'subaru.co.jp', 'subaru.jp',
  'mazda.co.jp', 'newsroom.mazda.com',
  'mitsubishi-motors.com', 'mitsubishi-motors.co.jp',
  'aftc.or.jp', 'kokusen.go.jp', 'jpuc.or.jp',
]

export function isOfficialVehicleSource(value) {
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:') return false
    const host = url.hostname.toLowerCase()
    return officialHosts.some(domain => host === domain || host.endsWith(`.${domain}`))
  } catch {
    return false
  }
}

export function officialSourceLinks(html) {
  return [...html.matchAll(/<a\b[^>]*href=["'](https?:\/\/[^"']+)["']/gi)]
    .map(match => match[1])
    .filter(isOfficialVehicleSource)
}

export async function fetchOfficialSource(url, fetcher, signal) {
  let current = url
  for (let hop = 0; hop < 4; hop++) {
    if (!isOfficialVehicleSource(current)) return { outcome: 'blocked', status: 0, finalUrl: current }
    const response = await fetcher(current, {
      redirect: 'manual',
      signal,
      headers: { 'user-agent': 'Mozilla/5.0 CarVista source verifier' },
    })
    if (response.status < 300 || response.status >= 400) return {
      outcome: response.ok ? 'reachable' : [401, 403, 429].includes(response.status) ? 'blocked' : 'failed',
      status: response.status,
      finalUrl: current,
    }
    const location = response.headers?.get?.('location')
    if (!location) return { outcome: 'failed', status: response.status, finalUrl: current }
    try { current = new URL(location, current).href } catch { return { outcome: 'failed', status: response.status, finalUrl: current } }
  }
  return { outcome: 'blocked', status: 0, finalUrl: current }
}
