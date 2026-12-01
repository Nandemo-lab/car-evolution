import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs, parseComparisonQuery } from '../src/compare-selection.js'

const pairGuides = [
  ['sienta-170-funbase-used-check', 'sienta', 1, ['2018-hybrid-funbase-g-ff', 'representative']],
  ['noah-70-used-check', 'noah', 1, ['representative', '2007-gas-g-4wd']],
  ['prius-30-50-used-check', 'prius', null, ['representative', 'representative']],
  ['spacia-mk94s-family-used-check', 'spacia', 2, ['2023-hybrid-x-ff', '2023-hybrid-x-4wd']],
  ['noah-80-used-check', 'noah', 2, ['2014-10090269', '2014-10090271']],
  ['sienta-10-seats-used-check', 'sienta', 2, ['2022-hybrid-z-5-ff', '2022-hybrid-z-7-ff']],
  ['freed-2024-seats-used-check', 'freed', 2, ['honda-202406-air-gas-ff', 'honda-202406-air-ehev-ff']],
  ['roomy-2016-gs-ff-4wd-used-choice', 'roomy', 0, ['catalog-201611-10107118', '2016-10107127']],
]

test('eight improved purchase decisions open the exact source-backed catalog pair', async () => {
  for (const [slug, carSlug, index, ids] of pairGuides) {
    const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
    const section = html.match(/<section data-purchase-decision="[^"]+">([\s\S]*?)<\/section>/)?.[1]
    assert.ok(section?.length > 350, slug)
    const car = (await import(`../src/cars/${carSlug}.js`)).default
    const link = section.match(/href="(\/choose-two-vehicles\.html\?[^"]+)"/)?.[1].replaceAll('&amp;', '&')
    assert.ok(link, slug)
    const selected = parseComparisonQuery(link.split('?')[1], [{ ...car, slug: carSlug }])
    assert.deepEqual(selected?.map(item => item.specId || 'representative'), ids, slug)
    for (const item of selected) {
      const source = availableComparisonSpecs(carSlug, item.index).find(spec => spec.id === (item.specId || 'representative'))?.source
      assert.ok(source && section.includes(source), `${slug}: ${item.specId}`)
    }
    if (index != null) assert.ok(selected.every(item => item.index === index), slug)
  }
})

test('single-source parking decisions preserve the exact published grade without guessing fuel', async () => {
  for (const [slug, carSlug, index, specId] of [
    ['stepwgn-rp-family-used-check', 'stepwgn', 4, 'honda-202001-spada-ff-seven'],
    ['serena-c27-powertrain-used-check', 'serena', 4, 'nissan-c27-202111-epower-xv'],
  ]) {
    const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
    const section = html.match(/<section data-purchase-decision="[^"]+">([\s\S]*?)<\/section>/)?.[1]
    const spec = availableComparisonSpecs(carSlug, index).find(item => item.id === specId)
    assert.ok(section.includes(spec.source) && section.includes(`${carSlug}%3A${index}%3A${specId}`), slug)
  }
})
