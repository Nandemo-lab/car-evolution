import test from 'node:test'
import assert from 'node:assert/strict'
import { phase19Round2SpecsB } from '../src/phase19-round2-specs-b.js'
import { phase6CatalogSpecs } from '../src/phase6-catalog-specs.js'
import { phase7CatalogSpecs } from '../src/phase7-catalog-specs.js'
import { phase11CatalogSpecs } from '../src/phase11-catalog-specs.js'
import { phase19CatalogSpecs } from '../src/phase19-catalog-specs.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

test('round-two manufacturer rows have exact source columns and no repeated ID or grade condition', () => {
  const seenIds = new Set()
  const seenConditions = new Set()
  const catalogs = [phase6CatalogSpecs, phase7CatalogSpecs, phase11CatalogSpecs, phase19CatalogSpecs, phase19Round2SpecsB]
  for (const [key, rows] of Object.entries(phase19Round2SpecsB)) {
    assert.ok(rows.length > 0)
    for (const row of rows) {
      assert.match(row.source, /^https:\/\/(?:www\.mitsubishi-motors\.co\.jp|history\.nissan\.co\.jp|www3\.nissan\.co\.jp|www\.mazda\.co\.jp|www\.autech\.co\.jp)\//)
      assert.ok((row.sourceTableColumn ?? row.sourceHistoryRow).includes(row.code))
      assert.ok((row.sourceTableColumn ?? row.sourceHistoryRow).includes(row.drive === 'FF' ? '2WD' : row.drive))
      assert.ok(row.grade.includes(row.drive === 'FF' ? '2WD' : row.drive))
      assert.ok(row.code && row.length > 3000 && row.width > 1400 && row.height > 1400)
      assert.ok(row.seats >= 4 && (row.turningRadius === undefined || row.turningRadius > 0))
      if (row.weight != null) assert.ok(row.weight > 0)
      if (row.fuelEconomy != null) assert.ok(row.fuelEconomy.kmPerL > 0)
      assert.ok(!seenIds.has(row.id), `duplicate ID ${row.id}`)
      seenIds.add(row.id)
      const condition = `${key}|${row.grade}`
      assert.ok(!seenConditions.has(condition), `duplicate condition ${condition}`)
      seenConditions.add(condition)
    }
  }
  const oldIds = catalogs.slice(0, -1).flatMap(catalog => Object.values(catalog).flatMap(rows => rows.map(row => row.id)))
  for (const id of oldIds) assert.ok(!seenIds.has(id), `duplicate established ID ${id}`)
})

test('Mitsubishi BA model has distinct G/T and 2WD/4WD published combinations', () => {
  const rows = phase19Round2SpecsB['delica-mini:1']
  assert.equal(rows.length, 4)
  assert.deepEqual(rows.map(row => [row.code, row.height, row.weight, row.fuelEconomy.kmPerL]), [
    ['4BA-BA2A', 1785, 980, 19.5], ['5BA-BA1A', 1785, 970, 21.0],
    ['4BA-BA6A', 1815, 1040, 17.8], ['5BA-BA5A', 1815, 1030, 18.8],
  ])
})

test('KF gasoline and diesel are split by drive and fuel without invented option-dependent weight', () => {
  const rows = phase19Round2SpecsB['cx-5:0']
  assert.equal(rows.length, 6)
  assert.deepEqual(rows.map(row => row.fuelEconomy.kmPerL), [14.0, 16.6, 13.8, 13.0, 17.4, 16.6])
  assert.deepEqual(rows.slice(0, 2).map(row => [row.code, row.weight]), [['6BA-KFEP', 1600], ['3DA-KF2P', 1690]])
  assert.ok(rows.slice(2).every(row => row.weight === undefined))
  assert.ok(rows.slice(4).every(row => row.powertrain.includes('軽油')))
})

test('AUTECH C25 rows preserve option-fitted heights and omit unverified cycle economy', () => {
  const rows = phase19Round2SpecsB['serena:2']
  assert.deepEqual(rows.map(row => [row.height, row.weight, row.drive]), [
    [1820, 1630, '2WD'], [1850, 1720, '4WD'],
  ])
  assert.ok(rows.every(row => row.fuelEconomy === undefined && row.grade.includes('オプション装着')))
})

test('C24 Kid\'s Version 4WD fixes rear-TV weight condition and type', () => {
  const row = phase19Round2SpecsB['serena:1'][0]
  assert.deepEqual([row.code, row.drive, row.length, row.height, row.weight, row.seats],
    ['GF-PNC24', '4WD', 4520, 1940, 1660, 8])
  assert.match(row.grade, /後席テレビ非装着/)
})

test('Roox B4 facelift and BB launch preserve NA/turbo, mild hybrid and AWD economy distinctions', () => {
  assert.deepEqual(phase19Round2SpecsB['roox:0'].map(row => [row.code, row.weight, row.fuelEconomy.kmPerL]), [
    ['5AA-B47A', 1010, 19.0], ['4AA-B48A', 1030, 17.5],
  ])
  assert.deepEqual(phase19Round2SpecsB['roox:1'].map(row => [row.code, row.height, row.weight, row.fuelEconomy.kmPerL]), [
    ['5BA-BB5A', 1805, 1010, 18.8],
  ])
  assert.ok(phase19Round2SpecsB['roox:0'].every(row => row.powertrain.includes('マイルドハイブリッド')))
  assert.ok(phase19Round2SpecsB['roox:1'].every(row => !row.powertrain.includes('マイルドハイブリッド')))
})

test('P15 launch e-POWER and AUTECH dimensions keep design mass distinct from registration weight', () => {
  const rows = phase19Round2SpecsB['kicks:0']
  assert.deepEqual(rows.map(row => [row.code, row.length, row.height, row.weight, row.fuelEconomy?.kmPerL]), [
    ['6AA-P15', 4290, 1610, 1350, 21.6],
    ['6AA-RP15', 4330, 1605, undefined, undefined],
    ['6AA-SNP15', 4330, 1605, undefined, undefined],
  ])
  assert.ok(rows.slice(1).every(row => row.grade.includes('持込み登録時に実測')))
})

test('C23 Urban Resort distinguishes diesel and 4WD without unlisted radius or consumption', () => {
  const rows = phase19Round2SpecsB['serena:0']
  assert.deepEqual(rows.map(row => [row.code, row.drive, row.height, row.weight]), [
    ['Y-KVC23', '2WD', 1830, 1590],
    ['E-KBNC23', '4WD', 1875, 1650],
    ['Y-KVNC23', '4WD', 1875, 1710],
  ])
  assert.ok(rows.every(row => row.turningRadius === undefined && row.fuelEconomy === undefined))
})

test('E50 Rider history separates diesel and AWD dimensions from seven-seat Kid\'s Version', () => {
  const riders = phase19Round2SpecsB['elgrand:0'].slice(2, 5)
  assert.deepEqual(riders.map(row => [row.code, row.drive, row.height, row.seats]), [
    ['KD-AVE50', '2WD', 1925, 8],
    ['E-ALWE50', '4WD', 1930, 8],
    ['KD-AVWE50', '4WD', 1930, 8],
  ])
  assert.ok(riders.every(row => row.weight === undefined && row.fuelEconomy === undefined))
  const generation = phase19Round2SpecsB['elgrand:0']
  assert.equal(generation.length, 9)
})

test('E52 same trim changes body length and cycle across 2018 and 2020 revisions', () => {
  const rows = phase19Round2SpecsB['elgrand:2']
  for (const trim of ['350 Highway STAR Premium', '250 Highway STAR S']) {
    const old = rows.find(row => row.grade.startsWith(`2018年12月 ${trim} ${trim.startsWith('350') ? '4WD' : '2WD'}`))
    const current = rows.find(row => row.grade.startsWith(`2020年10月 ${trim} ${trim.startsWith('350') ? '4WD' : '2WD'}`))
    assert.ok(old && current)
    assert.equal(current.length - old.length, 20)
    assert.equal(old.fuelEconomy.cycle, 'JC08')
    assert.equal(current.fuelEconomy.cycle, 'WLTC')
  }
})

test('Nissan E51/E52/C28 and Mitsubishi D:5 rows match independent PDF column matrices', () => {
  const matrix = {
    'elgrand:1': [
      ['CBA-E51', '2WD', 4880, 1795, 1900, undefined],
      ['CBA-NE51', '4WD', 4880, 1795, 1900, undefined],
      ['CBA-ME51', '2WD', 4880, 1795, 1900, undefined],
      ['CBA-MNE51', '4WD', 4880, 1795, 1900, undefined],
      ['UA-NE51', '4WD', 4850, 1795, 1900, undefined],
    ],
    'elgrand:0': [
      ['GH-APE50', '2WD', 4740, 1775, 1940, undefined],
      ['GH-APWE50', '4WD', 4740, 1775, 1945, undefined],
      ['KD-AVE50', '2WD', 4800, 1775, 1925, undefined],
      ['E-ALWE50', '4WD', 4800, 1775, 1930, undefined],
      ['KD-AVWE50', '4WD', 4800, 1775, 1930, undefined],
      ['E-ALE50', '2WD', 4740, 1775, 1940, undefined],
      ['KD-AVE50', '2WD', 4740, 1775, 1940, undefined],
      ['E-ALWE50', '4WD', 4740, 1775, 1945, undefined],
      ['KD-AVWE50', '4WD', 4740, 1775, 1945, undefined],
    ],
    'elgrand:2': [
      ['DBA-PNE52', '4WD', 4945, 1850, 1815, 9.2],
      ['DBA-TE52', '2WD', 4945, 1850, 1815, 10.8],
      ['5BA-PNE52', '4WD', 4975, 1850, 1815, 8.4],
      ['5BA-PNE52', '4WD', 4965, 1850, 1815, 8.4],
      ['5BA-TE52', '2WD', 4965, 1850, 1815, 10.0],
      ['5BA-TNE52', '4WD', 4965, 1850, 1815, 9.7],
      ['DBA-PE52', 'FF', 4915, 1850, 1815, 9.4],
      ['DBA-TE52', 'FF', 4945, 1850, 1815, 10.8],
      ['DBA-TE52', '2WD', 4980, 1850, 1815, undefined],
      ['DBA-PNE52', '4WD', 4980, 1850, 1815, undefined],
    ],
    'serena:5': [
      ['5BA-FC28', '2WD', 4765, 1715, 1870, 13.0],
      ['6AA-GC28', '2WD', 4690, 1695, 1870, 20.3],
      ['6AA-GFC28', '2WD', 4765, 1715, 1870, 19.0],
      ['6AA-GFC28', '2WD', 4765, 1715, 1885, 18.1],
      ['6AA-SFNC28', '4WD', 4765, 1715, 1885, 16.0],
      ['5BA-FNC28', '4WD', 4765, 1715, 1895, 11.6],
      ['6AA-SFNC28', '4WD', 4765, 1715, 1885, 16.1],
    ],
    'delica-d5:1': [
      ['3DA-CV1W', '4WD', 4800, 1795, 1875, 12.6],
      ['3DA-CV1W', '4WD', 4800, 1795, 1875, 12.6],
      ['3DA-CV1W', '4WD', 4800, 1815, 1875, 12.9],
      ['3DA-CV1W', '4WD', 4800, 1815, 1875, 12.9],
    ],
  }
  for (const [key, expected] of Object.entries(matrix)) {
    assert.deepEqual(phase19Round2SpecsB[key].map(row => [
      row.code, row.drive, row.length, row.width, row.height, row.fuelEconomy?.kmPerL,
    ]), expected, key)
  }
  assert.deepEqual(phase19Round2SpecsB['delica-d5:1'].map(row => [row.seats, row.weight]), [[8, 1950], [7, 1930], [8, 1990], [7, 1950]])
  assert.deepEqual(phase19Round2SpecsB['elgrand:0'].slice(0, 2).map(row => [row.seats, row.weight]), [[7, 1980], [7, 2030]])
  assert.equal(phase19Round2SpecsB['elgrand:1'].at(-1).weight, 2130)
  assert.deepEqual(phase19Round2SpecsB['serena:5'].slice(0, 5).map(row => [row.seats, row.weight]),
    [[8, 1690], [8, 1790], [8, 1810], [7, 1850], [7, 1930]])
  // The shared audit reserves sourceColumn for its preexisting source-specific
  // checks; retain provenance separately and keep it mandatory for new rows.
  assert.ok(Object.values(phase19Round2SpecsB).flat().every(row =>
    (row.sourceTableColumn && row.sourceColumn === undefined && /\.pdf#page=\d+$/.test(row.source)) ||
    (row.sourceHistoryRow && row.sourceColumn === undefined && row.source === 'https://www.autech.co.jp/history/sv/elgrand_rider_1998.html')))
})

test('shared validator accepts every new source column and rejects changed type or drive', async () => {
  let checked = 0
  const sourceKeys = new Set()
  for (const [key, rows] of Object.entries(phase19Round2SpecsB)) {
    const [slug, index] = key.split(':')
    const generation = (await import(`../src/cars/${slug}.js`)).default.generations[Number(index)]
    for (const row of rows) {
      assert.deepEqual(validateExactSpec(row, generation, `${key}:${row.id}`), [])
      assert.ok(validateExactSpec({ ...row, [row.sourceTableColumn ? 'sourceTableColumn' : 'sourceHistoryRow']: (row.sourceTableColumn ?? row.sourceHistoryRow).replace(row.code, 'DBA-INVALID') }, generation, key)
        .some(message => message.includes(row.sourceTableColumn ? 'manufacturer PDF table column differs' : 'AUTECH history row differs')))
      if (row.sourceHistoryRow) assert.ok(validateExactSpec({ ...row, height: row.height + 10 }, generation, key)
        .some(message => message.includes('AUTECH history row differs')))
      const sourceKey = `${row.source}#${row.sourceTableColumn ?? row.sourceHistoryRow}`
      assert.ok(!sourceKeys.has(sourceKey), `reused PDF column ${sourceKey}`)
      sourceKeys.add(sourceKey)
      checked++
    }
  }
  assert.equal(checked, 57)
})
