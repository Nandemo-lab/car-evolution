import { appendFileSync } from 'node:fs'

const token = process.env.CF_API_TOKEN
const account = process.env.CF_ACCOUNT_ID
if (!token || !account) throw new Error('Protected Cloudflare credentials unavailable')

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

// GraphQL is a read-only analytics query, despite its HTTP POST transport.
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
    const accounts = data?.data?.viewer?.accounts
    const groups = accounts?.length === 1 ? accounts[0]?.workersInvocationsAdaptive : null
    const complete = response.ok && !data?.errors?.length && Array.isArray(groups) && groups.length < 10000
    const valid = complete && groups.every(row => Number.isSafeInteger(row?.sum?.requests) && row.sum.requests >= 0)
    return { status: response.status, requests: valid
      ? groups.reduce((sum, row) => sum + row.sum.requests, 0) : null }
  } catch {
    return { status: 'network_error', requests: null }
  }
}

const [userVerified, subdomain, preview, scripts, subscriptions, accountSettings, billableInfo, usage] = await Promise.all([
  read('/user/tokens/verify'),
  read(root + '/workers/subdomain'),
  read(root + '/workers/scripts/tsumitate-isolated-preview/subdomain'),
  read(root + '/workers/scripts?per_page=100'),
  read(root + '/subscriptions?per_page=100'),
  read(root + '/workers/account-settings'),
  read(root + '/billable-usage/info'),
  readDailyUsage(),
])
const verified = userVerified.success ? userVerified : await read(root + '/tokens/verify')

// Token policy inspection is optional: a token may not be allowed to read its
// own metadata. Never mistake a successful scripts GET for write authority.
const tokenId = verified.success && typeof verified.result?.id === 'string'
  ? encodeURIComponent(verified.result.id) : null
let policy = tokenId ? await read('/user/tokens/' + tokenId) : null
if (!policy?.success && tokenId) policy = await read(root + '/tokens/' + tokenId)
const policies = policy?.success && Array.isArray(policy.result?.policies) ? policy.result.policies : []
const accountResourceMatches = resources => {
  const value = JSON.stringify(resources ?? {})
  return value.includes(account) || value.includes('"*"') || value.includes('com.cloudflare.api.account.*')
}
const canWrite = policies.some(row => row.effect === 'allow' && accountResourceMatches(row.resources) &&
  row.permission_groups?.some(group => /Workers (Scripts (Write|Edit)|Admin|Editor)/i.test(String(group.name ?? ''))))
const denied = policies.some(row => row.effect === 'deny' && accountResourceMatches(row.resources) &&
  row.permission_groups?.some(group => /Workers (Scripts (Write|Edit)|Admin|Editor)/i.test(String(group.name ?? ''))))
const writePermission = canWrite && !denied ? 'token policy permits Workers script writes on account' : 'unverified'

const active = verified.success && verified.result?.status === 'active'
const origin = subdomain.success && subdomain.result?.subdomain === 'nandemomail24'
const previewVisible = preview.success && preview.result?.enabled === true
const count = scripts.success && Number.isSafeInteger(scripts.info?.total_count) ? scripts.info.total_count : null
const allScriptsVisible = count !== null && scripts.result?.length === count
const targetUnused = allScriptsVisible && !scripts.result.some(row => row.id === 'tsumitate-plan')
const workersSubs = subscriptions.success && Array.isArray(subscriptions.result)
  ? subscriptions.result.filter(row => /workers/i.test(String(row?.rate_plan?.public_name ?? '') + ' ' + String(row?.rate_plan?.id ?? '')))
  : []
const currentWorkersSubs = workersSubs.filter(row => !['Cancelled', 'Failed', 'Expired'].includes(row.state))
const paid = currentWorkersSubs.some(row => Number(row.price) > 0 || /paid/i.test(String(row.rate_plan?.public_name ?? '')))
const free = currentWorkersSubs.length === 1 && currentWorkersSubs[0].price === 0 &&
  /free/i.test(String(currentWorkersSubs[0].rate_plan?.public_name ?? '') + ' ' + String(currentWorkersSubs[0].rate_plan?.id ?? ''))
const plan = paid ? 'Paid detected' : free ? 'Workers Free explicitly confirmed' : 'unverified'
const underRequestLimit = usage.requests !== null && usage.requests < 100000

const lines = [
  '# Tsumitate Workers account check (read only)',
  '- Existing API token active: ' + active,
  '- Account Workers subdomain matches intended origin: ' + origin,
  '- Existing isolated preview binding visible: ' + previewVisible,
  '- Intended Worker name unused across full script list: ' + (allScriptsVisible ? targetUnused : 'unverified'),
  '- Account Workers count: ' + (count ?? 'unverified'),
  '- Under Free 100-Worker limit with room for one: ' + (count === null ? 'unverified' : count < 100),
  '- Workers subscription tier: ' + plan,
  '- Subscription endpoint HTTP: ' + subscriptions.status,
  '- Workers account settings endpoint HTTP: ' + accountSettings.status,
  '- Billable usage info endpoint HTTP: ' + billableInfo.status,
  '- Token metadata endpoint HTTP: ' + (policy?.status ?? 'unverified'),
  '- Separate Worker write permission: ' + writePermission,
  '- Account Workers requests today UTC (GraphQL): ' + (usage.requests ?? 'unverified'),
  '- Account Workers requests under Free daily limit: ' + (usage.requests === null ? 'unverified' : underRequestLimit),
  '- No Worker, route, DNS, subscription, billing, or deployment was changed.',
]
console.log(lines.join('\n'))
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join('\n') + '\n')
if (!active || !origin || !previewVisible || !targetUnused || count === null || count >= 100 ||
    !free || writePermission === 'unverified' || !underRequestLimit) {
  process.exitCode = 1
}
