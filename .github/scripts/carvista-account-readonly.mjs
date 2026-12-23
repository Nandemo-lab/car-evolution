import { appendFileSync } from 'node:fs'

const token = process.env.CARVISTA_CF_ACCOUNT_AUDIT_TOKEN
const account = process.env.CARVISTA_CF_ACCOUNT_AUDIT_ID
if (!token || !account) throw new Error('Dedicated CarVista account read-only credentials unavailable')

const base = 'https://api.cloudflare.com/client/v4'
const root = '/accounts/' + encodeURIComponent(account)
async function read(path) {
  try {
    const response = await fetch(base + path, {
      method: 'GET',
      headers: { Authorization: 'Bearer ' + token },
      signal: AbortSignal.timeout(15000),
    })
    const data = await response.json().catch(() => null)
    return { status: response.status, success: response.ok && data?.success === true,
      result: data?.result, info: data?.result_info }
  } catch {
    return { status: 'network_error', success: false }
  }
}

// Cloudflare GraphQL uses POST as transport for a query. This performs no mutation.
async function readDailyUsage() {
  const start = new Date()
  start.setUTCHours(0, 0, 0, 0)
  const query = `query($accountTag: string, $start: string, $end: string) {
    viewer { accounts(filter: {accountTag: $accountTag}) {
      workersInvocationsAdaptive(limit: 10000, filter: {
        datetime_geq: $start, datetime_leq: $end
      }) { sum { requests } }
    } }
  }`
  try {
    const response = await fetch(base + '/graphql', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, variables: { accountTag: account,
        start: start.toISOString(), end: new Date().toISOString() } }),
      signal: AbortSignal.timeout(15000),
    })
    const data = await response.json().catch(() => null)
    const rows = data?.data?.viewer?.accounts?.length === 1
      ? data.data.viewer.accounts[0]?.workersInvocationsAdaptive : null
    const complete = response.ok && !data?.errors?.length && Array.isArray(rows) && rows.length < 10000
    const valid = complete && rows.every(row => Number.isSafeInteger(row?.sum?.requests) && row.sum.requests >= 0)
    const requests = valid ? rows.reduce((sum, row) => sum + row.sum.requests, 0) : null
    return { status: response.status, requests: Number.isSafeInteger(requests) ? requests : null }
  } catch {
    return { status: 'network_error', requests: null }
  }
}

async function publicCheck(path) {
  try {
    const response = await fetch('https://carvista.jp' + path, {
      method: 'GET', redirect: 'manual', signal: AbortSignal.timeout(15000),
    })
    if (response.status !== 200) return { status: response.status, safe: false }
    const body = await response.text()
    if (path === '/sitemap.xml') {
      const locs = [...body.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1])
      const safe = locs.length >= 461 && new Set(locs).size === locs.length &&
        locs.every(loc => { try { return new URL(loc).origin === 'https://carvista.jp' } catch { return false } })
      return { status: response.status, safe, count: locs.length }
    }
    const canonicalTag = body.match(/<link\b[^>]*\brel=["']canonical["'][^>]*>/i)?.[0]
      ?? body.match(/<link\b[^>]*\bhref=["'][^"']+["'][^>]*\brel=["']canonical["'][^>]*>/i)?.[0]
    const canonical = canonicalTag?.match(/\bhref=["']([^"']+)["']/i)?.[1]
    const safe = canonical === 'https://carvista.jp' + path && !/noindex/i.test(
      response.headers.get('x-robots-tag') ?? '')
    return { status: response.status, safe }
  } catch {
    return { status: 'network_error', safe: false }
  }
}

const [userToken, scripts, deployments, subscriptions, settings, billableInfo, billableUsage,
  usage, sitemap, home, buyerGuide] = await Promise.all([
  read('/user/tokens/verify'),
  read(root + '/workers/scripts'),
  read(root + '/workers/scripts/carvista-static/deployments?per_page=1'),
  read(root + '/subscriptions?per_page=50'),
  read(root + '/workers/account-settings'),
  read(root + '/billable-usage/info'),
  read(root + '/billable-usage'),
  readDailyUsage(),
  publicCheck('/sitemap.xml'),
  publicCheck('/'),
  publicCheck('/sienta-10-model-codes.html'),
])
const verified = userToken.success ? userToken : await read(root + '/tokens/verify')
const active = verified.success && verified.result?.status === 'active'
const scriptVisible = scripts.success && Array.isArray(scripts.result) &&
  scripts.result.some(row => row.id === 'carvista-static')
const latest = deployments.success ? deployments.result?.deployments?.[0] : null
const singleVersion = latest?.versions?.length === 1 && latest.versions[0]?.percentage === 100 &&
  /^[a-f0-9-]{36}$/i.test(latest.versions[0]?.version_id ?? '')

const subsComplete = subscriptions.success && Array.isArray(subscriptions.result) &&
  Number.isSafeInteger(subscriptions.info?.total_count) &&
  subscriptions.result.length === subscriptions.info.total_count
const workerSubs = subsComplete ? subscriptions.result.filter(row =>
  /workers/i.test(String(row?.rate_plan?.public_name ?? '') + ' ' + String(row?.rate_plan?.id ?? ''))) : []
const current = workerSubs.filter(row => !['Cancelled', 'Failed', 'Expired'].includes(row.state))
const paid = current.some(row => Number(row.price) > 0 ||
  /paid/i.test(String(row.rate_plan?.public_name ?? '')))
const free = current.length === 1 && current[0].price === 0 &&
  /free/i.test(String(current[0].rate_plan?.public_name ?? '') + ' ' +
    String(current[0].rate_plan?.id ?? ''))
const tier = !subsComplete ? 'unverified' : paid ? 'Paid detected' :
  free ? 'Workers Free explicitly confirmed' : 'unverified'

const billableCovered = billableInfo.success && billableInfo.result?.covered === true
const workerCharges = billableCovered && billableUsage.success && Array.isArray(billableUsage.result)
  ? billableUsage.result.filter(row => row.ServiceFamilyName === 'Workers') : null
const meteredCost = workerCharges?.length > 0 &&
  workerCharges.every(row => Number.isFinite(row.ContractedCost) && row.ContractedCost >= 0)
  ? workerCharges.reduce((sum, row) => sum + row.ContractedCost, 0) : null
const underLimit = usage.requests !== null && usage.requests < 100000

const lines = [
  '# CarVista Cloudflare account and production sample (read only)',
  '- Dedicated API token active: ' + active,
  '- Existing carvista-static Worker visible: ' + scriptVisible,
  '- Worker deployment endpoint HTTP: ' + deployments.status,
  '- Single active Worker version at 100%: ' + singleVersion,
  '- Subscription endpoint HTTP / complete: ' + subscriptions.status + ' / ' + subsComplete,
  '- Workers subscription tier: ' + tier,
  '- Workers account settings endpoint HTTP: ' + settings.status,
  '- Billable usage info/current endpoint HTTP: ' + billableInfo.status + ' / ' + billableUsage.status,
  '- Current-period Workers metered cost zero: ' +
    (meteredCost === null ? 'unverified' : meteredCost === 0),
  '- Workers requests today UTC: ' + (usage.requests ?? 'unverified'),
  '- Requests below Workers Free daily 100000: ' + (usage.requests === null ? 'unverified' : underLimit),
  '- Production sitemap HTTP / URL count / structurally safe: ' +
    sitemap.status + ' / ' + (sitemap.count ?? 'unverified') + ' / ' + sitemap.safe,
  '- Production home HTTP / canonical: ' + home.status + ' / ' + home.safe,
  '- Production buyer page HTTP / canonical: ' + buyerGuide.status + ' / ' + buyerGuide.safe,
  '- No Worker, route, DNS, subscription, billing, or deployment was changed.',
]
console.log(lines.join('\n'))
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join('\n') + '\n')
if (!active || !scriptVisible || !singleVersion || !free || !underLimit ||
    !sitemap.safe || !home.safe || !buyerGuide.safe || meteredCost !== 0) {
  process.exitCode = 1
}
