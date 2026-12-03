import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'
import { nissanGradeRegenerationSupplements } from '../src/data/nissan-grade-regeneration-supplements.js'

const retained = [
  ['elgrand-e52-vip-four-vs-seven-seat-used', 'VIPという名前より乗車人数'],
  ['elgrand-e52-2010-rider-vs-2020-autech-used', '専用外装だけでなく、ベース車'],
  ['elgrand-e52-2015-step-vs-slide-up-seat-care', '利用する席と介助者'],
  ['roox-b4-2020-vs-2023-comfort-pack-rear', '後席用品の装着'],
  ['kicks-p15-2020-vs-2022-epower-motor-ff', '38,500円'],
  ['serena-c27-2018-vs-c28-2023-epower-engine', '同じ「e-POWER」の広告'],
  ['serena-c28-2026-x-xv-package-weight-seat-fuel', '211,200円'],
  ['serena-c27-2018-autech-vs-sports-spec', '通常AUTECHとSPORTS SPEC'],
  ['roox-bb-2026-x-turbo-vs-highwaystar', '224,400円'],
  ['roox-bb-standard-vs-highwaystar', '4WDの高さが20mm'],
  ['kicks-p16-rock-creek-vs-x', 'Utility Specを同じ駆動'],
  ['serena-c28-2022-vs-2025-face', '改良後の見積りではカメラ'],
]

test('Nissan grade decisions preserve published buyer evidence on regeneration', () => {
  for (const [slug, detail] of retained) {
    const guide = gradeDecisionGuides.find(row => row.slug === slug)
    assert.ok(guide && JSON.stringify(nissanGradeRegenerationSupplements[slug]).includes(detail), `${slug}: source must retain the published evidence`)
    const result = spawnSync(process.execPath, [new URL('../scripts/render-grade-decision-guides.mjs', import.meta.url).pathname, `--slug=${slug}`, '--check'], { encoding: 'utf8' })
    assert.equal(result.status, 0, `${slug}: regeneration differs: ${result.stderr}`)
  }
})
