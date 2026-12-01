import { pathToFileURL } from 'node:url'
import { phase11AltSpecs } from '../src/phase11-alt-specs.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { validateExactSpec } from './audit-compare-specs.mjs'

// Each tuple was transcribed independently from the named maker column:
// id, type, drive, seats, weight, WLTC. This audit catches column shifts,
// duplicate configurations, and rows that never reach the public comparator.
const officialColumns = [
  ['suzuki-202409-gear-xz-ff', '5AA-MK94S', '2WD', 4, 900, 23.9],
  ['suzuki-202409-gear-xz-4wd', '5AA-MK94S', '4WD', 4, 950, 22.4],
  ['suzuki-202409-gear-xz-turbo-ff', '4AA-MK54S', '2WD', 4, 910, 21.9],
  ['suzuki-202409-gear-xz-turbo-4wd', '4AA-MK54S', '4WD', 4, 960, 19.8],
  ['honda-202511-none-rs-6mt-ff', '5BA-JG3', 'FF', 4, 840, 21.6],
  ['honda-202511-none-premium-tourer-cvt-ff', '5BA-JG3', 'FF', 4, 860, 21.9],
  ['honda-202511-none-premium-tourer-cvt-4wd', '5BA-JG4', '4WD', 4, 920, 19.8],
  ['mazda-202605-cx5-s-ff-at', '5AA-KMYSDP', 'FF', 5, 1640, 15.2],
  ['mazda-202605-cx5-l-ff-at-no-roof', '5AA-KMYSDP', 'FF', 5, 1670, 15.2],
  ['nissan-202304-serena-epower-highwaystar-v-ff-eight', '6AA-GFC28', 'FF', 8, 1810, 19.3],
  ['nissan-202606-kicks-g-ff', '6AA-P16', 'FF', 5, 1480, 23.4],
  ['mazda-202605-cx5-s-4wd-at', '5AA-KMYSDP', '4WD', 5, 1710, 14.2],
  ['mazda-202605-cx5-l-4wd-at-no-roof', '5AA-KMYSDP', '4WD', 5, 1740, 14.2],
  ['nissan-202212-serena-highwaystar-v-gas-ff-eight', '5BA-FC28', 'FF', 8, 1690, 13.0],
  ['nissan-202606-kicks-g-e4orce-awd', '6AA-SNP16', '4WD', 5, 1590, 20.1],
  ['nissan-202509-roox-highway-turbo-ff', '4BA-BB2A', 'FF', 4, 980, 19.3],
]

export async function auditPhase11AltSpecs() {
  const failures = []
  const rows = Object.entries(phase11AltSpecs).flatMap(([key, variants]) => variants.map(row => ({ key, row })))
  const reference = new Map(officialColumns.map(([id, ...facts]) => [id, facts]))
  const seen = new Set()
  if (rows.length !== reference.size) failures.push(`Expected ${reference.size} official columns, found ${rows.length}`)
  for (const { key, row } of rows) {
    const [slug, number] = key.split(':')
    const car = (await import(`../src/cars/${slug}.js`)).default
    const facts = [row.code, row.drive, row.seats, row.weight, row.fuelEconomy?.kmPerL]
    if (JSON.stringify(facts) !== JSON.stringify(reference.get(row.id))) failures.push(`${row.id}: official column values differ`)
    failures.push(...validateExactSpec(row, car.generations[+number], `${key}:${row.id}`))
    if (!availableComparisonSpecs(slug, +number).some(candidate => candidate.id === row.id)) failures.push(`${row.id}: unavailable for comparison`)
    if (row.fuelEconomy?.cycle !== 'WLTC') failures.push(`${row.id}: measurement cycle lost`)
    if (!row.sourceColumn || !row.source.startsWith('https://')) failures.push(`${row.id}: official column reference absent`)
    const fingerprint = `${key}|${row.grade}|${row.code}|${row.drive}|${row.seats}`
    if (seen.has(fingerprint)) failures.push(`${row.id}: repeated condition`)
    seen.add(fingerprint)
  }
  return { checked: rows.length, failures }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = await auditPhase11AltSpecs()
  console.log(JSON.stringify(result, null, 2))
  if (result.failures.length) process.exitCode = 1
}
