import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { test } from 'node:test'
import { compareFuelChoice, compareOwnership } from '../src/ownership-comparison-math.js'
import { ownershipInputFromFields, formatOwnershipResult } from '../src/ownership-calculator.js'
import { ownershipCalculatorFor } from '../src/data/ownership-calculator-guides.js'
import { powertrainGuides } from '../src/data/powertrain-guides.js'

const input = { distance: 10000, fuelPrice: 170, gasTotal: 2560000, hybridTotal: 2910000, gasEconomy: 18.3, hybridEconomy: 28.2, holdingYears: 5 }
const sienta = powertrainGuides.find(guide => guide.slug === 'sienta-10-gas-vs-hybrid-choice')
const voxy = powertrainGuides.find(guide => guide.slug === 'voxy-90-gas-vs-hybrid-choice')

test('2022 Sienta Z FF 7-seat official WLTC and historical MSRP example matches independently calculated savings', () => {
  const result = compareOwnership(input)
  assert.equal(Math.round(result.annualSaving), 32612)
  assert.equal(Math.round(result.fuelIncludedGap), 186938)
  assert.equal(Math.ceil(result.breakEvenAnnualDistance), 21465)
  assert.equal(result.fuelOnlyYears.toFixed(1), '10.7')
  assert.equal(result.adjusted, null)
  assert.equal(Math.round(compareOwnership({ ...input, holdingYears: 10 }).fuelIncludedGap), 23875)
  assert.equal(Math.round(compareFuelChoice({ ...input, distance: 5000 }).annualSaving * 5), 81531)
  assert.equal(Math.round(compareFuelChoice({ ...input, distance: 15000 }).annualSaving * 5), 244594)
})

test('fuel-only and user-entered full scenario are distinct, and no purchase or resale is counted twice', () => {
  const result = compareOwnership({ ...input, gasNonFuelAnnual: 120000, hybridNonFuelAnnual: 100000, gasResale: 800000, hybridResale: 1000000 })
  assert.equal(Math.round(result.adjusted.gasOwnershipNet), 2824481)
  assert.equal(Math.round(result.adjusted.hybridOwnershipNet), 2711418)
  assert.equal(Math.round(result.adjusted.ownershipNetGap), -113062)
  assert.equal(Math.round(result.fuelIncludedGap), 186938)
  assert.equal(compareOwnership({ ...input, gasNonFuelAnnual: 0 }).adjusted, null)
  assert.equal(compareOwnership({ ...input, gasNonFuelAnnual: 0 }).incompleteOwnershipInputs, true)
})

test('shared form parser does not interpret missing required or optional values as real zero', () => {
  const fields = new Map(Object.entries(input).map(([k, v]) => [k, String(v)]))
  fields.delete('gasTotal')
  fields.set('gasNonFuelAnnual', '0')
  fields.set('gasResale', ' ')
  const parsed = ownershipInputFromFields(fields)
  assert.ok(Number.isNaN(parsed.gasTotal))
  assert.equal(parsed.gasNonFuelAnnual, 0)
  assert.equal(parsed.hybridNonFuelAnnual, null)
  assert.equal(parsed.gasResale, null)
  assert.throws(() => compareOwnership(parsed), RangeError)
})

test('finite range validation matches visible minimum fuel economy and fuel price', () => {
  for (const change of [{ gasEconomy: 1e-300 }, { hybridEconomy: 0.09 }, { fuelPrice: 0.9 }, { fuelPrice: Infinity }, { distance: -1 }]) {
    assert.throws(() => compareOwnership({ ...input, ...change }), RangeError)
  }
  for (const fuelEconomy of [0.1, 100]) assert.ok(Number.isFinite(compareOwnership({ ...input, gasEconomy: fuelEconomy }).gasFuelSubtotal))
})

test('result language follows configured candidate names, reports unknowns, and never invents a recovery period', () => {
  const formatted = formatOwnershipResult(input, { first: 'Zガソリン', second: 'Zハイブリッド' })
  assert.match(formatted, /Zガソリン92,896円、Zハイブリッド60,284円/)
  assert.match(formatted, /購入費と燃料費のみ/)
  assert.doesNotMatch(formatted, /実質負担額：/)
  assert.match(formatOwnershipResult({ ...input, gasNonFuelAnnual: 0 }), /一部が未入力/)
  assert.match(formatOwnershipResult({ ...input, hybridTotal: 2000000 }), /回収する年数は算出しません/)
  assert.match(formatOwnershipResult({ ...input, distance: 0 }), /年間燃料費は同額/)
})

test('published-source mismatch fails generation instead of silently copying another grade', () => {
  assert.match(ownershipCalculatorFor(sienta).html, /value="18\.3"[^>]*required/)
  assert.match(ownershipCalculatorFor(voxy).html, /value="15\.0"[^>]*required/)
  assert.equal(ownershipCalculatorFor({ slug: 'not-approved' }), null)
  assert.throws(() => ownershipCalculatorFor({ ...sienta, sources: [] }), /do not match/)
  assert.throws(() => ownershipCalculatorFor({ ...sienta, rows: voxy.rows }), /do not match/)
})

test('both existing articles render their own documented trim defaults without prefilled payment, fuel price, or future costs', () => {
  const root = new URL('../', import.meta.url)
  for (const [slug,prefix,gas,hybrid] of [[sienta.slug,'sienta','18.3','28.2'],[voxy.slug,'voxy','15.0','23.0']]) {
    execFileSync(process.execPath,['scripts/render-powertrain-guides.mjs',`--slug=${slug}`,'--check'],{cwd:root})
    const html = readFileSync(new URL(`../${slug}.html`,import.meta.url),'utf8')
    assert.match(html,new RegExp(`id="${prefix}-fuel-choice-form" data-ownership-calculator`))
    assert.match(html,new RegExp(`name="gasEconomy"[^>]*value="${gas.replace('.','\\.')}"`))
    assert.match(html,new RegExp(`name="hybridEconomy"[^>]*value="${hybrid.replace('.','\\.')}"`))
    assert.match(html,/data-ownership-result aria-live="polite"/)
    for (const key of ['fuelPrice','gasTotal','hybridTotal','gasNonFuelAnnual','hybridNonFuelAnnual','gasResale','hybridResale']) {
      const field = html.match(new RegExp(`<input name="${key}"[^>]*>`))?.[0]
      assert.ok(field, key)
      assert.doesNotMatch(field,/\bvalue=/)
    }
    assert.match(html,/自動車税種別割、保有中に支払う重量税や自賠責・任意保険、車検/)
    assert.match(html,/購入時にすでに計上した費用や借入元金は加えません/)
  }
  const html = readFileSync(new URL(`../${sienta.slug}.html`,import.meta.url),'utf8')
  assert.match(html,/2,560,000円/)
  assert.match(html,/2,910,000円/)
  assert.match(html,/約18\.7万円/)
  assert.match(html,/メーカー公式資料/)
  assert.match(html,/\/src\/ownership-calculator-entry\.js/)
})

const stepwgn = powertrainGuides.find(guide => guide.slug === 'stepwgn-2022-gas-vs-ehev-choice')

test('SPADA FF 7-seat historically sourced fuel and price scenarios distinguish city and highway usage', () => {
  const scenario = { distance: 10000, fuelPrice: 170, gasTotal: 3257100,
    hybridTotal: 3641000, gasEconomy: 13.7, hybridEconomy: 19.6, holdingYears: 5 }
  const standard = compareOwnership(scenario)
  assert.equal(standard.purchaseGap, 383900)
  assert.equal(Math.round(standard.annualSaving), 37353)
  assert.equal(Math.round(standard.fuelIncludedGap), 197136)
  assert.equal(Math.ceil(standard.breakEvenAnnualDistance), 20556)
  for (const [gasEconomy, hybridEconomy, savings, gap] of [
    [10.4, 19.3, 75379, 7007], [15.3, 19.2, 22569, 271053]
  ]) {
    const result = compareOwnership({ ...scenario, gasEconomy, hybridEconomy })
    assert.equal(Math.round(result.annualSaving), savings)
    assert.equal(Math.round(result.fuelIncludedGap), gap)
  }
  assert.equal(standard.adjusted, null)
})

test('SPADA configuration fails closed without exact official WLTC and source, with unfilled costs and same-render HTML', () => {
  const calculator = ownershipCalculatorFor(stepwgn)
  assert.equal(calculator.modulePath, '/src/ownership-calculator-entry.js')
  assert.match(calculator.html, /SPADA・FF・7人/)
  assert.match(calculator.html, /name="gasEconomy"[^>]*value="13\.7"/)
  assert.match(calculator.html, /name="hybridEconomy"[^>]*value="19\.6"/)
  assert.throws(() => ownershipCalculatorFor({ ...stepwgn,
    sources: stepwgn.sources.filter(source => !source.url.includes('/2025/webcatalog/performance/'))
  }), /do not match/)
  assert.throws(() => ownershipCalculatorFor({ ...stepwgn, rows: sienta.rows }), /do not match/)
  for (const key of ['fuelPrice','gasTotal','hybridTotal','gasNonFuelAnnual','hybridNonFuelAnnual','gasResale','hybridResale']) {
    const field = calculator.html.match(new RegExp(`<input name="${key}"[^>]*>`))?.[0]
    assert.ok(field, key)
    assert.doesNotMatch(field,/\bvalue=/)
  }
  const root = new URL('../', import.meta.url)
  execFileSync(process.execPath,['scripts/render-powertrain-guides.mjs',`--slug=${stepwgn.slug}`,'--check'],{cwd:root})
  const html = readFileSync(new URL(`../${stepwgn.slug}.html`,import.meta.url),'utf8')
  assert.match(html,/約19\.7万円/)
  assert.match(html,/約0\.7万円/)
  assert.match(html,/約27\.1万円/)
  assert.match(html,/2022年発売資料、燃費は2025年4月終了モデル/)
  assert.match(html,/AIR・FF・7人で購入額と動力を比較/)
})

const serena = powertrainGuides.find(guide => guide.slug === 'serena-c28-gas-vs-epower-choice')

test('initial Serena Highway Star V 2WD 8-seat comparison gives distinct premium thresholds by mileage', () => {
  const scenario = { distance: 10000, fuelPrice: 170, gasTotal: 3269200,
    hybridTotal: 3686100, gasEconomy: 13.0, hybridEconomy: 19.3, holdingYears: 5 }
  const standard = compareOwnership(scenario)
  assert.equal(standard.purchaseGap, 416900)
  assert.equal(Math.ceil(standard.breakEvenAnnualDistance), 19534)
  assert.equal(standard.adjusted, null)
  for (const [distance,savings,gap] of [[5000,106716,310184],[10000,213432,203468],[15000,320147,96753]]) {
    const result = compareOwnership({ ...scenario, distance })
    assert.equal(Math.round(result.annualSaving * 5), savings)
    assert.equal(Math.round(result.fuelIncludedGap), gap)
  }
  assert.ok(compareOwnership({ ...scenario, hybridTotal: 3479200 }).fuelIncludedGap < 0)
})

test('Serena calculator is sourced from correct grade, preserves previous 4WD and seat boundary sections, and leaves costs blank', () => {
  const calculator = ownershipCalculatorFor(serena)
  assert.equal(calculator.modulePath,'/src/ownership-calculator-entry.js')
  assert.match(calculator.html,/ハイウェイスターV/)
  assert.match(calculator.html,/2WD・8人/)
  assert.match(calculator.html,/name="gasEconomy"[^>]*value="13\.0"/)
  assert.match(calculator.html,/name="hybridEconomy"[^>]*value="19\.3"/)
  assert.throws(() => ownershipCalculatorFor({ ...serena, sources: serena.sources.filter(source=>!source.url.includes('serena_specsheet.pdf')) }), /do not match/)
  assert.throws(() => ownershipCalculatorFor({ ...serena, rows: stepwgn.rows }), /do not match/)
  for (const key of ['fuelPrice','gasTotal','hybridTotal','gasNonFuelAnnual','hybridNonFuelAnnual','gasResale','hybridResale']) {
    const field = calculator.html.match(new RegExp(`<input name="${key}"[^>]*>`))?.[0]
    assert.ok(field,key); assert.doesNotMatch(field,/\bvalue=/)
  }
  const root = new URL('../',import.meta.url)
  execFileSync(process.execPath,['scripts/render-powertrain-guides.mjs',`--slug=${serena.slug}`,'--check'],{cwd:root})
  const html=readFileSync(new URL(`../${serena.slug}.html`,import.meta.url),'utf8')
  for(const marker of ['約10.7万円','約21.3万円','約32.0万円','110kgの余裕','10kg超過','2024年以降のe-POWERは駆動と定員も確定する','マルチボックスの定員を動力比較に混ぜない','8人乗りのXだけで型式を比べる']) {
    assert.ok(html.includes(marker),marker)
  }
})

const nbox = powertrainGuides.find(guide => guide.slug === 'nbox-jf5-na-vs-turbo-choice')

test('N-BOX CUSTOM turbo premium is not shown as a hybrid-style fuel recovery', () => {
  const scenario = { distance: 10000, fuelPrice: 170, gasTotal: 1849100,
    hybridTotal: 2049300, gasEconomy: 21.5, hybridEconomy: 20.3, holdingYears: 5 }
  for (const [distance, extra, monthly] of [[5000, 2337, 3531], [10000, 4674, 3726], [15000, 7011, 3921]]) {
    const result = compareOwnership({ ...scenario, distance })
    assert.equal(result.purchaseGap, 200200)
    assert.equal(Math.round(-result.annualSaving), extra)
    assert.equal(Math.round(result.fuelIncludedGap / 60), monthly)
    assert.equal(result.fuelOnlyYears, null)
    assert.equal(result.breakEvenAnnualDistance, null)
    assert.equal(result.adjusted, null)
  }
  const labels = { first: 'CUSTOM 自然吸気車', second: 'CUSTOM ターボ車' }
  const output = formatOwnershipResult(scenario, labels)
  assert.match(output, /CUSTOM 自然吸気車の燃料費が年4,674円少ない/)
  assert.match(output, /購入差額を燃料費差だけで回収できません/)
  assert.doesNotMatch(output, /追加の購入費を回収する目安/)
  assert.doesNotMatch(output, /ハイブリッド車/)
  assert.doesNotMatch(output, /約\d+\.\d+年/)
  const changed = compareOwnership({ ...scenario, gasNonFuelAnnual: 80000,
    hybridNonFuelAnnual: 95000, gasResale: 300000, hybridResale: 350000 })
  assert.equal(Math.round(changed.adjusted.ownershipNetGap), 248570)
})

test('N-BOX calculator references matching archived CUSTOM grades with no invented used-price or fitment', () => {
  const calculator = ownershipCalculatorFor(nbox)
  assert.equal(calculator.modulePath, '/src/ownership-calculator-entry.js')
  assert.match(calculator.html, /CUSTOM・FF・4人/)
  assert.match(calculator.html, /name="gasEconomy"[^>]*value="21\.5"/)
  assert.match(calculator.html, /name="hybridEconomy"[^>]*value="20\.3"/)
  assert.throws(() => ownershipCalculatorFor({ ...nbox, sources: nbox.sources.filter(source=>!source.url.includes('nbox_spec_list.pdf')) }), /do not match/)
  assert.throws(() => ownershipCalculatorFor({ ...nbox, rows: sienta.rows }), /do not match/)
  for (const key of ['fuelPrice','gasTotal','hybridTotal','gasNonFuelAnnual','hybridNonFuelAnnual','gasResale','hybridResale']) {
    const field = calculator.html.match(new RegExp(`<input name="${key}"[^>]*>`))?.[0]
    assert.ok(field,key); assert.doesNotMatch(field,/\bvalue=/)
  }
  const root = new URL('../',import.meta.url)
  execFileSync(process.execPath,['scripts/render-powertrain-guides.mjs',`--slug=${nbox.slug}`,'--check'],{cwd:root})
  const html=readFileSync(new URL(`../${nbox.slug}.html`,import.meta.url),'utf8')
  for (const marker of ['約3,531円/月','約3,726円/月','約3,921円/月','155/65R14 75S','165/55R15 75V','月換算は支払額やローン返済額ではなく','JOYの自然吸気とターボは同じ外装同士で比較する','2023年はCUSTOM同士でターボ差を調べる']) {
    assert.ok(html.includes(marker),marker)
  }
})

test('full ownership mileage crossover uses entered fixed costs and resale once, in both directions', () => {
  const scenario = { distance: 4000, fuelPrice: 100, gasTotal: 1000000, hybridTotal: 1200000,
    gasEconomy: 10, hybridEconomy: 20, holdingYears: 5,
    gasNonFuelAnnual: 100000, hybridNonFuelAnnual: 90000, gasResale: 100000, hybridResale: 150000 }
  assert.deepEqual(compareOwnership(scenario).adjusted.distanceCrossover, { annualKm: 4000, cheaperAbove: 'second' })
  assert.equal(compareOwnership(scenario).adjusted.ownershipNetGap, 0)
  assert.equal(compareOwnership({ ...scenario, distance: 5000 }).adjusted.ownershipNetGap, -25000)
  const reversed = { ...scenario, gasEconomy: 20, hybridEconomy: 10, gasTotal: 1200000,
    hybridTotal: 1000000, gasNonFuelAnnual: 90000, hybridNonFuelAnnual: 100000,
    gasResale: 150000, hybridResale: 100000 }
  assert.deepEqual(compareOwnership(reversed).adjusted.distanceCrossover, { annualKm: 4000, cheaperAbove: 'first' })
  assert.match(formatOwnershipResult(scenario, { first: 'NA', second: 'ターボ' }), /年約4,000km.*ターボが相対的に有利/)
  assert.match(formatOwnershipResult(scenario), /走行距離で整備費や売却額も変わり得ます/)
})

test('full ownership crossover handles missing inputs, equal economy and crossings outside the allowed mileage range', () => {
  const scenario = { ...input, gasNonFuelAnnual: 0, hybridNonFuelAnnual: 0, gasResale: 0, hybridResale: 0 }
  assert.equal(compareOwnership({ ...scenario, gasResale: null }).adjusted, null)
  assert.equal(compareOwnership({ ...scenario, hybridEconomy: scenario.gasEconomy }).adjusted.comparisonAcrossRange, 'first')
  assert.equal(compareOwnership({ ...scenario, hybridTotal: scenario.gasTotal, hybridEconomy: scenario.gasEconomy }).adjusted.comparisonAcrossRange, 'equal')
  assert.equal(compareOwnership({ ...scenario, hybridTotal: 100000000 }).adjusted.comparisonAcrossRange, 'first')
  assert.equal(compareOwnership({ ...scenario, hybridTotal: 0 }).adjusted.comparisonAcrossRange, 'second')
  assert.equal(compareOwnership({ ...scenario, hybridTotal: scenario.gasTotal }).adjusted.distanceCrossover.annualKm, 0)
  assert.doesNotMatch(formatOwnershipResult(input), /実質負担が等しくなる年距離/)
})

test('five model hubs link directly to their own published purchase-cost decision tools', () => {
  const pairs = [
    ['n-box', 'nbox-jf5-na-vs-turbo-choice'],
    ['voxy', 'voxy-90-gas-vs-hybrid-choice'],
    ['sienta', 'sienta-10-gas-vs-hybrid-choice'],
    ['serena', 'serena-c28-gas-vs-epower-choice'],
    ['stepwgn', 'stepwgn-2022-gas-vs-ehev-choice'],
  ]
  for (const [hub, slug] of pairs) {
    const html = readFileSync(new URL('../cars/'+hub+'.html', import.meta.url), 'utf8')
    const section = html.match(/<section aria-label="購入費・維持費の比較">([\s\S]*?)<\/section>/)?.[1]
    assert.ok(section, hub+' cost comparison section')
    assert.ok(section.includes('href="/'+slug+'.html"'), hub+' correct link')
    assert.equal((section.match(/<a\b/g) ?? []).length, 1)
    assert.ok(powertrainGuides.some(guide=>guide.slug===slug && ownershipCalculatorFor(guide)), slug+' has an actual calculator')
    assert.ok(readFileSync(new URL('../'+slug+'.html', import.meta.url), 'utf8').includes('data-ownership-calculator'))
  }
})

test('2024 Freed AIR FF six-seat official launch values and ownership scenarios stay trim-specific',()=>{
  const guide=powertrainGuides.find(g=>g.slug==='freed-2024-gas-vs-ehev-choice')
  const rendered=ownershipCalculatorFor(guide)
  assert.match(rendered.html,/value="16\.5"[^>]*required/)
  assert.match(rendered.html,/value="25\.6"[^>]*required/)
  assert.match(rendered.html,/AIRの2024年発売FF・6人乗り/)
  assert.deepEqual(guide.rows.find(r=>r[0]==='発売時本体価格（税込）').slice(1),['2,508,000円','2,857,800円'])
  assert.ok(guide.sources.some(s=>s.url==='https://www.honda.co.jp/factbook/auto/FREED/202406/4240627-freed.pdf'))
  assert.throws(()=>ownershipCalculatorFor({...guide,sources:guide.sources.slice(0,1)}),/do not match/)
  const scenario={...input,gasTotal:2508000,hybridTotal:2857800,gasEconomy:16.5,hybridEconomy:25.6}
  assert.equal(Math.round(compareOwnership(scenario).annualSaving),36624)
  assert.equal(Math.round(compareOwnership({...scenario,gasEconomy:12.1,hybridEconomy:25.9}).annualSaving),74859)
  assert.equal(Math.round(compareOwnership({...scenario,gasEconomy:18.8,hybridEconomy:24.2}).annualSaving),20178)
  const html=readFileSync(new URL('../freed-2024-gas-vs-ehev-choice.html',import.meta.url),'utf8')
  assert.ok(html.includes(rendered.html))
  assert.doesNotMatch(rendered.html,/name="(?:gasTotal|hybridTotal|fuelPrice)"[^>]*value="[0-9]/)
  const hub=readFileSync(new URL('../cars/freed.html',import.meta.url),'utf8')
  assert.match(hub,/href="\/freed-2024-gas-vs-ehev-choice\.html"/)
})

test('2025 Corolla Cross Z FF and GR SPORT 4WD compare exact published fuel economy and actual user quotes',()=>{
  const guide=powertrainGuides.find(g=>g.slug==='corolla-cross-2025-z-vs-gr-sport')
  const rendered=ownershipCalculatorFor(guide)
  assert.match(rendered.html,/name="gasEconomy"[^>]*value="26\.4"/)
  assert.match(rendered.html,/name="hybridEconomy"[^>]*value="23\.3"/)
  assert.match(rendered.html,/両車ともハイブリッド/)
  assert.match(rendered.html,/重量制限とタイヤ外幅/)
  assert.doesNotMatch(rendered.html,/name="(?:gasTotal|hybridTotal|fuelPrice)"[^>]*value="[0-9]/)
  assert.throws(()=>ownershipCalculatorFor({...guide,sources:guide.sources.slice(0,2)}),/do not match/)
  assert.throws(()=>ownershipCalculatorFor({...guide,rows:guide.rows.map(row=>row[0]==='WLTCモード'?[row[0],'26.3 km/L',row[2]]:row)}),/do not match/)
  const scenario={...input,gasTotal:3000000,hybridTotal:3350000,gasEconomy:26.4,hybridEconomy:23.3}
  const compared=compareOwnership(scenario)
  assert.ok(compared.annualSaving<0)
  assert.equal(compared.fuelOnlyYears,null)
  const html=readFileSync(new URL('../corolla-cross-2025-z-vs-gr-sport.html',import.meta.url),'utf8')
  assert.ok(html.includes(rendered.html))
  const hub=readFileSync(new URL('../cars/corolla-cross.html',import.meta.url),'utf8')
  assert.match(hub,/href="\/corolla-cross-2025-z-vs-gr-sport\.html"/)
})

test('2021 Aqua FF and E-Four use same Z grade official data, preserve year-specific editorial followups',()=>{
 const guide=powertrainGuides.find(g=>g.slug==='aqua-2021-ff-vs-efour-choice')
 const rendered=ownershipCalculatorFor(guide)
 assert.match(rendered.html,/name="gasEconomy"[^>]*value="33\.6"/)
 assert.match(rendered.html,/name="hybridEconomy"[^>]*value="30\.0"/)
 assert.match(rendered.html,/冬用タイヤの代わりになりません/)
 assert.throws(()=>ownershipCalculatorFor({...guide,sources:guide.sources.slice(1)}),/do not match/)
 const html=readFileSync(new URL('../aqua-2021-ff-vs-efour-choice.html',import.meta.url),'utf8')
 assert.ok(html.includes(rendered.html))
 for(const marker of ['data-family-followup="aqua-2021-ff-vs-efour-choice"','class="phase9-evidence"','data-grsport-year-drive','data-phase13-fourth=']) assert.ok(html.includes(marker),marker)
 assert.match(readFileSync(new URL('../cars/aqua.html',import.meta.url),'utf8'),/href="\/aqua-2021-ff-vs-efour-choice\.html"/)
})
