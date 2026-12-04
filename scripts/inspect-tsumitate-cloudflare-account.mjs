import { appendFileSync } from 'node:fs'

// This workflow uses an existing protected CarVista credential solely for
// Cloudflare GET requests. It neither creates a Worker nor changes billing.
const token = process.env.CLOUDFLARE_API_TOKEN
const accountId = process.env.CLOUDFLARE_ACCOUNT_ID
if (!token || !/^[a-f0-9]{32}$/i.test(accountId ?? '')) throw new Error('Protected Cloudflare credentials unavailable')
const root = `https://api.cloudflare.com/client/v4/accounts/${accountId}`

async function read(path) {
  try {
    const response = await fetch(root + path, {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(12000),
    })
    if (!response.ok) return { status: response.status, result: null }
    const data = await response.json()
    return { status: data.success === true ? 200 : response.status, result: data.success === true ? data.result : null }
  } catch { return { status: 'network-error', result: null } }
}

const [subdomain, oldWorker, newWorker, settings, subscriptions] = await Promise.all([
  read('/workers/subdomain'),
  read('/workers/scripts/tsumitate-isolated-preview/subdomain'),
  read('/workers/scripts/tsumitate-plan/subdomain'),
  read('/workers/account-settings'),
  read('/subscriptions'),
])

const plans = Array.isArray(subscriptions.result) ? subscriptions.result : []
const workerPlans = plans.filter(plan => /workers/i.test([
  plan.rate_plan?.public_name, plan.rate_plan?.id, plan.rate_plan?.name, plan.name,
].filter(Boolean).join(' '))).map(plan => ({
  plan: String(plan.rate_plan?.public_name ?? plan.rate_plan?.id ?? 'unknown').slice(0, 80),
  priceUsd: typeof plan.price === 'number' ? plan.price : null,
  state: String(plan.state ?? 'unknown').slice(0, 30),
}))
const report = {
  accountSubdomainStatus: subdomain.status,
  accountSubdomain: typeof subdomain.result?.subdomain === 'string' ? subdomain.result.subdomain : null,
  existingTsumitatePreviewStatus: oldWorker.status,
  existingTsumitatePreviewEnabled: oldWorker.result?.enabled === true,
  proposedTsumitatePlanStatus: newWorker.status,
  proposedTsumitatePlanEnabled: newWorker.result?.enabled === true,
  workersSettingsStatus: settings.status,
  defaultUsageModel: typeof settings.result?.default_usage_model === 'string' ? settings.result.default_usage_model : null,
  billingReadStatus: subscriptions.status,
  workersSubscriptions: workerPlans,
}
if (report.accountSubdomain !== 'nandemomail24' || !report.existingTsumitatePreviewEnabled)
  throw new Error('Protected token does not confirm the recorded Tsumitate Workers account; no publication allowed')
console.log(JSON.stringify(report))
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY,
  `## Cloudflare read-only account check\n\n\`\`\`json\n${JSON.stringify(report, null, 2)}\n\`\`\`\n\nNo Worker, billing, DNS or deployment mutation was performed. A missing Billing Read result leaves the free-plan condition unverified.\n`)
