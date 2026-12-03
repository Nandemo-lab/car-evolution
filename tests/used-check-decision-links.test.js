import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import nBox from '../src/cars/n-box.js'
import voxy from '../src/cars/voxy.js'
import { availableComparisonSpecs, parseComparisonQuery } from '../src/compare-selection.js'
import { verifiedVehicleRows } from '../src/verified-vehicle-filter.js'
import { selectCandidateKeys } from '../src/vehicle-selection-journey.js'

test('N-BOX used guide keeps its official example in the comparison shortlist', async () => {
  const html = await readFile(new URL('../n-box-jf1-used-check.html', import.meta.url), 'utf8')
  const spec = availableComparisonSpecs('n-box', 0).find(row => row.id === 'honda-201511-nbox-c-ff')
  assert.ok(spec?.source && html.includes(spec.source))
  assert.match(html, /DBA-JF1、4人乗り、全長3395 × 全幅1475 × 全高1780 mm/)
  const href = html.match(/href="(\/choose-two-vehicles\.html\?candidates=[^"]+)"/)?.[1]
  assert.ok(href)
  const key = new URLSearchParams(href.split('?')[1].replaceAll('&amp;', '&')).get('candidates')
  assert.deepEqual(selectCandidateKeys(key, verifiedVehicleRows([{ ...nBox, slug: 'n-box' }])), [`n-box:0:${spec.id}`])
})

test('Voxy used guide opens the exact drivetrain pair and routes seat choice to its own guide', async () => {
  const html = await readFile(new URL('../voxy-80-used-check.html', import.meta.url), 'utf8')
  const ids = ['catalog-201901-10119383', 'catalog-201901-10119384']
  const specs = ids.map(id => availableComparisonSpecs('voxy', 2).find(row => row.id === id))
  assert.ok(specs.every(spec => spec?.source && html.includes(spec.source)))
  assert.deepEqual(specs.map(spec => [spec.seats, spec.drive, spec.height]), [[7, 'FF', 1825], [7, '4WD', 1870]])
  assert.deepEqual(specs.map(spec => spec.fuelEconomy?.kmPerL), [16, 14.8])
  const links = [...html.matchAll(/href="(\/choose-two-vehicles\.html\?left=voxy[^"]+)"/g)].map(([, href]) => href.replaceAll('&amp;', '&'))
  const drivetrainLinks = links.filter(href => href.includes(`leftGrade=${ids[0]}`) && href.includes(`rightGrade=${ids[1]}`))
  assert.equal(drivetrainLinks.length, 1)
  assert.deepEqual(parseComparisonQuery(drivetrainLinks[0].split('?')[1], [{ ...voxy, slug: 'voxy' }])?.map(item => item.specId), ids)
  assert.match(html, /href="\/voxy-80-zs-seven-eight-seats-used\.html"/)
})
