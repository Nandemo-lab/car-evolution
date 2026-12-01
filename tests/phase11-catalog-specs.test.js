import test from 'node:test'
import assert from 'node:assert/strict'
import { phase11CatalogSpecs } from '../src/phase11-catalog-specs.js'
import { availableComparisonSpecs, comparableFuelEconomy } from '../src/compare-selection.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

test('reviewed PDF columns remain tied to the actual type, grade, drive and seating', async () => {
  assert.equal(Object.values(phase11CatalogSpecs).flat().length, 47)
  for (const [key, rows] of Object.entries(phase11CatalogSpecs)) {
    const [slug, index] = key.split(':')
    const car = (await import(`../src/cars/${slug}.js`)).default
    for (const row of rows) {
      assert.deepEqual(validateExactSpec(row, car.generations[+index], `${key}:${row.id}`), [])
      assert.ok(availableComparisonSpecs(slug, +index).some(candidate => candidate.id === row.id))
      if (row.sourceColumn) {
        assert.ok(validateExactSpec({ ...row, drive: row.drive === '4WD' ? 'FF' : '4WD' }, car.generations[+index], key).length)
        const wrongColumn = row.sourceColumn.endsWith(` / ${row.seats}`)
          ? row.sourceColumn.replace(/ \/ \d+$/, ' / 3')
          : row.sourceColumn.replace(row.code, 'UNVERIFIED-TYPE')
        assert.ok(validateExactSpec({ ...row, sourceColumn: wrongColumn }, car.generations[+index], key).length)
      }
    }
  }
})

test('INSIGHT historical transmissions and grade cycles stay distinct; EV range is not fuel economy', () => {
  const mt = availableComparisonSpecs('insight', 0).find(row => row.id === 'honda-199909-insight-5mt-ff')
  const cvt = phase11CatalogSpecs['insight:0'][0]
  assert.equal(mt.fuelEconomy.kmPerL, 35)
  assert.equal(cvt.fuelEconomy.kmPerL, 32)
  assert.equal(cvt.weight - mt.weight, 30)
  assert.equal(phase11CatalogSpecs['insight:1'][0].fuelEconomy.kmPerL, 24)
  assert.equal(phase11CatalogSpecs['insight:2'][0].fuelEconomy.kmPerL, 25.6)
  assert.equal(phase11CatalogSpecs['e-sky:0'][0].fuelEconomy, undefined)
})

test('N-ONE turbo grades retain the launch transmission and original fuel cycle', () => {
  const first = phase11CatalogSpecs['n-one:0'][0]
  const second = phase11CatalogSpecs['n-one:1'][0]
  assert.equal(first.fuelEconomy.cycle, 'JC08')
  assert.equal(second.fuelEconomy.cycle, 'WLTC')
  assert.match(second.powertrain, /6MT/)
  assert.equal(comparableFuelEconomy(first, second), null)
})

test('CX-5 AWD and STEP WGN gasoline compare against their matching generation', () => {
  const cx5 = phase11CatalogSpecs['cx-5:1'][0]
  const cx5ff = availableComparisonSpecs('cx-5', 1).find(row => row.id === 'mazda-202605-cx5-g-ff-at')
  assert.deepEqual(comparableFuelEconomy(cx5ff, cx5), { cycle: 'WLTC', difference: 1 })
  assert.equal(cx5.weight - cx5ff.weight, 70)
  const air = phase11CatalogSpecs['stepwgn:5'][0]
  const hybrid = availableComparisonSpecs('stepwgn', 5).find(row => row.id === 'honda-202205-ehev-air-ff-seven')
  assert.deepEqual(comparableFuelEconomy(hybrid, air), { cycle: 'WLTC', difference: 6.1 })
  assert.deepEqual([hybrid.code, air.code], ['6AA-RP8', '5BA-RP6'])
  const oldHybrid = phase11CatalogSpecs['stepwgn:4'][0]
  const oldGas = availableComparisonSpecs('stepwgn', 4).find(row => row.code === '6BA-RP3')
  assert.equal(oldHybrid.code, '6AA-RP5')
  assert.match(oldHybrid.powertrain, /LFA.+H4駆動モーター/)
  assert.match(oldGas.powertrain, /ガソリンターボ/)
  assert.equal(oldHybrid.fuelEconomy.cycle, 'WLTC')
})

test('VEZEL launch gasoline, i-DCD and e:HEV remain distinct types', () => {
  const firstHybrid = phase11CatalogSpecs['vezel:0'][2]
  const secondGas = phase11CatalogSpecs['vezel:1'][0]
  const secondFourWheel = phase11CatalogSpecs['vezel:1'][1]
  assert.deepEqual([firstHybrid.code, secondGas.code, secondFourWheel.code], ['DAA-RU3', '6BA-RV3', '6AA-RV6'])
  assert.equal(firstHybrid.fuelEconomy.cycle, 'JC08')
  assert.equal(comparableFuelEconomy(firstHybrid, secondGas), null)
  // The original PDF column extraction shifted this X 4WD height by one
  // column. The visually checked 2021 Honda spec table gives both 1580 mm.
  assert.equal(secondGas.height, 1580)
  assert.equal(secondFourWheel.height, 1580)
  assert.equal(secondFourWheel.weight - secondGas.weight, 180)
})

test('FORESTER strong hybrid has its own SL type and measured cycle', () => {
  const sport = availableComparisonSpecs('forester', 5).find(row => row.id === 'subaru-202504-sport-awd')
  const hybrid = phase11CatalogSpecs['forester:5'][0]
  assert.equal(sport.code, '3BA-SL5')
  assert.equal(hybrid.code, '5AA-SLG')
  assert.equal(hybrid.fuelEconomy.cycle, 'WLTC')
  assert.notEqual(hybrid.powertrain, sport.powertrain)
})

test('SERENA e-POWER X and LUXION keep the 8/7-seat body differences', () => {
  const [gasAwd, awd, x, luxion] = phase11CatalogSpecs['serena:5']
  const gasoline = availableComparisonSpecs('serena', 5).find(row => row.id === 'nissan-c28-202211-x-ff')
  assert.deepEqual([x.code, gasoline.code, luxion.code], ['6AA-GC28', '5BA-C28', '6AA-GC28'])
  assert.deepEqual([x.seats, luxion.seats], [8, 7])
  assert.deepEqual([luxion.length - x.length, luxion.width - x.width], [75, 20])
  assert.match(x.powertrain, /発電用ガソリン＋EM57駆動モーター/)
  assert.deepEqual([awd.code, awd.seats, awd.drive], ['6AA-SNC28', 7, '4WD'])
  assert.deepEqual([gasAwd.code, gasAwd.seats, gasAwd.drive], ['5BA-NC28', 8, '4WD'])
  assert.equal(awd.weight - gasAwd.weight, 120)
  assert.deepEqual(comparableFuelEconomy(awd, gasAwd), { cycle: 'WLTC', difference: 5.4 })
  assert.deepEqual(comparableFuelEconomy(x, awd), { cycle: 'WLTC', difference: 2.3 })
})

test('ROOX B4 and BB 4WD turbo variants retain different hybrid systems', () => {
  const first = phase11CatalogSpecs['roox:0'][0]
  const second = phase11CatalogSpecs['roox:1'][0]
  assert.deepEqual([first.code, second.code], ['4AA-B48A', '4BA-BB6A'])
  assert.match(first.powertrain, /マイルドハイブリッド/)
  assert.doesNotMatch(second.powertrain, /ハイブリッド/)
  assert.equal(second.height - first.height, 5)
  assert.deepEqual(comparableFuelEconomy(first, second), { cycle: 'WLTC', difference: 0.8 })
})

test('KICKS P15 and P16 4WD keep their generation-specific e-4ORCE powertrains and WLTC figures', () => {
  const first = phase11CatalogSpecs['kicks:0'][0]
  const second = phase11CatalogSpecs['kicks:1'][0]
  const firstFf = availableComparisonSpecs('kicks', 0).find(row => row.id === 'nissan-202405-kicks-x-ff')
  const secondFf = availableComparisonSpecs('kicks', 1).find(row => row.id === 'nissan-202606-kicks-x-simple-ff')
  assert.deepEqual([first.code, second.code], ['6AA-SNP15', '6AA-SNP16'])
  assert.deepEqual([first.weight - firstFf.weight, second.weight - secondFf.weight], [120, 120])
  assert.deepEqual(comparableFuelEconomy(firstFf, first), { cycle: 'WLTC', difference: 3.8 })
  assert.deepEqual(comparableFuelEconomy(secondFf, second), { cycle: 'WLTC', difference: 4.2 })
  assert.match(first.powertrain, /HR12DE.+EM47.+MM48/)
  assert.match(second.powertrain, /HR14DDe.+YM52.+MM48/)
})

test('ELGRAND E52 2010 4WD grades keep 2.5L eight-seat and 3.5L seven-seat types separate', () => {
  const [xg, premium] = phase11CatalogSpecs['elgrand:2']
  const ff = availableComparisonSpecs('elgrand', 2).find(row => row.id === 'nissan-201008-250xg-ff-eight')
  assert.deepEqual([xg.code, premium.code], ['DBA-TNE52', 'DBA-PNE52'])
  assert.deepEqual([xg.seats, premium.seats], [8, 7])
  assert.equal(xg.weight, 1960)
  assert.equal(premium.weight, 2110)
  assert.equal(xg.fuelEconomy.cycle, 'JC08')
  assert.equal(ff?.code, 'DBA-TE52')
})

test('FREED first-generation IMA and later i-DCD remain different systems and cycles', () => {
  const first = phase11CatalogSpecs['freed:0'][0]
  const second = phase11CatalogSpecs['freed:1'][0]
  assert.deepEqual([first.code, first.seats, first.fuelEconomy.cycle], ['DAA-GP3', 6, 'JC08'])
  assert.match(first.powertrain, /IMA・CVT/)
  assert.match(second.powertrain, /7速DCT/)
  assert.equal(first.weight, undefined)
})

test('first-generation N-BOX turbo 4WD uses its own JF2 column and JC08 value', () => {
  const turbo = phase11CatalogSpecs['n-box:0'][0]
  const existing = availableComparisonSpecs('n-box', 0).find(row => row.id !== turbo.id)
  assert.deepEqual([turbo.code, turbo.drive, turbo.weight, turbo.fuelEconomy.kmPerL],
    ['DBA-JF2', '4WD', 1010, 21.4])
  assert.notEqual(existing.code, turbo.code)
  assert.equal(comparableFuelEconomy(existing, turbo)?.cycle, 'JC08')
})

test('FREED second generation i-DCD 7DCT is distinct from gasoline CVT and FF/4WD differ', () => {
  const [ff, awd] = phase11CatalogSpecs['freed:1']
  const gas = availableComparisonSpecs('freed', 1).find(row => row.id === 'honda-201609-freed-g-sensing-6-ff')
  assert.deepEqual([ff.code, awd.code, gas.code], ['DAA-GB7', 'DAA-GB8', 'DBA-GB5'])
  assert.match(ff.powertrain, /7速DCT/)
  assert.match(gas.powertrain, /CVT/)
  assert.equal(awd.height - ff.height, 25)
  assert.deepEqual(comparableFuelEconomy(ff, awd), { cycle: 'JC08', difference: 2 })
})

test('SERENA C26 S-HYBRID remains a mild hybrid, distinct from C28 series e-POWER', () => {
  const mild = phase11CatalogSpecs['serena:3'][0]
  const laterMild = phase11CatalogSpecs['serena:4'][0]
  const laterSeries = availableComparisonSpecs('serena', 4).find(row => row.code === '6AA-HC27')
  const series = phase11CatalogSpecs['serena:5'][2]
  assert.equal(mild.code, 'DAA-HC26')
  assert.match(mild.powertrain, /SM23.+S-HYBRID/)
  assert.equal(laterMild.code, '5AA-GC27')
  assert.match(laterMild.powertrain, /SM24.+S-HYBRID/)
  assert.equal(laterSeries.seats, 7)
  assert.equal(laterMild.seats, 8)
  assert.match(series.powertrain, /シリーズ式e-POWER/)
  assert.equal(comparableFuelEconomy(mild, series), null)
})

test('SOLIO 2016 drive-motor hybrid with AGS remains separate from mild hybrid CVT', () => {
  const [mildAwd, gasolineAwd] = phase11CatalogSpecs['solio:2']
  const strong = phase11CatalogSpecs['solio:2'][2]
  const mild = availableComparisonSpecs('solio', 2).find(row => row.id === 'suzuki-201508-solio-hybrid-mx-ff')
  assert.deepEqual([mildAwd.code, gasolineAwd.code], ['DAA-MA36S', 'DBA-MA26S'])
  assert.deepEqual([mildAwd.drive, gasolineAwd.drive], ['4WD', '4WD'])
  assert.deepEqual([mildAwd.fuelEconomy.kmPerL, gasolineAwd.fuelEconomy.kmPerL], [23.8, 22])
  assert.deepEqual([strong.code, mild.code], ['DAA-MA46S', 'DAA-MA36S'])
  assert.match(strong.powertrain, /PB05A.+パラレル式.+5AGS/)
  assert.match(mild.powertrain, /WA05A.+CVT/)
  assert.deepEqual(comparableFuelEconomy(strong, mild), { cycle: 'JC08', difference: 4.2 })
  const laterStrong = phase11CatalogSpecs['solio:3'][0]
  const laterMild = availableComparisonSpecs('solio', 3).find(row => row.grade.includes('HYBRID MZ 2WD'))
  assert.equal(laterStrong.code, '5AA-MA47S')
  assert.equal(laterStrong.weight, 1050)
  assert.equal(laterStrong.gradeSource, 'https://www.suzuki.co.jp/release/a/2022/1215/')
  assert.match(laterStrong.powertrain, /パラレル式.+5AGS/)
  assert.match(laterMild.powertrain, /マイルドハイブリッド/)
  assert.equal(laterStrong.fuelEconomy.cycle, 'WLTC')
})

test('historical JC08 and WLTC fuel values cannot be subtracted as if equivalent', () => {
  const old = phase11CatalogSpecs['delica-d5:0'][0]
  const updated = phase11CatalogSpecs['delica-d5:1'][0]
  assert.equal(comparableFuelEconomy(old, updated), null)
  assert.deepEqual(comparableFuelEconomy(phase11CatalogSpecs['cr-v:4'][0], updated), {
    cycle: 'WLTC', difference: 7.6,
  })
})
