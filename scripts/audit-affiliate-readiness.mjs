import { readFile } from 'node:fs/promises'
import { affiliateDestinations, purchasePages, vehicleDecisionHtml } from '../src/affiliate.js'

// Read-only audit of existing approved placements. Never follow or click an A8 link.
const carPages = ['/cars/noah.html', '/cars/voxy.html', '/cars/tanto.html']
const comparisonPages = ['/noah-80-vs-90.html', '/voxy-80-zenki-kouki.html', '/tanto-la600s-vs-la650s.html']
const expected = new Set([...carPages, ...comparisonPages])
const errors = []
const rows = []
const partner = 'a8_s00000014380003'

for (const path of carPages) {
  const html = vehicleDecisionHtml(undefined, { pagePath: path })
  rows.push({ path, hasCreative: html.includes(`data-partner="${partner}"`) })
  if (!rows.at(-1).hasCreative) errors.push(`${path}: approved creative missing from renderer`)
  if (!html.includes('PR・広告') || !html.includes('https://px.a8.net/')) errors.push(`${path}: label or A8 link missing`)
}
for (const path of comparisonPages) {
  const html = await readFile(`dist${path}`, 'utf8')
  rows.push({ path, hasCreative: html.includes(`data-partner="${partner}"`) })
  if (!rows.at(-1).hasCreative) errors.push(`${path}: approved creative missing from built HTML`)
  if (!html.includes('PR・広告') || !html.includes('https://px.a8.net/')) errors.push(`${path}: label or A8 link missing`)
}

for (const path of ['/cars/n-box.html', '/cars/solio.html', '/prius-30-vs-50.html']) {
  if (vehicleDecisionHtml(undefined, { pagePath: path }).includes('data-partner=')) {
    errors.push(`${path}: unapproved renderer placement`)
  }
  const html = await readFile(`dist${path}`, 'utf8')
  if (html.includes(`data-partner="${partner}"`)) errors.push(`${path}: unapproved built placement`)
}

const source = await readFile('src/affiliate.js', 'utf8')
const valuationBlock = source.match(/const valuationPages = new Set\(\[([\s\S]*?)\]\)/)?.[1] ?? ''
const allowed = [...valuationBlock.matchAll(/'\/(?:cars\/)?[^']+\.html'/g)].map(([value]) => value.slice(1, -1))
if (allowed.length !== expected.size || allowed.some(path => !expected.has(path))) {
  errors.push('The approved valuation page allowlist changed')
}
if (affiliateDestinations.usedCarSearch.enabled !== false || affiliateDestinations.usedCarSearch.creativeHtml !== null) {
  errors.push('Unapproved purchase creative was enabled')
}
for (const path of purchasePages) {
  const html = vehicleDecisionHtml(undefined, { pagePath: path })
  if (html.includes('data-partner="a8_idom_stock_inquiry_04_0916"')) errors.push(`${path}: unapproved purchase creative rendered`)
}
const eventSources = await Promise.all(['src/car-page.js', 'src/comparison-page.js'].map(path => readFile(path, 'utf8')))
if (eventSources.some(source => !source.includes('click_vehicle_valuation') || !source.includes('data-referral'))) {
  errors.push('Existing valuation click event handler missing')
}

console.log(JSON.stringify({ placements: rows, observedConversions: null, confirmedRewardYen: null, errors }, null, 2))
if (errors.length) process.exitCode = 1
