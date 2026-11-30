import test from 'node:test'
import assert from 'node:assert/strict'
import { unpublishedVehicles } from '../src/data/unpublished-vehicles.js'
import { stagedModelReadiness } from '../scripts/staged-model-readiness.mjs'

test('eighteen editorial routes hold forty-two distinct jobs and cannot be promoted by file presence alone', () => {
  const report = stagedModelReadiness(unpublishedVehicles)
  assert.deepEqual(report.errors, [])
  assert.equal(report.stagedModels, 18)
  assert.equal(report.imageJobs, 42)
  assert.ok(report.exactSpecStages >= 5)
  for (const model of report.rows) {
    assert.equal(model.public, false)
    assert.equal(model.imageJobs.length, model.stages)
    assert.ok(model.releaseGaps.includes('manufacturer photo and grade-by-grade visual approval'))
    assert.ok(model.imageJobs.every(job => job.source.startsWith('https://') && job.grade))
  }
})

test('a staged model mistakenly placed in the public tree fails before release', () => {
  const report = stagedModelReadiness(unpublishedVehicles, {
    hasFile: path => path.endsWith('/src/cars/fit.js') || path.endsWith('/drafts/models/fit.html'),
    readFile: () => '公開検索・比較・サイトマップへ登録しません /cars/fit.html',
  })
  assert.match(report.errors.join('\n'), /staged vehicle entered public tree: fit/)
})
