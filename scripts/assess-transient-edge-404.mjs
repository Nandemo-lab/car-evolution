import { readFile } from 'node:fs/promises'

export function assessTransientEdge404(audit, diagnostic, expectedVersion) {
  const errors = audit?.errors
  if (!Array.isArray(errors) || !errors.length || !Array.isArray(diagnostic?.failedPaths) ||
      !diagnostic.complete || diagnostic.omittedFailedPaths?.length || diagnostic.verifierErrors?.length !== 2 * diagnostic.failedPaths.length)
    throw new Error('Incomplete first failure or edge diagnostic')
  const failed = new Set(diagnostic.failedPaths)
  if (!failed.size || [...failed].some(path => !/^\/[a-z0-9/-]+\.html$/.test(path)) ||
      errors.length !== failed.size * 2 ||
      [...failed].some(path => !errors.includes(`${path}: HTTP 404`) || !errors.includes(`${path}: canonical`)) ||
      errors.some(error => ![...failed].some(path => error === `${path}: HTTP 404` || error === `${path}: canonical`)))
    throw new Error('First audit contains another error or does not match failed URLs')
  if (audit.edgeFailures?.length !== failed.size || [...failed].some(path => {
    const row = audit.edgeFailures.find(row => row.path === path)
    return row?.status !== 404 || row.selfCanonical !== false ||
      !/^[0-9a-f]{64}$/.test(row.responseSha256 ?? '') ||
      !row.headers?.['cf-ray'] || !row.observedAt
  })) throw new Error('Initial 404 edge response evidence is missing')
  const versions = diagnostic.activeWorker?.versions
  if (diagnostic.activeWorker?.apiStatus !== 200 ||
      diagnostic.activeWorker.expectedVersion !== expectedVersion ||
      versions?.length !== 1 || versions[0].version_id !== expectedVersion || versions[0].percentage !== 100)
    throw new Error('Active Worker differs from the reviewed new version')
  for (const path of failed) {
    const row = diagnostic.rows?.find(row => row.path === path)
    if (!row?.matchesPackagedBytes || !/^[0-9a-f]{64}$/.test(row.packagedSha256) ||
        row.ordinary?.status !== 200 || row.noCache?.status !== 200 ||
        row.ordinary.responseSha256 !== row.packagedSha256 ||
        row.noCache.responseSha256 !== row.packagedSha256)
      throw new Error(`Edge diagnostic does not prove current packaged bytes: ${path}`)
  }
  return { retryablePaths: [...failed] }
}

if (process.argv[1]?.endsWith('/assess-transient-edge-404.mjs')) {
  const [auditFile, diagnosticFile, expectedVersion] = process.argv.slice(2)
  if (!auditFile || !diagnosticFile || !/^[0-9a-f-]{36}$/.test(expectedVersion ?? ''))
    throw new Error('usage: assess-transient-edge-404.mjs AUDIT_LOG EDGE_JSON EXPECTED_WORKER_VERSION')
  const lines = (await readFile(auditFile, 'utf8')).trim().split(/\r?\n/)
  const audit = JSON.parse(lines.findLast(line => line.startsWith('{')) ?? '{}')
  const diagnostic = JSON.parse(await readFile(diagnosticFile, 'utf8'))
  console.log(JSON.stringify(assessTransientEdge404(audit, diagnostic, expectedVersion)))
}
