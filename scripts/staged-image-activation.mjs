import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { unpublishedVehicles } from '../src/data/unpublished-vehicles.js'

const root = fileURLToPath(new URL('../', import.meta.url))
const manufacturerHosts = {
  Honda: ['global.honda', 'honda.co.jp'], Nissan: ['global.nissannews.com', 'nissan.co.jp', 'nissan-global.com'],
  Suzuki: ['suzuki.co.jp'], Toyota: ['global.toyota', 'toyota.jp'],
  Mazda: ['newsroom.mazda.com', 'mazda.co.jp'], Mitsubishi: ['mitsubishi-motors.com', 'mitsubishi-motors.co.jp'],
  Subaru: ['subaru.co.jp', 'subaru.jp'], Daihatsu: ['daihatsu.com', 'daihatsu.co.jp'],
}

function officialPhotoHost(url, maker) {
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'https:' && (manufacturerHosts[maker] || [])
      .some(host => parsed.hostname === host || parsed.hostname.endsWith(`.${host}`))
  } catch { return false }
}

export function auditStagedActivation(models, evidence, { hasFile = existsSync, readFile = readFileSync } = {}) {
  const errors = []
  const jobs = new Map()
  const seen = new Set()
  for (const model of models) for (const file of model.images.plannedFiles) {
    const path = `/images/cars/${model.slug}/${file.filename}`
    if (!/^[a-z0-9-]+\.(?:png|webp)$/.test(file.filename) || !file.filename.startsWith(`${model.slug}-`)) errors.push(`invalid review filename: ${path}`)
    if (jobs.has(path)) errors.push(`duplicate job: ${path}`)
    jobs.set(path, { model, file })
  }
  for (const row of evidence) {
    if (seen.has(row.path)) errors.push(`duplicate evidence: ${row.path}`)
    seen.add(row.path)
    if (!jobs.has(row.path)) errors.push(`unplanned image evidence: ${row.path}`)
  }
  const rows = models.map(model => {
    const gaps = []
    if (model.generations.some(stage => !stage.verifiedSpec)) gaps.push('grade-specific official specifications')
    for (const file of model.images.plannedFiles) {
      const path = `/images/cars/${model.slug}/${file.filename}`
      const row = evidence.find(item => item.path === path)
      if (!row) { errors.push(`missing image evidence: ${path}`); gaps.push(path); continue }
      // Receiving an image is not publication. Store it outside Vite public,
      // then separately promote only after the grade and visual review passes.
      const asset = resolve(root, `drafts/image-candidates${path}`)
      if (hasFile(resolve(root, `public${path}`))) {
        errors.push(`unapproved image entered public assets: ${path}`)
        gaps.push(`${path}: public before promotion`)
      }
      if (!hasFile(asset)) { gaps.push(`${path}: image missing`); continue }
      if (row.result !== 'APPROVED') { gaps.push(`${path}: visual result ${row.result}`); continue }
      if (!officialPhotoHost(row.official_photo_url, model.maker) || row.confirmed_grade !== file.grade ||
          !row.confirmed_color || !row.visual_cues || !/^\d{4}-\d\d-\d\d$/.test(row.reviewed_at) ||
          /未確定|照合待ち|制作前/.test(`${row.confirmed_grade} ${row.confirmed_color}`)) {
        errors.push(`incomplete visual approval: ${path}`)
        gaps.push(`${path}: evidence incomplete`)
        continue
      }
      const hash = createHash('sha256').update(readFile(asset)).digest('hex')
      if (hash !== row.sha256) {
        errors.push(`image evidence hash mismatch: ${path}`)
        gaps.push(`${path}: hash mismatch`)
      }
    }
    return { slug: model.slug, plannedRoute: model.plannedRoute, eligibleForPromotion: gaps.length === 0, gaps }
  })
  return { plannedModels: models.length, plannedImages: jobs.size, rows, errors }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const content = readFileSync(resolve(root, 'drafts/image-prompts/activation-evidence.tsv'), 'utf8').trimEnd().split(/\r?\n/)
  const headers = content.shift().split('\t')
  const evidence = content.map(line => Object.fromEntries(line.split('\t').map((value, index) => [headers[index], value])))
  const result = auditStagedActivation(unpublishedVehicles, evidence)
  console.log(JSON.stringify({ models: result.plannedModels, jobs: result.plannedImages,
    eligibleModels: result.rows.filter(row => row.eligibleForPromotion).map(row => row.slug),
    blockedModels: result.rows.filter(row => !row.eligibleForPromotion).map(row => row.slug), errors: result.errors }, null, 2))
  // Missing images are the expected editorial state. Structural errors are not.
  if (result.errors.length || result.plannedModels !== 18 || result.plannedImages !== 42) process.exitCode = 1
}
