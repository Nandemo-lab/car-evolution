import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { unpublishedVehicles } from '../src/data/unpublished-vehicles.js'

const root = fileURLToPath(new URL('../', import.meta.url))
const join = path => resolve(root, path)

export function stagedModelReadiness(models, { hasFile = existsSync, readFile = readFileSync } = {}) {
  const rows = []
  const allJobs = new Set()
  const errors = []
  for (const model of models) {
    const route = `/cars/${model.slug}.html`
    const draftPath = join(`drafts/models/${model.slug}.html`)
    const draft = hasFile(draftPath) ? readFile(draftPath, 'utf8') : ''
    const imageJobs = model.images.plannedFiles.map(file => {
      const path = `drafts/image-candidates/images/cars/${model.slug}/${file.filename}`
      if (allJobs.has(path)) errors.push(`duplicate image production job: ${path}`)
      allJobs.add(path)
      return { path, source: file.referenceURL, grade: file.grade, readyForVisualReview: hasFile(join(path)) }
    })
    const specStages = model.generations.filter(stage => stage.verifiedSpec).length
    const releaseGaps = []
    if (!draft.includes(route) || !draft.includes('公開検索・比較・サイトマップへ登録しません')) releaseGaps.push('draft route/exclusion review')
    if (imageJobs.some(job => !job.readyForVisualReview)) releaseGaps.push('planned image files')
    // A generated file's presence is never proof of an exact car/grade match.
    releaseGaps.push('manufacturer photo and grade-by-grade visual approval')
    if (specStages < model.generations.length) releaseGaps.push('remaining exact-grade specifications')
    if (hasFile(join(`src/cars/${model.slug}.js`)) || hasFile(join(`cars/${model.slug}.html`))) errors.push(`staged vehicle entered public tree: ${model.slug}`)
    rows.push({ slug: model.slug, name: model.name, plannedRoute: route, stages: model.generations.length,
      exactSpecStages: specStages, sources: model.sources.length, relatedPublished: model.relatedPublished,
      imageJobs, releaseGaps, public: false })
  }
  return { stagedModels: rows.length, imageJobs: allJobs.size, exactSpecStages: rows.reduce((sum, row) => sum + row.exactSpecStages, 0), rows, errors }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const report = stagedModelReadiness(unpublishedVehicles)
  if (process.argv[2]) writeFileSync(resolve(process.argv[2]), JSON.stringify(report, null, 2) + '\n')
  console.log(JSON.stringify({ stagedModels: report.stagedModels, imageJobs: report.imageJobs, exactSpecStages: report.exactSpecStages,
    imageFilesWaiting: report.rows.flatMap(row => row.imageJobs).filter(job => !job.readyForVisualReview).length,
    errors: report.errors }, null, 2))
  if (report.errors.length || report.stagedModels !== 18 || report.imageJobs !== 42) process.exitCode = 1
}
