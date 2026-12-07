import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import comparison from '../src/data/comparisons/rav4-50-vs-60.js'
import { generationComparisonHtml } from '../src/generation-comparison-html.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'

const choiceLinks = html => [...html.matchAll(/href="(\/choose-two-vehicles\.html\?[^\"]+)"/g)].map(match => match[1].replaceAll('&amp;', '&'))

test('RAV4 comparison starts from its actual year-grade pair and separate AWD/trim decisions', () => {
  const html = generationComparisonHtml(comparison)
  assert.match(html, /最小回転半径5\.5mと2025年HEV Zの5\.7m/)
  assert.match(html, /\/rav4-50-2019-three-awd-systems-used-choice\.html/)
  assert.match(html, /\/rav4-60-2025-z-vs-adventure-grade\.html/)
  assert.match(html, /202512\/10161352\//)
  const exact = choiceLinks(html).find(url => url.includes('leftGrade=representative'))
  assert.ok(exact)
  const params = new URL(exact, 'https://carvista.jp').searchParams
  assert.equal(params.get('left'), 'rav4:0')
  assert.equal(params.get('right'), 'rav4:1')
  assert.equal(params.get('rightGrade'), 'catalog-202512-10161352')
  assert.equal(params.get('candidates'), 'rav4:0:representative,rav4:1:catalog-202512-10161352')
  for (const [generation, id] of [[0, params.get('leftGrade')], [1, params.get('rightGrade')]]) {
    assert.ok(availableComparisonSpecs('rav4', generation).some(row => row.id === id && row.source.startsWith('https://toyota.jp/ucar/')))
  }
})

test('PHV and Z versus Adventure handoffs keep different exact grade years and costs separate', async () => {
  const phv = await readFile(new URL('../rav4-50-hybrid-vs-phv-choice.html', import.meta.url), 'utf8')
  const grades = await readFile(new URL('../rav4-60-2025-z-vs-adventure-grade.html', import.meta.url), 'utf8')
  assert.match(phv, /201904\/10120929\//)
  assert.match(phv, /202006\/10129964\//)
  assert.match(phv, /6AA-AXAH54/)
  assert.match(phv, /6LA-AXAP54/)
  assert.match(phv, /電力消費率とHEVのガソリン燃費を同じkm\/L値として直接引き算しません/)
  assert.match(grades, /Zが45mm、Adventureが20mm/)
  assert.match(grades, /発売時の40万円の本体価格差を現時点の中古相場に置き換えず/)
  for (const [html, expected] of [[phv, ['rav4:0:representative', 'rav4:0:2020-phv-gz-4wd']],
    [grades, ['rav4:1:catalog-202512-10161352', 'rav4:1:catalog-202512-10161353']]]) {
    const exact = choiceLinks(html).find(url => url.includes('candidates='))
    assert.ok(exact)
    assert.deepEqual(new URL(exact, 'https://carvista.jp').searchParams.get('candidates').split(','), expected)
  }
})
