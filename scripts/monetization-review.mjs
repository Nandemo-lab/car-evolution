// Offline report. Use a previously saved candidate or live sitemap.xml.
// No fetch, tracking pixel, advertisement visit or account credential.
import { readFile } from 'node:fs/promises'
import { pathsFromSitemap, opportunityReport, revenueScenario } from '../src/affiliate-planning.js'
const file = process.argv[2] ?? 'dist/sitemap.xml'
const xml = await readFile(file, 'utf8')
const report = opportunityReport(pathsFromSitemap(xml))
const assumptions = { monthlyPV: 1715, eligibleShare: 0.25, clickRate: 0.03, confirmedRate: 0.03,
  targetNetYen: 30000, monthlyCostYen: 0 }
console.log(JSON.stringify({ ...report, source: file, assumptions: {
  ...assumptions, monthlyPVQualification: 'GA4過去観測 2026-11-20〜12-17 の28日間報告値を月間近似。最新実測ではなく、各率・費用は仮定。'
}, scenarios: [3300, 2100, 2200, 1714].map(rewardYen => ({ rewardYen, ...revenueScenario({ ...assumptions, rewardYen }) })) }, null, 2))

