import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs, comparableFuelEconomy } from '../src/compare-selection.js'

test('2011 E52 Urban CHROME retains thirty-millimetre length difference and release boundary', async () => {
  const rows = availableComparisonSpecs('elgrand', 2)
  const get = id => rows.find(row => row.gradeSource?.includes(`gradeID=G${id}&model=ELGRAND`))
  for (const [urbanId, standardId, code, seats, drive, economy] of [
    ['38', '05', 'DBA-TE52', 8, 'FF', 10.8],
    ['39', '10', 'DBA-TNE52', 7, '4WD', 10.4],
    ['33', '02', 'DBA-PE52', 7, 'FF', 9.4],
    ['36', '09', 'DBA-PNE52', 8, '4WD', 9.2],
  ]) {
    const urban = get(urbanId)
    const standard = get(standardId)
    assert.ok(urban && standard)
    assert.equal(rows.filter(row => row.gradeSource === urban.gradeSource).length, 1)
    assert.deepEqual([urban.code, urban.seats, urban.drive, urban.fuelEconomy.kmPerL], [code, seats, drive, economy])
    assert.equal(urban.length - standard.length, 30)
    assert.deepEqual([urban.width, urban.height, urban.weight, urban.turningRadius], [standard.width, standard.height, standard.weight, standard.turningRadius])
    assert.equal(comparableFuelEconomy(urban, standard).difference, 0)
    assert.match(urban.grade, /^2011年11月 /)
    assert.equal(urban.releaseSource, 'https://global.nissannews.com/ja-JP/releases/111110-01-j')
  }
  const blackLeather = rows.find(row => row.id === 'nissan-201008-elgrand-250-urban-black-ff-seven')
  assert.match(blackLeather.grade, /^2012年12月 /)
  assert.equal(blackLeather.releaseSource, 'https://global.nissannews.com/ja-JP/releases/121122-01-j')
  const guide = await readFile(new URL('../elgrand-e52-2011-urban-chrome-vs-highwaystar-length.html', import.meta.url), 'utf8')
  for (const id of ['38', '39', '33', '36']) assert.ok(guide.includes(get(id).gradeSource.replaceAll('&', '&amp;')))
  assert.match(guide, /4930mm/)
  const prior = await readFile(new URL('../elgrand-e52-2010-highwaystar-seven-eight-ff-4wd.html', import.meta.url), 'utf8')
  assert.ok(prior.includes('/elgrand-e52-2011-urban-chrome-vs-highwaystar-length.html'))
})
