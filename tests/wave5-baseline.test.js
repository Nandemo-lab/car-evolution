import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { verifyWave5Baseline } from '../scripts/verify-wave5-baseline.mjs'

const fixed = JSON.parse(await readFile(
  new URL('./fixtures/phase-r-wave5-baseline-paths.json', import.meta.url), 'utf8'))
const origin = 'https://carvista.jp'
const sitemap = paths => `<?xml version="1.0"?><urlset>${paths
  .map(path => `<url><loc>${path.startsWith('https://') ? path : origin + path}</loc></url>`)
  .join('')}</urlset>`

test('real frozen 856 predecessor uses selection order, not published source order', () => {
  const frozen = fixed.baselinePaths
  assert.equal(frozen.length, 856)
  assert.equal(frozen.at(-1), '/levorg-vm-2014-16gt-eyesight-vs-gts.html')
  assert.ok(frozen.includes('/cars/super-one.html'))
  assert.ok(frozen.indexOf('/cars/super-one.html') < frozen.length - 1)
  // Vite's frozen sitemap generator places all root pages before /cars pages.
  const packagedOrder = [
    ...frozen.filter(path => !path.startsWith('/cars/')),
    ...frozen.filter(path => path.startsWith('/cars/')),
  ]
  assert.notDeepEqual(packagedOrder, frozen)
  assert.equal(verifyWave5Baseline(sitemap(packagedOrder), fixed).liveUrlCount, 856)
})

test('missing, substituted, duplicate, foreign and noncanonical live URLs fail closed', () => {
  const paths = fixed.baselinePaths
  for (const [name, urls] of [
    ['missing', paths.slice(0, -1)],
    ['substituted', [...paths.slice(0, -1), '/unreviewed.html']],
    ['duplicate', [...paths.slice(0, -1), paths[0]]],
    ['foreign', paths.map((path, i) => i === 3 ? 'https://other.example' + path : path)],
    ['query', paths.map((path, i) => i === 3 ? origin + path + '?x=1' : path)],
  ]) {
    assert.throws(() => verifyWave5Baseline(sitemap(urls), fixed), undefined, name)
  }
})

test('changed manifest identity cannot bypass the gate', () => {
  assert.throws(() => verifyWave5Baseline(sitemap(fixed.baselinePaths),
    { ...fixed, sourceCandidateSha: '0'.repeat(40) }), /Frozen fifth-wave identity/)
  assert.throws(() => verifyWave5Baseline(sitemap(fixed.baselinePaths),
    { ...fixed, selected: fixed.selected.slice(1) }), /Frozen fifth-wave identity/)
})
