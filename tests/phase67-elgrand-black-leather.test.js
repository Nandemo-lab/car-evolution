import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs, comparableFuelEconomy } from '../src/compare-selection.js'

test('2012 E52 Black Leather 4WD keeps fuel and synthetic-leather boundaries', async () => {
  const rows = availableComparisonSpecs('elgrand', 2)
  const get = id => rows.find(row => row.gradeSource?.includes(`gradeID=G${id}&model=ELGRAND`))
  const pairs = [
    ['55', '10', 250, 4915, 2000, 10.2],
    ['51', '39', 250, 4945, 2000, 10.2],
    ['53', '08', 350, 4915, 2080, 9.2],
    ['49', '35', 350, 4945, 2080, 9.2],
  ]
  for (const [blackId, baseId, engine, length, weight, economy] of pairs) {
    const black = get(blackId)
    assert.ok(black)
    const base = get(baseId)
    assert.ok(base)
    assert.equal(rows.filter(other => other.gradeSource === black.gradeSource).length, 1)
    assert.deepEqual([black.code, black.length, black.weight, black.seats, black.drive, black.fuelEconomy.cycle, black.fuelEconomy.kmPerL],
      [engine === 250 ? 'DBA-TNE52' : 'DBA-PNE52', length, weight, 7, '4WD', 'JC08', economy])
    assert.equal(black.weight - base.weight, 20)
    assert.equal(black.releaseSource, 'https://global.nissannews.com/ja-JP/releases/121122-01-j')
    assert.match(black.grade, /^2012年12月 /)
    assert.match(black.sourceCondition, /人工皮革/)
    assert.equal(comparableFuelEconomy(base, black).difference, engine === 250 ? 0.2 : 0)
  }
  const guide = await readFile(new URL('../elgrand-e52-2012-black-leather-4wd-weight-fuel.html', import.meta.url), 'utf8')
  for (const id of ['55', '51', '53', '49']) assert.ok(guide.includes(get(id).gradeSource.replaceAll('&', '&amp;')))
  assert.match(guide, /2000kg/)
  const previous = await readFile(new URL('../elgrand-e52-2011-urban-chrome-vs-highwaystar-length.html', import.meta.url), 'utf8')
  assert.ok(previous.includes('/elgrand-e52-2012-black-leather-4wd-weight-fuel.html'))
})
