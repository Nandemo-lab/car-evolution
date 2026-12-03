import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase73ToyotaVellfire2008LiftSpecs } from '../src/phase73-toyota-vellfire-2008-lift-specs.js'
import { phase73Vellfire24XLiftSeatsGuide } from '../src/data/phase73-vellfire-24x-lift-seats-guide.js'

test('2008 2.4X side lift has seven seats and exact official weight per drive', () => {
  const added = phase73ToyotaVellfire2008LiftSpecs['vellfire:0']
  const all = availableComparisonSpecs('vellfire', 0)
  const standard = ['/10047790/', '/10047802/'].map(suffix => all.find(row => row.source?.endsWith(suffix)))
  assert.deepEqual(added.map(row => [row.code, row.height, row.weight, row.seats, row.fuelEconomy]), [
    ['DBA-ANH20W', 1890, 1920, 7, { cycle: '10・15', kmPerL: 11.6 }],
    ['DBA-ANH25W', 1905, 1990, 7, { cycle: '10・15', kmPerL: 11.4 }],
  ])
  for (let index = 0; index < added.length; index++) {
    const row = added[index], base = standard[index]
    assert.deepEqual([row.length, row.width, row.height, row.turningRadius], [base.length, base.width, base.height, base.turningRadius])
    assert.equal(base.seats - row.seats, 1)
    assert.equal(row.weight - base.weight, index === 0 ? 70 : 60)
    assert.deepEqual(row.fuelEconomy, base.fuelEconomy)
    assert.equal(all.filter(item => item.source === row.source).length, 1)
    assert.equal(all.filter(item => item.code === row.code && item.length === row.length && item.width === row.width && item.height === row.height && item.weight === row.weight && item.seats === row.seats).length, 1)
  }
})

test('lift-seat guide cites exact regular/lift grade pairs and inspection steps', async () => {
  const guide = phase73Vellfire24XLiftSeatsGuide
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  for (const [, source] of guide.sources) assert.ok(html.includes(source), source)
  assert.ok(html.includes('7人') && html.includes('8人') && html.includes('1920kg') && html.includes('1990kg'))
  assert.ok(html.includes('車検証') && html.includes('操作説明書') && html.includes('介助者'))
  const existingEight = await readFile(new URL('../vellfire-20-2008-24x-vs-24z-eight-garage.html', import.meta.url), 'utf8')
  assert.ok(existingEight.includes(`/${guide.slug}.html`) && existingEight.includes('サイドリフトアップシート装着車の7人仕様'))
  assert.ok((await readFile(new URL('../cars/vellfire.html', import.meta.url), 'utf8')).includes(`/${guide.slug}.html`))
})
