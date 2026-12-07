import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { fixedThirdWaveBaseline, qualityHeldPaths } from '../scripts/phase-p-wave4-select.mjs'
import { baselineXml } from '../scripts/phase-o-wave3-select.mjs'

const wave2 = JSON.parse(await readFile(new URL('../docs/operations/phase-n-wave2-urls.json', import.meta.url)))
const wave3 = JSON.parse(await readFile(new URL('../docs/operations/phase-o-wave3-urls.json', import.meta.url)))
const all = [...wave3.baselinePaths, ...wave3.selected.map(row => row.path)]
const reviewed = JSON.parse(await readFile(new URL('../docs/operations/phase-p-wave4-urls.json', import.meta.url)))

test('reviewed fourth-wave scope holds weak cross-model guides without replacing the fixed 661', () => {
  assert.equal(reviewed.baselinePaths.length, 661)
  assert.equal(reviewed.targetCount, 195)
  assert.equal(reviewed.deferredCount, 140)
  assert.deepEqual(reviewed.qualityHeldPaths, qualityHeldPaths)
  assert.ok(qualityHeldPaths.every(path => reviewed.deferred.includes(path)))
  assert.ok(qualityHeldPaths.every(path => !reviewed.baselinePaths.includes(path)))
  assert.ok(qualityHeldPaths.every(path => !reviewed.selected.some(row => row.path === path)))
})

test('fourth-wave baseline preserves the fixed second and third waves exactly', () => {
  assert.equal(new Set(all).size, 661)
  assert.deepEqual(fixedThirdWaveBaseline(baselineXml(all), wave2, wave3), all)
  const missing = all.filter(path => path !== wave3.selected[0].path)
  assert.throws(() => fixedThirdWaveBaseline(baselineXml(missing), wave2, wave3), /omits a fixed/)
  assert.throws(() => fixedThirdWaveBaseline(baselineXml([...all, all[0]]), wave2, wave3), /duplicate sitemap URL/)
  assert.throws(() => fixedThirdWaveBaseline(baselineXml(all), wave2, {
    ...wave3, selected: [...wave3.selected.slice(1), wave3.selected[1]],
  }), /fixed second- or third-wave scope changed/)
})
