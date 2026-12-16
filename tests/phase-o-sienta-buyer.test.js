import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { generationComparisonHtml } from '../src/generation-comparison-html.js'
import firstSecond from '../src/data/comparisons/sienta-gen1-vs-gen2.js'
import prePost from '../src/data/comparisons/sienta-gen2-zenki-kouki.js'
import secondThird from '../src/data/comparisons/sienta-gen2-vs-gen3.js'

const handoff = html => [...html.matchAll(/href="(\/choose-two-vehicles\.html\?[^"]+)"/g)]
  .map(match => new URL(match[1].replaceAll('&amp;', '&'), 'https://carvista.jp'))
  .find(url => url.searchParams.has('candidates'))

test('2003, 2015, 2018 and 2022 Sienta examples remain exact catalog grades', () => {
  const earlier = availableComparisonSpecs('sienta', 0).find(row => row.id === 'representative')
  const later = availableComparisonSpecs('sienta', 1).find(row => row.id === 'representative')
  const facelift = availableComparisonSpecs('sienta', 1).find(row => row.id === 'toyota-201809-sienta-10117737')
  const latest = availableComparisonSpecs('sienta', 2).find(row => row.id === 'representative')
  assert.deepEqual([earlier?.seats, later?.seats, facelift?.seats, latest?.seats], [7, 7, 7, 7])
  assert.equal(facelift.code, 'DBA-NSP170G')
  assert.equal(facelift.drive, 'FF')
  assert.deepEqual(facelift.fuelEconomy, { cycle: 'JC08', kmPerL: 20.2 })
  assert.match(facelift.source, /201809\/10117737\/$/)
  const gen1 = generationComparisonHtml(firstSecond)
  const gen2 = generationComparisonHtml(prePost)
  const gen3 = generationComparisonHtml(secondThird)
  assert.match(gen1, /2015年7月G・DBA-NSP170G/)
  assert.match(gen1, /10・15モードとJC08の燃費は測定方式が違い/)
  assert.match(gen2, /2018年G・ガソリンFF個別諸元/)
  assert.match(gen2, /201809\/10117737\//)
  assert.match(gen3, /2015年JC08と2022年WLTCの燃費を直接引き算せず/)
  for (const [html, pair] of [[gen1, ['sienta:0:representative', 'sienta:1:representative']],
    [gen3, ['sienta:1:representative', 'sienta:2:representative']]]) {
    const url = handoff(html)
    assert.ok(url)
    assert.deepEqual(url.searchParams.get('candidates').split(','), pair)
  }
  assert.equal(handoff(gen2), undefined, 'same generation is not a supported two-car handoff')
})

test('2022 Sienta gasoline versus HEV and Z versus G keep useful buying conditions and follow-ups', async () => {
  const powertrain = await readFile(new URL('../sienta-10-gas-vs-hybrid-choice.html', import.meta.url), 'utf8')
  const grades = await readFile(new URL('../sienta-10-z-vs-g-grade.html', import.meta.url), 'utf8')
  assert.match(powertrain, /WLTC公表燃費/)
  assert.match(powertrain, /18\.3 km\/L/)
  assert.match(powertrain, /28\.2 km\/L/)
  assert.match(powertrain, /燃料代だけで35万円差を埋める条件/)
  assert.match(powertrain, /hybrid-purchase-gap-total-ownership\.html/)
  assert.match(grades, /発売時の本体価格/)
  assert.match(grades, /差22万円/)
  assert.match(grades, /202208\/10144763\//)
  assert.match(grades, /2025年のJUNOを選択肢に入れる場合/)
})
