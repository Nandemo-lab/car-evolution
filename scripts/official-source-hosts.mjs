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
