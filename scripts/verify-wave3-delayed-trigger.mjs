import { appendFile } from 'node:fs/promises'

const expected = {
  id: 49162104678,
  head_sha: 'e4138f0ee19963ea64b2f2e8fec404fdb2f0950f',
  head_branch: 'main',
  event: 'workflow_dispatch',
  path: '.github/workflows/phase-p-wave3-deploy.yml',
  workflow_id: 444756179,
  status: 'completed',
  conclusion: 'success',
}

export function verifyProtectedRun(run, now = Date.now()) {
  for (const [field, value] of Object.entries(expected)) {
    if (run?.[field] !== value) throw new Error(`Protected third-wave ${field} differs from fixed release`)
  }
  const completedAt = Date.parse(run.updated_at)
  if (!Number.isFinite(completedAt) || completedAt > now + 30000)
    throw new Error('Protected third-wave completion timestamp is invalid')
  return Math.max(0, Math.ceil((completedAt + 300000 - now) / 1000))
}

if (process.argv[1]?.endsWith('/verify-wave3-delayed-trigger.mjs')) {
  if (process.argv[2] !== String(expected.id) || process.env.GITHUB_REF !== 'refs/heads/main' ||
      !process.env.GH_TOKEN || !process.env.GITHUB_OUTPUT)
    throw new Error('Read-only audit requires the exact run ID, main, token and output file')
  const response = await fetch(`https://api.github.com/repos/Nandemo-lab/car-evolution/actions/runs/${expected.id}`, {
    headers: { Authorization: `Bearer ${process.env.GH_TOKEN}`, Accept: 'application/vnd.github+json' },
    signal: AbortSignal.timeout(15000),
  })
  if (!response.ok) throw new Error(`Protected run lookup failed: HTTP ${response.status}`)
  const run = await response.json()
  const waitSeconds = verifyProtectedRun(run)
  await appendFile(process.env.GITHUB_OUTPUT, `wait_seconds=${waitSeconds}\n`)
  console.log(JSON.stringify({ releaseRun: run.id, completedAt: run.updated_at, waitSeconds }))
}
