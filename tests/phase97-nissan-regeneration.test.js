import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { phase29Pages } from '../scripts/phase29-page-source.mjs'
import { phase30Pages } from '../scripts/phase30-page-source.mjs'
import { seatDriveDecisions } from '../src/data/seat-drive-decisions.js'

const cases = [
  ['phase29', 'elgrand-e53-2026-x-vs-g-e4orce-family', phase29Pages, 'プロパイロットプランG'],
  ['phase30', 'elgrand-e53-2026-vip-vs-g-rear-seat', phase30Pages, 'G e-4ORCEもVIP e-4ORCEも7人乗り'],
  ['seat-drive', 'kicks-p16-2026-x-simple-vs-g-ff-fuel', seatDriveDecisions, 'ナビゲーション by ZENRIN'],
]

test('Nissan purchase decisions survive regeneration from their source', () => {
  for (const [generator, slug, pages, condition] of cases) {
    const page = pages.find(candidate => candidate.slug === slug)
    assert.ok(page, slug)
    assert.ok(JSON.stringify(page).includes(condition), `${slug}: source must own the verified condition`)
    const html = readFileSync(new URL(`../${slug}.html`, import.meta.url), 'utf8')
    assert.ok(html.includes(condition), `${slug}: article must show the verified condition`)
    const script = generator === 'seat-drive' ? 'generate-seat-drive-decisions.mjs' : `generate-${generator}-buyer-guides.mjs`
    const checked = spawnSync(process.execPath, [new URL(`../scripts/${script}`, import.meta.url).pathname, `--slug=${slug}`, '--check'], { encoding: 'utf8' })
    assert.equal(checked.status, 0, `${slug}: regeneration differs from committed HTML: ${checked.stderr}`)
  }
})
