import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const dist = process.env.RELEASE_DIST || 'dist'
const publisher = '7907331904833321'
const adsLine = `google.com, pub-${publisher}, DIRECT, f08c47fec0942fa0`
const ads = readFileSync(join(dist, 'ads.txt'), 'utf8').trim().split(/\r?\n/)
if (!ads.includes(adsLine)) throw new Error('Published ads.txt does not match the approved AdSense account')

const sitemap = readFileSync(join(dist, 'sitemap.xml'), 'utf8')
const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => loc)
if (!locations.length) throw new Error('No published sitemap entries')
const failures = []
for (const loc of locations) {
  const url = new URL(loc)
  if (url.origin !== 'https://carvista.jp' || url.search || url.hash ||
      !/^\/(?:[a-z0-9-]+\/)*[a-z0-9-]*\.html$|^\/$/.test(url.pathname)) {
    failures.push(`${loc}: unexpected sitemap URL`)
    continue
  }
  const filename = url.pathname === '/' ? 'index.html' : url.pathname.slice(1)
  const html = readFileSync(join(dist, filename), 'utf8')
  const accountTags = [...html.matchAll(/<meta\s+[^>]*name=["']google-adsense-account["'][^>]*>/gi)].map(([tag]) => tag)
  if (accountTags.length !== 1 || !/content=["']ca-pub-7907331904833321["']/i.test(accountTags[0])) {
    failures.push(`${url.pathname}: AdSense account tag missing, duplicated, or mismatched`)
  }
}
console.log(JSON.stringify({ adsenseOwnershipPages: locations.length, adsTxtMatched: true, failures: failures.slice(0, 10) }))
if (failures.length) throw new Error(`AdSense ownership audit failed on ${failures.length} pages`)
