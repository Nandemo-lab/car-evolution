import { mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const historical = [
  '/legacy-bl-2006-20i-vs-20r-at-running-cost.html',
  '/legacy-bl-2006-20gt-vs-specb-5at.html',
  '/legacy-bl-2005-20gt-vs-specb-at-tire.html',
  '/alphard-20-2008-350x-vs-350s-ff-eight.html',
  '/alphard-20-2008-350g-vs-l-ff-seven-roof.html',
]
const historicSet = new Set(historical)
const headerAllowlist = new Set(['cf-ray', 'cf-cache-status', 'age', 'content-type'])
const safeName = value => /^[a-zA-Z0-9_./-]{1,180}$/.test(value) && !/secret|token|password|credential|private/i.test(value)
const safeKey = value => /^[a-zA-Z][a-zA-Z0-9_-]{0,60}$/.test(value) && !/secret|token|password|auth|cookie|private|api.?key|bearer/i.test(value)
const hexDigest = value => typeof value === 'string' && /^[a-fA-F0-9]{64}$/.test(value)

function historicalPath(value) {
  if (typeof value !== 'string') return null
  try {
    const url = new URL(value, 'https://carvista.jp')
    return url.origin === 'https://carvista.jp' && !url.search && !url.hash &&
      historicSet.has(url.pathname) ? url.pathname : null
  } catch { return null }
}
function safeHeaders(headers) {
  if (!headers || typeof headers !== 'object' || Array.isArray(headers)) return {}
  const allowed = {}
  for (const [name, value] of Object.entries(headers)) {
    const key = name.toLowerCase()
    if (!headerAllowlist.has(key) || typeof value !== 'string') continue
    const valid = key === 'cf-ray' ? /^[0-9a-f]{8,32}-[a-z]{3,6}$/i.test(value) :
      key === 'cf-cache-status' ? /^(?:HIT|MISS|DYNAMIC|EXPIRED|STALE|BYPASS|REVALIDATED|UPDATING|NONE|UNKNOWN)$/.test(value) :
      key === 'age' ? /^[0-9]{1,10}$/.test(value) :
      /^(?:text\/html|application\/xml|text\/xml)(?:; charset=utf-8)?$/i.test(value)
    if (valid) allowed[key] = value
  }
  return allowed
}
async function filesUnder(dir, base = dir) {
  const found = []
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) found.push(...await filesUnder(full, base))
    else if (entry.isFile()) found.push({ full, name: relative(base, full) })
  }
  return found
}

export async function inspectEvidence(directory, downloadOutcome = 'success') {
  const root = resolve(directory)
  const files = []
  const keySet = new Set()
  const foundHttp = []
  const manifestHashes = []
  const foundFiles = downloadOutcome === 'success' ?
    await filesUnder(root).catch(error => error.code === 'ENOENT' ? [] : Promise.reject(error)) : []
  for (const { full, name } of foundFiles) {
    const size = (await stat(full)).size
    if (!safeName(name) || size > 1024 * 1024) {
      files.push({ name: '[unsafe-or-large-file]', bytes: size })
      continue
    }
    const bytes = await readFile(full)
    const entry = { name, bytes: bytes.length,
      historicalMentions: historical.filter(path => bytes.includes(Buffer.from(path))) }
    files.push(entry)
    if (!name.endsWith('.json')) continue
    let data
    try { data = JSON.parse(bytes.toString('utf8')) } catch { entry.jsonParseFailed = true; continue }
    const visit = (node, contextPath = null, depth = 0) => {
      if (depth > 16 || !node || typeof node !== 'object') return
      if (Array.isArray(node)) {
        for (const child of node.slice(0, 3000)) visit(child, contextPath, depth + 1)
        return
      }
      const ownPath = [node.path, node.url, node.pathname, node.request?.url]
        .map(historicalPath).find(Boolean) || contextPath
      for (const [key, value] of Object.entries(node)) {
        if (safeKey(key)) keySet.add(key)
        if (key === 'assetManifestSha256' && hexDigest(value)) {
          manifestHashes.push({ file: name, field: 'assetManifestSha256', sha256: value.toLowerCase() })
        }
        if (value && typeof value === 'object') visit(value, historicalPath(key) || ownPath, depth + 1)
      }
      if (!ownPath) return
      const response = node.response && typeof node.response === 'object' ? node.response : node
      const status = response.status ?? response.httpStatus ?? response.http_status
      const headers = safeHeaders(response.headers)
      const hashes = hexDigest(response.responseSha256) ?
        { responseSha256: response.responseSha256.toLowerCase() } : {}
      if ((Number.isInteger(status) && status >= 100 && status <= 599) ||
          Object.keys(headers).length || Object.keys(hashes).length) {
        foundHttp.push({ path: ownPath, ...(Number.isInteger(status) ? { status } : {}),
          headers, hashes, file: name })
      }
    }
    visit(data)
  }
  return { sourceRunId: 47932054059, artifactId: 16111471433,
    available: downloadOutcome === 'success' && foundFiles.length > 0,
    files, jsonKeys: [...keySet].sort().slice(0, 180),
    historicalHttp: foundHttp.slice(0, 50), manifestHashes: manifestHashes.slice(0, 50),
    limitations: 'Only allowlisted fields shown; absence in this summary is not proof the original response lacked them.' }
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))) {
  const [directory, output, outcome] = process.argv.slice(2)
  if (!directory || !output) throw new Error('usage: inspect-wave3-evidence.mjs EXTRACTED_ARTIFACT SUMMARY_JSON')
  const report = await inspectEvidence(directory, outcome ?? 'success')
  await mkdir(dirname(output), { recursive: true })
  await writeFile(output, JSON.stringify(report, null, 2) + '\n')
  console.log(JSON.stringify(report))
  if (!report.available) process.exitCode = 1
}
