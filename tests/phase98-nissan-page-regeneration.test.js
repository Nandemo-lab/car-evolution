import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { phase30Pages } from '../scripts/phase30-page-source.mjs'

const retained = [
  ['elgrand-e53-2026-autech-line-x-g-spec', '249,700円'],
  ['elgrand-e53-2026-step-type-vs-standard-boarding', 'ステップを使えない駐車場'],
  ['roox-bb-2026-x-ff-vs-4wd-winter-view', '助手席スライドアップシートでは4WD差'],
  ['kicks-p15-2020-x-vs-two-tone-interior', '中古の差額と補修費'],
  ['kicks-p15-2024-x-vs-autech-ff', '差額は駆動を固定'],
]

test('Nissan source-backed articles retain their specific purchase decisions', () => {
  for (const [slug, detail] of retained) {
    const page = phase30Pages.find(row => row.slug === slug)
    assert.ok(page?.afterSourcesHtml?.includes(detail), `${slug}: detail must be owned by source`)
    const result = spawnSync(process.execPath, [new URL('../scripts/generate-phase30-buyer-guides.mjs', import.meta.url).pathname, `--slug=${slug}`, '--check'], { encoding: 'utf8' })
    assert.equal(result.status, 0, `${slug}: generated article differs: ${result.stderr}`)
  }
})
