import { readFile, readdir } from 'node:fs/promises'
import { join } from 'node:path'
import { managedCampaigns, selectManagedAffiliate } from '../src/managed-affiliate.js'
import { affiliateDestinations, affiliatePublication, isAuthenticA8Creative, purchasePages, vehicleDecisionHtml } from '../src/affiliate.js'

// Read-only audit of existing approved placements. Never follow or click an A8 link.
const carPages = ['/cars/noah.html', '/cars/voxy.html', '/cars/tanto.html']
const comparisonPages = ['/noah-80-vs-90.html', '/voxy-80-zenki-kouki.html', '/tanto-la600s-vs-la650s.html']
const expected = new Set([...carPages, ...comparisonPages])
const valuationEnabled = affiliatePublication.enabled && affiliateDestinations.valuation.enabled
const expectedStatic = new Set(valuationEnabled ? comparisonPages : [])
const errors = []
const rows = []
const partner = 'a8_s00000014380003'

for (const path of carPages) {
  const html = vehicleDecisionHtml(undefined, { pagePath: path })
  rows.push({ path, hasCreative: html.includes(`data-partner="${partner}"`) })
  if (valuationEnabled) {
    if (!rows.at(-1).hasCreative) errors.push(`${path}: approved creative missing from renderer`)
    if (!html.includes('PR・広告') || !html.includes('https://px.a8.net/')) errors.push(`${path}: label or A8 link missing`)
    if (!html.includes('data-slot="car-before-back-home"')) errors.push(`${path}: position event dimension missing`)
    if (!html.includes('data-offer="vehicle-valuation"')) errors.push(`${path}: offer event dimension missing`)
    if (!html.includes('data-commerce-step="valuation-precheck"')) errors.push(`${path}: pre-ad cost journey missing`)
    if (!html.includes('href="/trade-in-vs-separate-sale.html"') && !html.includes('#replacement-cost-heading')) {
      errors.push(`${path}: pre-ad cost comparison route missing`)
    }
  } else if (html) {
    errors.push(`${path}: global advertisement switch did not suppress renderer`)
  }
}
for (const path of comparisonPages) {
  const html = await readFile(`dist${path}`, 'utf8')
  rows.push({ path, hasCreative: html.includes(`data-partner="${partner}"`) })
  if (valuationEnabled) {
    if (!rows.at(-1).hasCreative) errors.push(`${path}: approved creative missing from built HTML`)
    if (!html.includes('PR・広告') || !html.includes('https://px.a8.net/')) errors.push(`${path}: label or A8 link missing`)
    if (!html.includes('data-slot="comparison-before-more"')) errors.push(`${path}: position event dimension missing`)
    if (!html.includes('data-offer="vehicle-valuation"')) errors.push(`${path}: offer event dimension missing`)
    if (!html.includes('data-commerce-step="valuation-precheck"')) errors.push(`${path}: pre-ad cost journey missing`)
    if (!html.includes('href="/trade-in-vs-separate-sale.html"') && !html.includes('#replacement-cost-heading')) {
      errors.push(`${path}: pre-ad cost comparison route missing`)
    }
  } else if (rows.at(-1).hasCreative || html.includes('https://px.a8.net/')) {
    errors.push(`${path}: global advertisement switch did not suppress built HTML`)
  }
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
if (!isAuthenticA8Creative(affiliateDestinations.valuation.creativeHtml)) {
  errors.push('Approved valuation link and A8 impression tag do not match')
}
for (const path of purchasePages) {
  const html = vehicleDecisionHtml(undefined, { pagePath: path })
  if (html.includes('data-partner="a8_idom_stock_inquiry_04_0916"')) errors.push(`${path}: unapproved purchase creative rendered`)
}
const allStaticPages = async (dir = 'dist', prefix = '') => {
  const paths = []
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const name = prefix ? `${prefix}/${entry.name}` : entry.name
    if (entry.isDirectory()) paths.push(...await allStaticPages(join(dir, entry.name), name))
    else if (entry.name.endsWith('.html')) paths.push(`/${name === 'index.html' ? '' : name}`)
  }
  return paths
}
const builtPages = await allStaticPages()
const managedPlacements=[]
for (const path of builtPages) {
  const file = path === '/' ? 'dist/index.html' : `dist${path}`
  const html = await readFile(file, 'utf8')
  const partners = [...html.matchAll(/\bdata-partner="([^"]+)"/g)].map(match => match[1])
  const allowed = expectedStatic.has(path) ? [partner] : []
  if (JSON.stringify(partners) !== JSON.stringify(allowed)) errors.push(`${path}: unexpected built ad placement`)
  if (!expectedStatic.has(path) && /https:\/\/px\.a8\.net\//.test(html)) errors.push(`${path}: unexpected A8 creative`)
  if (html.includes('a8_idom_stock_inquiry_04_0916')) errors.push(`${path}: inactive IDOM campaign leaked`)
  const managedCount=(html.match(/data-managed-affiliate-root(?=[=>\s])/g)??[]).length
  const managed = selectManagedAffiliate(path,{pageKind:'guide'})
  const explicitlyScoped=Object.values(managedCampaigns).some(c=>c.scope?.paths?.includes(path))
  if (managedCount > 1 || managedCount && (!managed || partners.length)) errors.push(`${path}: unauthorized/duplicate managed placement marker`)
  if (explicitlyScoped && managed && managedCount!==1) errors.push(`${path}: managed approved scope missing marker`)
  const disclosureCount=(html.match(/data-affiliate-page-disclosure="true"/g)??[]).length
  const expectNotice=managedCount || (valuationEnabled && expected.has(path))
  if (disclosureCount !== (expectNotice ? 1 : 0)) errors.push(`${path}: missing or unexpected first-view advertising disclosure`)
  if (managedCount) managedPlacements.push(path)

}
const eventSources = await Promise.all(['src/car-page.js', 'src/comparison-page.js', 'src/referral-events.js', 'src/purchase-referral.js'].map(path => readFile(path, 'utf8')))
if (eventSources.slice(0, 2).some(source => !source.includes('referralClickDetails') || !source.includes('data-referral')) ||
    !eventSources[2].includes('click_vehicle_valuation') || !eventSources[2].includes('click_used_car_search') ||
    !eventSources[2].includes('placement_slot') || !eventSources[2].includes('open_valuation_precheck') ||
    eventSources.slice(0, 2).some(source => !source.includes('commerceJourneyClickDetails')) ||
    !eventSources[3].includes('referralClickDetails')) {
  errors.push('Referral click event handler or page/partner/placement dimensions missing')
}

console.log(JSON.stringify({ placements: rows, builtPagesChecked: builtPages.length, managedPlacements, observedConversions: null, confirmedRewardYen: null, errors }, null, 2))
if (errors.length) process.exitCode = 1
