import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { unpublishedVehicles } from '../src/data/unpublished-vehicles.js'
import { auditStagedActivation } from '../scripts/staged-image-activation.mjs'

const parse = () => {
  const [heading, ...lines] = readFileSync(new URL('../drafts/image-prompts/activation-evidence.tsv', import.meta.url), 'utf8').trimEnd().split('\n')
  const keys = heading.split('\t')
  return lines.map(line => Object.fromEntries(line.split('\t').map((value, index) => [keys[index], value])))
}

test('all 42 prior jobs stay blocked until their actual files, grade specs and visual evidence exist', () => {
  const evidence = parse()
  const report = auditStagedActivation(unpublishedVehicles, evidence)
  assert.deepEqual(report.errors, [])
  assert.equal(report.plannedModels, 18)
  assert.equal(report.plannedImages, 42)
  assert.equal(report.rows.filter(row => row.eligibleForPromotion).length, 0)
  assert.equal(new Set(evidence.map(row => row.path)).size, 42)
})

test('hash and individual photo approval guard a prepared model', () => {
  const model = structuredClone(unpublishedVehicles[0])
  model.generations = model.generations.map(stage => ({ ...stage, verifiedSpec: { grade: 'G' } }))
  const bytes = Buffer.from('test image bytes')
  const evidence = model.images.plannedFiles.map(file => ({
    path: `/images/cars/${model.slug}/${file.filename}`, result: 'APPROVED',
    sha256: createHash('sha256').update(bytes).digest('hex'),
    official_photo_url: file.referenceURL, confirmed_grade: file.grade, confirmed_color: '白',
    visual_cues: '灯火、グリル、側面を写真と個別照合', reviewed_at: '2026-11-30',
  }))
  const io = { hasFile: path => !path.includes('/public/'), readFile: () => bytes }
  assert.equal(auditStagedActivation([model], evidence, io).rows[0].eligibleForPromotion, true)
  evidence[0].sha256 = '0'.repeat(64)
  const mismatch = auditStagedActivation([model], evidence, io)
  assert.match(mismatch.errors.join('\n'), /image evidence hash mismatch/)
  assert.equal(mismatch.rows[0].eligibleForPromotion, false)
  evidence[0].result = 'WAITING'
  assert.equal(auditStagedActivation([model], evidence, io).rows[0].eligibleForPromotion, false)
})

test('an unrelated or lookalike photo domain cannot approve a draft vehicle', () => {
  const model = structuredClone(unpublishedVehicles[0])
  model.generations = model.generations.map(stage => ({ ...stage, verifiedSpec: { grade: 'G' } }))
  const bytes = Buffer.from('image')
  const evidence = model.images.plannedFiles.map(file => ({ path: `/images/cars/${model.slug}/${file.filename}`,
    result: 'APPROVED', sha256: createHash('sha256').update(bytes).digest('hex'),
    official_photo_url: file.referenceURL, confirmed_grade: file.grade, confirmed_color: '白',
    visual_cues: '正面の灯火とグリルを照合', reviewed_at: '2026-11-30' }))
  const io = { hasFile: path => !path.includes('/public/'), readFile: () => bytes }
  evidence[0].official_photo_url = 'https://global.honda.example.com/photo'
  assert.match(auditStagedActivation([model], evidence, io).errors.join('\n'), /incomplete visual approval/)
  evidence[0].official_photo_url = 'https://unrelated.example/photo'
  assert.equal(auditStagedActivation([model], evidence, io).rows[0].eligibleForPromotion, false)
  evidence[0].official_photo_url = model.images.plannedFiles[0].referenceURL
  assert.equal(auditStagedActivation([model], evidence, io).rows[0].eligibleForPromotion, true)
  evidence[0].confirmed_grade = '別グレード'
  assert.match(auditStagedActivation([model], evidence, io).errors.join('\n'), /incomplete visual approval/)
  evidence[0].confirmed_grade = model.images.plannedFiles[0].grade
  const leaked = auditStagedActivation([model], evidence, { ...io, hasFile: () => true })
  assert.match(leaked.errors.join('\n'), /unapproved image entered public assets/)
  assert.equal(leaked.rows[0].eligibleForPromotion, false)
})
