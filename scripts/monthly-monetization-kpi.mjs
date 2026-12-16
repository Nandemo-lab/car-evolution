import { readFile } from 'node:fs/promises'
import { summarizeMonthlyKpi, compareMonthlyKpi } from '../src/monetization-kpi.js'
if (!process.argv[2]) throw new Error('Usage: node scripts/monthly-monetization-kpi.mjs aggregate-month.json [previous-month.json]')
const load = async path => summarizeMonthlyKpi(JSON.parse(await readFile(path,'utf8')))
const current = await load(process.argv[2])
const prior = process.argv[3] ? await load(process.argv[3]) : null
console.log(JSON.stringify({ ...current, priorPeriod:prior?.period ?? null,
  changes:prior ? compareMonthlyKpi(current,prior) : null },null,2))
