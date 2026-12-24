import { createHash } from 'node:crypto'
import { readFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
const root = resolve(import.meta.dirname, '..')
const lock = JSON.parse(readFileSync(resolve(root, 'docs/operations/monograph-design-lock-20261224.json'), 'utf8'))
const hash = bytes => createHash('sha256').update(bytes).digest('hex')
const require = (ok, message) => { if (!ok) throw new Error(message) }
for (const [path, sha] of Object.entries(lock.sourceFiles)) {
  require(hash(readFileSync(resolve(root, path))) === sha, 'approved design drift: ' + path)
}
const stage = process.argv[2] && resolve(process.argv[2])
let pages = 0
if (stage) {
  for (const [path, sha] of Object.entries(lock.sourceFiles).filter(([path]) => path.startsWith('public/'))) {
    require(hash(readFileSync(resolve(stage, path.slice(7)))) === sha, 'staged asset drift: ' + path)
  }
  const sitemap = readFileSync(resolve(stage, 'sitemap.xml'), 'utf8')
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]))
  require(urls.length === 1018 && new Set(urls.map(u => u.pathname)).size === 1018, 'published inventory changed')
  for (const u of urls) {
    require(u.origin === 'https://carvista.jp', 'unexpected origin')
    const html = readFileSync(resolve(stage, u.pathname === '/' ? 'index.html' : u.pathname.slice(1)), 'utf8')
    require(html.includes('href="/carvista-monograph.css"'), 'missing approved style: '+u.pathname)
    require(html.includes('src="/carvista-review-polish.js"'), 'missing approved behavior: '+u.pathname)
    require(!/\.preview\.webp|preview-isolation\.js/.test(html), 'preview-only asset in candidate: '+u.pathname)
    pages++
  }
}
console.log(JSON.stringify({pass:true, sourceFiles:Object.keys(lock.sourceFiles).length, pages, releaseAllowed:false}))
