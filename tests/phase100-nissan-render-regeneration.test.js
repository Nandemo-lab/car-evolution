import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { nissanOtherRegenerationSupplements } from '../src/data/nissan-other-regeneration-supplements.js'

const retained = [
  ['render-visual-change-guides.mjs', 'serena-c25-2005-vs-2007-face', '関連する購入比較'],
  ['render-grade-visual-guides.mjs', 'serena-c27-standard-vs-highwaystar', '2021年アーバンクロム'],
  ['render-safety-guides.mjs', 'serena-c26-2013-2015-20s-emergency-brake', 'Sエディションは20Sより車幅'],
  ['render-safety-guides.mjs', 'kicks-p15-2020-2022-propilot-fcw', '同じ年式と仕様で選ぶ'],
  ['render-safety-guides.mjs', 'serena-c27-c28-propilot-used-check', '2020年C27のG・4WD'],
  ['render-powertrain-guides.mjs', 'serena-c28-gas-vs-epower-choice', 'マルチボックスの定員'],
]

test('Nissan visual, safety and powertrain decisions survive regeneration', () => {
  for (const [script, slug, detail] of retained) {
    assert.ok(JSON.stringify(nissanOtherRegenerationSupplements[slug])?.includes(detail), `${slug}: source must own published decision`)
    const result = spawnSync(process.execPath, [new URL(`../scripts/${script}`, import.meta.url).pathname, `--slug=${slug}`, '--check'], { encoding: 'utf8' })
    assert.equal(result.status, 0, `${slug}: rendered page differs: ${result.stderr}`)
  }
})
