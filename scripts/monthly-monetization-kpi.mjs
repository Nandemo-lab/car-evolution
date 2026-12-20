import { readFile } from 'node:fs/promises'
import { summarizeMonthlyKpi, compareMonthlyKpi, summarizeAffiliateReleaseComparison } from '../src/monetization-kpi.js'
import { planAffiliateProfit, planAffiliateFunnel, planMixedAffiliateFunnel } from '../src/affiliate-profit-scenarios.js'
import { summarizeCarvistaGrowthMilestones } from '../src/carvista-growth-milestones.js'
import { triageAffiliatePlacements } from '../src/affiliate-placement-triage.js'
if(process.argv[2]==='--merge-observation') {
  if(process.argv.length!==4) throw new Error('Usage: node scripts/monthly-monetization-kpi.mjs --merge-observation aggregate-exports-and-scope.json')
  const {mergeObservationInput}=await import('../src/affiliate-observation-merge.js')
  console.log(JSON.stringify(mergeObservationInput(JSON.parse(await readFile(process.argv[3],'utf8'))),null,2))
} else if(process.argv[2]==='--publication-observation') {
  if(process.argv.length!==4) throw new Error('Usage: node scripts/monthly-monetization-kpi.mjs --publication-observation daily-observations.json')
  const {summarizeAffiliatePublicationObservation}=await import('../src/affiliate-clean-observation.js')
  console.log(JSON.stringify(summarizeAffiliatePublicationObservation(JSON.parse(await readFile(process.argv[3],'utf8'))),null,2))
} else if(process.argv[2]==='--seo-snippet-cohort') {
  if(process.argv.length!==4) throw new Error('Usage: node scripts/monthly-monetization-kpi.mjs --seo-snippet-cohort daily-gsc.json')
  const {summarizeSeoSnippetCohort}=await import('../src/seo-snippet-cohort.js')
  console.log(JSON.stringify(summarizeSeoSnippetCohort(JSON.parse(await readFile(process.argv[3],'utf8'))),null,2))
} else if(process.argv[2]==='--clean-observation') {
  if(process.argv.length!==4) throw new Error('Usage: node scripts/monthly-monetization-kpi.mjs --clean-observation daily-observations.json')
  const { summarizeAffiliateCleanObservation } = await import('../src/affiliate-clean-observation.js')
  console.log(JSON.stringify(summarizeAffiliateCleanObservation(JSON.parse(await readFile(process.argv[3],'utf8'))),null,2))
} else if(process.argv[2]==='--growth-milestones') {
  if(process.argv.length!==4) throw new Error('Usage: node scripts/monthly-monetization-kpi.mjs --growth-milestones observed.json')
  console.log(JSON.stringify(summarizeCarvistaGrowthMilestones(JSON.parse(await readFile(process.argv[3],'utf8'))),null,2))
} else if(process.argv[2]==='--profit-mixed') {
  if(process.argv.length!==4) throw new Error('Usage: node scripts/monthly-monetization-kpi.mjs --profit-mixed scenario.json')
  console.log(JSON.stringify(planMixedAffiliateFunnel(JSON.parse(await readFile(process.argv[3],'utf8'))),null,2))
} else if(process.argv[2]==='--profit-funnel') {
  if(process.argv.length!==4) throw new Error('Usage: node scripts/monthly-monetization-kpi.mjs --profit-funnel scenario.json')
  console.log(JSON.stringify(planAffiliateFunnel(JSON.parse(await readFile(process.argv[3],'utf8'))),null,2))
} else if(process.argv[2]==='--placement-triage') {
  if(!process.argv[3]) throw new Error('Usage: node scripts/monthly-monetization-kpi.mjs --placement-triage placement-window.json')
  console.log(JSON.stringify(triageAffiliatePlacements(JSON.parse(await readFile(process.argv[3],'utf8'))),null,2))
} else if(process.argv[2]==='--profit-scenarios') {
  if(!process.argv[3]) throw new Error('Usage: node scripts/monthly-monetization-kpi.mjs --profit-scenarios scenario.json')
  console.log(JSON.stringify(planAffiliateProfit(JSON.parse(await readFile(process.argv[3],'utf8'))),null,2))
} else if(process.argv[2]==='--release-window') {
  if(!process.argv[3]) throw new Error('Usage: node scripts/monthly-monetization-kpi.mjs --release-window aggregate-windows.json')
  console.log(JSON.stringify(summarizeAffiliateReleaseComparison(JSON.parse(await readFile(process.argv[3],'utf8'))),null,2))
} else {
if (!process.argv[2]) throw new Error('Usage: node scripts/monthly-monetization-kpi.mjs aggregate-month.json [previous-month.json]')
const load = async path => summarizeMonthlyKpi(JSON.parse(await readFile(path,'utf8')))
const current = await load(process.argv[2])
const prior = process.argv[3] ? await load(process.argv[3]) : null
console.log(JSON.stringify({ ...current, priorPeriod:prior?.period ?? null, priorMonthlyCoverage:prior?.monthlyCoverage ?? null,
  comparisonScope:'verified complete calendar months with matching per-source definitions; raw period totals, not daily-normalized growth',
  changes:prior ? compareMonthlyKpi(current,prior) : null },null,2))

}


