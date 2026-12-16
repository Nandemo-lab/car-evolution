import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { phaseTNboxCx5Buyers } from '../src/data/phase-t-nbox-cx5-buyers.js'

test('five exact-year N-BOX and CX-5 guides answer different purchase questions with official sources and model links', async () => {
  assert.equal(phaseTNboxCx5Buyers.length, 5)
  assert.equal(new Set(phaseTNboxCx5Buyers.map(page => page.slug)).size, 5)
  for (const page of phaseTNboxCx5Buyers) {
    assert.ok(page.sources.length >= 3 && page.sources.every(([, url]) => url.startsWith('https://')))
    assert.ok(page.facts.length >= 5 && page.inspection.length > 70 && page.fieldCheck.length > 70 && page.decision.length > 70)
    const html = await readFile(new URL(`../${page.slug}.html`, import.meta.url), 'utf8')
    const model = await readFile(new URL(`../cars/${page.car}.html`, import.meta.url), 'utf8')
    assert.ok(model.includes(`href="/${page.slug}.html"`))
    assert.ok(html.includes(`src="${page.image}"`))
    assert.ok(html.includes(`href="${page.next}"`))
    assert.ok(html.includes('車検証'))
    execFileSync(process.execPath, [new URL('../scripts/render-phase-t-nbox-cx5-buyers.mjs', import.meta.url).pathname, '--check', `--slug=${page.slug}`])
  }
  const [jf2, jf3, kfDrive, kfKm, kmGrades] = phaseTNboxCx5Buyers
  assert.match(jf2.answer, /1800mm.*1815mm.*15mm超過/)
  assert.match(jf3.answer, /JC08.*WLTC.*直接比較できません|測定方式が違うため.*燃料費差として扱えません/)
  assert.match(kfDrive.answer, /13\.8km\/L.*13\.0km\/L/)
  assert.match(kfKm.answer, /115mm.*15mm.*5mm/)
  assert.match(kmGrades.answer, /サンルーフなし.*14\.2km\/L/)
})
