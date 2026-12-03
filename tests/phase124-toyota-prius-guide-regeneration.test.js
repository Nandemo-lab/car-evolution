import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { seatDriveDecisions } from '../src/data/seat-drive-decisions.js'

for (const [slug, title, phrases] of [
  ['prius-50-2015-s-vs-s-touring-parking-turn', '同じ外形でも切り返し条件は同じでない', ['5.1m', '5.4m', '17インチ', '切り返し回数']],
  ['prius-50-2015-s-ff-vs-four-winter-fuel', '車高制限の境界を数値で先に見る', ['1472mm', '3mm超過', '1500mm', '25mm下回る']],
]) {
  test(`${slug}: individual parking judgment survives regeneration`, async () => {
    const guide = seatDriveDecisions.find(item => item.slug === slug)
    assert.equal(guide.supplement?.title, title)
    const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
    assert.equal(html.split(`<h2>${title}</h2>`).length - 1, 1)
    for (const phrase of phrases) assert.ok(html.includes(phrase), phrase)
    execFileSync(process.execPath, [new URL('../scripts/generate-seat-drive-decisions.mjs', import.meta.url).pathname, '--check', `--slug=${slug}`])
  })
}
