import { readdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { availableComparisonSpecs } from '../src/compare-selection.js'

// One Toyota U-Car grade URL and one Subaru U-Car cat_id each identify one
// physical catalog grade. Shared manufacturer PDF sheets are intentionally
// excluded because their documented grade columns may be reused legitimately.
export function individualGradeSourceKey(source) {
  let url
  try { url = new URL(source) } catch { return null }
  if (url.protocol !== 'https:') return null
  if (url.hostname === 'toyota.jp' &&
      /^\/ucar\/catalog\/brand-TOYOTA\/car-[A-Z0-9_]+\/\d{6}\/\d+\/?$/.test(url.pathname)) {
    return `toyota:${url.pathname.replace(/\/$/, '')}`
  }
  if (url.hostname === 'ucar.subaru.jp' && url.pathname === '/php/catalog/grade.php' &&
      /^\d+$/.test(url.searchParams.get('cat_id') ?? '')) {
    return `subaru:${url.searchParams.get('cat_id')}`
  }
  return null
}

export function findDuplicateIndividualGradeSources(records) {
  const seen = new Map()
  const duplicates = []
  for (const { source, label } of records) {
    const key = individualGradeSourceKey(source)
    if (!key) continue
    const first = seen.get(key)
    if (first) duplicates.push({ sourceKey: key, first, duplicate: label })
    else seen.set(key, label)
  }
  return { distinctSourceIds: seen.size, duplicates }
}

export async function auditIndividualGradeSources() {
  const files = (await readdir(new URL('../src/cars/', import.meta.url))).filter(name => name.endsWith('.js'))
  const records = []
  for (const name of files) {
    const slug = name.slice(0, -3)
    const car = (await import(`../src/cars/${name}`)).default
    car.generations.forEach((_, index) => {
      for (const spec of availableComparisonSpecs(slug, index)) {
        records.push({ source: spec.source, label: `${slug}:${index}:${spec.id}` })
      }
    })
  }
  return { checkedRows: records.length, ...findDuplicateIndividualGradeSources(records) }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const report = await auditIndividualGradeSources()
  console.log(JSON.stringify(report, null, 2))
  if (report.duplicates.length) process.exitCode = 1
}
