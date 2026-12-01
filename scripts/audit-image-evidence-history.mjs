import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const read = path => readFileSync(resolve(root, path), 'utf8').trimEnd().split(/\r?\n/).map(line => line.split('\t'))
const known = new Set(['VERIFIED', 'PARTIAL', 'MISMATCH', 'HOLD', 'UNVERIFIED', 'CORRECTED'])

export function auditMismatchSourceReferences(registry, sources) {
  const mismatches = new Set(registry.slice(1).filter(row => row[3] === 'MISMATCH').map(row => row[0]))
  const basenameCounts = new Map()
  for (const [path] of registry.slice(1)) {
    const basename = path.split('/').at(-1)
    basenameCounts.set(basename, (basenameCounts.get(basename) || 0) + 1)
  }
  return sources.flatMap(([file, content]) => [...mismatches]
    // Unique filenames also catch a path assembled from a directory and basename.
    // Shared generic filenames must carry their parent folder to avoid false matches.
    .filter(path => {
      const basename = path.split('/').at(-1)
      const escaped = basename.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      const standalone = new RegExp(`(?<![A-Za-z0-9-])${escaped}(?![A-Za-z0-9-])`)
      return content.includes(path) || ((basenameCounts.get(basename) || 0) === 1 && standalone.test(content))
    })
    .map(path => `mismatched image referenced in ${file}: ${path}`))
}

function sourceFiles(path, prefix = '') {
  return readdirSync(path, { withFileTypes: true }).flatMap(entry => {
    const relative = `${prefix}${entry.name}`
    if (entry.isDirectory()) return sourceFiles(resolve(path, entry.name), `${relative}/`)
    return /\.(?:js|jsx|ts|tsx|css|html)$/.test(entry.name)
      ? [[relative, readFileSync(resolve(path, entry.name), 'utf8')]] : []
  })
}

export function auditImageEvidence({ registry, baseline, history, manifest }) {
  const errors = []
  const current = new Map()
  const initial = new Map()
  const events = new Map()
  const approved = new Set([...manifest.matchAll(/^[a-f0-9]{64}  public\/(.+)$/gm)].map(match => `/${match[1]}`))
  for (const row of registry.slice(1)) {
    const [path, , , status] = row
    if (current.has(path)) errors.push(`duplicate image registry path: ${path}`)
    if (!known.has(status)) errors.push(`invalid image status: ${path}`)
    if (!approved.has(path)) errors.push(`registry path absent from approved assets: ${path}`)
    current.set(path, status)
  }
  for (const [path, status] of baseline.slice(1)) {
    if (initial.has(path)) errors.push(`duplicate baseline path: ${path}`)
    if (!known.has(status)) errors.push(`invalid baseline status: ${path}`)
    initial.set(path, status)
  }
  for (const [path, from, to, epoch, date, reason, source, commit] of history.slice(1)) {
    if (!path || !known.has(from) || !known.has(to) || from === to || !['BEFORE_BASELINE', 'AFTER_BASELINE'].includes(epoch) || !/^\d{4}-\d\d-\d\d$/.test(date) || !reason || !source.startsWith('https://') || !/^[a-f0-9]{7,40}$/.test(commit)) {
      errors.push(`incomplete status transition: ${path}`)
    }
    if (!events.has(path)) events.set(path, [])
    events.get(path).push({ from, to, epoch })
  }
  for (const [path, status] of initial) {
    if (!current.has(path)) errors.push(`baseline image removed from registry: ${path}`)
    let expected = status
    let seenPostBaseline = false
    for (const event of events.get(path) || []) {
      if (event.epoch === 'BEFORE_BASELINE') {
        if (seenPostBaseline || event.to !== status) errors.push(`invalid pre-baseline correction: ${path}`)
        continue
      }
      seenPostBaseline = true
      if (event.from !== expected) errors.push(`transition skips known state: ${path} (${expected} -> ${event.to})`)
      expected = event.to
    }
    if (expected !== current.get(path)) errors.push(`unrecorded image status change: ${path} (${expected} vs ${current.get(path)})`)
  }
  for (const [path, status] of current) {
    if (!initial.has(path)) {
      const changes = events.get(path) || []
      if (!changes.length) {
        if (!['HOLD', 'UNVERIFIED'].includes(status)) errors.push(`new image promoted without baseline review: ${path}`)
        continue
      }
      // Assets added to the approved inventory after the frozen baseline may be
      // reviewed later. Require a continuous history beginning at UNVERIFIED;
      // do not let a newly registered image silently start as verified.
      let expected = 'UNVERIFIED'
      for (const event of changes) {
        if (event.epoch !== 'AFTER_BASELINE' || event.from !== expected) {
          errors.push(`new image transition skips known state: ${path}`)
        }
        expected = event.to
      }
      if (expected !== status) errors.push(`new image promoted without baseline review: ${path}`)
    }
  }
  return { approved: approved.size, registered: current.size,
    unregistered: [...approved].filter(path => !current.has(path)).sort(),
    statuses: Object.fromEntries([...known].map(status => [status, [...current.values()].filter(value => value === status).length])), errors }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const registry = read('docs/product/vehicle-image-verification-registry.tsv')
  const result = auditImageEvidence({
    registry,
    baseline: read('docs/product/vehicle-image-status-baseline-2026-11-30.tsv'),
    history: read('docs/product/vehicle-image-status-history.tsv'),
    manifest: readFileSync(resolve(root, 'docs/operations/approved-asset-sha256.txt'), 'utf8'),
  })
  result.errors.push(...auditMismatchSourceReferences(registry, [
    ['vite.config.js', readFileSync(resolve(root, 'vite.config.js'), 'utf8')],
    ...sourceFiles(resolve(root, 'src'), 'src/'),
    ...sourceFiles(resolve(root, 'production'), 'production/'),
    ...readdirSync(root).filter(name => name.endsWith('.html')).map(name => [name, readFileSync(resolve(root, name), 'utf8')]),
    ...readdirSync(resolve(root, 'cars')).filter(name => name.endsWith('.html')).map(name => [`cars/${name}`, readFileSync(resolve(root, 'cars', name), 'utf8')]),
  ]))
  if (process.argv[2] === '--inventory' && process.argv[3]) {
    writeFileSync(resolve(process.argv[3]), 'path\treview_state\tnote\n' + result.unregistered.map(path =>
      `${path}\tUNREGISTERED\t既存357画像の保全対象。外観仕様照合または非車両画像の対象外判定を個別に行う。`).join('\n') + (result.unregistered.length ? '\n' : ''))
  }
  console.log(JSON.stringify({ approved: result.approved, registered: result.registered, unregistered: result.unregistered.length, statuses: result.statuses, errors: result.errors }, null, 2))
  if (result.errors.length) process.exitCode = 1
}
