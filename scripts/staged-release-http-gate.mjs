import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { sitemapPaths } from './release-diff.mjs'

export async function auditStageHttp({ directory, origin, concurrency = 8, fetcher = fetch }) {
  const manifest = JSON.parse(await readFile(`${directory}/phase-n-release-manifest.json`, 'utf8'))
  const published = sitemapPaths(await readFile(`${directory}/sitemap.xml`, 'utf8'))
  const excluded = manifest.deferredWithoutRedirect
  if (published.length !== manifest.stagedUrlCount || new Set(published).size !== published.length ||
      excluded.length !== manifest.deferredUrlCount || new Set(excluded).size !== excluded.length ||
      published.some(path => excluded.includes(path))) throw Error('manifest and sitemap disagree')
  const failures = []
  const paths = [...published.map(path => [path, 200]), ...excluded.map(path => [path, 404])]
  let cursor = 0
  await Promise.all(Array.from({ length: Math.min(concurrency, paths.length) }, async () => {
    while (cursor < paths.length) {
      const [path, expected] = paths[cursor++]
      try {
        const response = await fetcher(new URL(path, origin), { redirect: 'manual' })
        if (response.status !== expected) throw Error(`HTTP ${response.status}, expected ${expected}`)
        if (expected === 200) {
          const html = await response.text()
          const canonical = new URL(path, 'https://carvista.jp').href
          if (!html.includes(`rel="canonical" href="${canonical}"`) &&
              !html.includes(`href="${canonical}" rel="canonical"`)) throw Error('wrong or missing canonical')
          if (/name=["']robots["'][^>]+noindex|content=["'][^"']*noindex/i.test(html)) throw Error('noindex')
        }
      } catch (error) { failures.push(`${path}: ${error.message}`) }
    }
  }))
  return { published: published.length, excluded: excluded.length, checked: paths.length,
    failureCount: failures.length, failures: failures.slice(0, 30) }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [directory, origin] = process.argv.slice(2)
  if (!directory || !origin) throw Error('usage: STAGED_DIRECTORY HTTP_ORIGIN')
  const result = await auditStageHttp({ directory, origin })
  console.log(JSON.stringify(result))
  if (result.failureCount) process.exitCode = 1
}
