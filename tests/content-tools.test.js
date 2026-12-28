import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { dimensionDifferences, escapeText, millimetres } from '../src/comparison-tools.js'
import { findModels, findModelDestinations, normalizeModelQuery } from '../src/model-finder.js'
import { generationComparisonHtml } from '../src/generation-comparison-html.js'
import { withFaceliftEnhancement } from '../src/facelift-enhancements.js'
import { resolveReferences } from '../src/official-sources.js'
import { homeCatalog, homeCarsHtml } from '../src/home-cars-html.js'
import { assignAnnotationLanes } from '../src/annotation-layout.js'
import { topCardVisualAudit, discoveryCardVisualHtml, getDiscoveryImage } from '../src/discovery.js'
import { buildDealerQuestions, findGenerationsByYear, generationYearBounds } from '../src/vehicle-year-finder.js'
import { availableComparisonSpecs, compareSelection, comparisonQuery, parseComparisonQuery } from '../src/compare-selection.js'
import { unpublishedVehicles } from '../src/data/unpublished-vehicles.js'
import { seatDriveDecisions } from '../src/data/seat-drive-decisions.js'
import { phase19ParkingSeatPages } from '../src/data/phase19-parking-seat-guides.js'
import { carCostRound3Guides } from '../src/data/phase19-cost-round3-guides.js'
import { familyFourWheelGuides } from '../src/data/phase-new-family-4wd-guides.js'
import { phaseGUsedGradeGuides } from '../src/data/phaseg-used-grade-guides.js'
import { phase134SubaruLegacy2006Guides } from '../src/data/phase134-subaru-legacy-2006-guides.js'
import { buyerDecisionGuides } from '../src/data/buyer-decision-guides.js'
import { chronologicalGenerationEntries } from '../src/generation-order.js'
import { qualifiesImageFreeCalculator } from '../scripts/quality-calculator-no-image.mjs'

test('寸法差は同じ単位の単一数値だけ計算する', () => {
  assert.equal(millimetres('1,750 mm'),1750)
  assert.equal(millimetres('1,750–1,790 mm'),null)
  assert.equal(millimetres('1.75 m'),null)
  assert.deepEqual(dimensionDifferences([['全長','4,000 mm','3,950 mm'],['全高','1,700 mm','仕様による']]).map(r=>r.difference),[-50,null])
})
test('ユーザー入力をHTMLとして扱わない', () => {
  assert.equal(escapeText('<script>"&'), '&lt;script&gt;&quot;&amp;')
})
const cars = await Promise.all(readdirSync(new URL('../src/cars/',import.meta.url)).filter(p=>p.endsWith('.js')).map(async p=>({...((await import(`../src/cars/${p}`)).default),slug:p.replace('.js','')})))

test('未完成の新規18車種は画像と公式資料を持つ隔離下書きで公開一覧に入らない', () => {
  assert.equal(unpublishedVehicles.length, 18)
  for (const draft of unpublishedVehicles) {
    assert.ok(draft.sources.length >= 2)
    assert.equal(draft.images.status, 'missing')
    assert.equal(draft.images.subjects.length, draft.generations.length)
    assert.equal(draft.images.plannedFiles.length, draft.generations.length)
    assert.ok(draft.images.plannedFiles.every(plan => draft.sources.includes(plan.referenceURL) && plan.distinguishingCues))
    assert.ok(existsSync(new URL(`../drafts/models/${draft.slug}.html`, import.meta.url)))
    assert.ok(!existsSync(new URL(`../src/cars/${draft.slug}.js`, import.meta.url)))
    assert.ok(!existsSync(new URL(`../cars/${draft.slug}.html`, import.meta.url)))
  }
})

test('任意比較は異なる2車種と同一車種の別世代を許し同じ世代を拒否する', () => {
  const voxy = cars.find(car => car.slug === 'voxy')
  const noah = cars.find(car => car.slug === 'noah')
  assert.equal(compareSelection({ car: voxy, generation: voxy.generations[0] }, { car: noah, generation: noah.generations[0] })?.length, 2)
  assert.equal(compareSelection({ car: voxy, generation: voxy.generations[0] }, { car: voxy, generation: voxy.generations[1] })?.[1].href, '/cars/voxy.html')
  assert.equal(compareSelection({ car: voxy, generation: voxy.generations[0] }, { car: voxy, generation: voxy.generations[0] }), null)
})

test('比較URLは掲載済み車種の有効な別世代だけを復元する', () => {
  const pair = parseComparisonQuery('?left=voxy:3&right=sienta:2', cars)
  assert.deepEqual(pair?.map(item => item.car.slug), ['voxy', 'sienta'])
  assert.equal(comparisonQuery(...pair), '?left=voxy%3A3&right=sienta%3A2')
  assert.equal(parseComparisonQuery('?left=voxy:3&right=voxy:3', cars), null)
  assert.equal(parseComparisonQuery('?left=fit:0&right=voxy:3', cars), null)
  assert.equal(parseComparisonQuery('?left=voxy:99&right=sienta:2', cars), null)
  assert.equal(parseComparisonQuery('?left=voxy:3&right=javascript:0', cars), null)
})

test('寸法と定員は公式資料で年式・グレードを固定した世代だけに出す', () => {
  const pair = parseComparisonQuery('?left=voxy:3&right=sienta:2', cars)
  const [voxy, sienta] = compareSelection(...pair)
  assert.deepEqual([voxy.spec.length, voxy.spec.width, voxy.spec.height, voxy.spec.seats], [4695, 1730, 1895, 7])
  assert.deepEqual([sienta.spec.length, sienta.spec.width, sienta.spec.height, sienta.spec.seats], [4260, 1695, 1695, 7])
  assert.match(voxy.spec.source, /^https:\/\/toyota\.jp\//)
  assert.equal(compareSelection({ car: pair[0].car, generation: pair[0].car.generations[0] }, pair[1])[0].spec.code, 'TA-AZR60G')
  assert.deepEqual([voxy.spec.wheelbase, voxy.spec.turningRadius, voxy.spec.slidingDoors], [2850, 5.5, true])
  assert.deepEqual([sienta.spec.wheelbase, sienta.spec.turningRadius, sienta.spec.slidingDoors], [2750, 5.0, true])
  const suvPair = parseComparisonQuery('?left=rav4:0&right=harrier:3', cars)
  const [rav4, harrier] = compareSelection(...suvPair)
  assert.deepEqual([rav4.spec.code, rav4.spec.length, rav4.spec.wheelbase, rav4.spec.seats], ['6AA-AXAH54', 4600, 2690, 5])
  assert.deepEqual([harrier.spec.code, harrier.spec.length, harrier.spec.wheelbase, harrier.spec.seats], ['6BA-MXUA80', 4740, 2690, 5])
  assert.equal(rav4.spec.slidingDoors, undefined) // Unsupported details stay unknown.
  const newerRav4 = compareSelection({ car: suvPair[0].car, generation: suvPair[0].car.generations[1] }, suvPair[1])[0].spec
  assert.deepEqual([newerRav4.code, newerRav4.seats, newerRav4.drive], ['6AA-AXAN64', 5, '4WD'])
  assert.match(newerRav4.grade, /^2025年12月 Z ハイブリッド/)
  assert.match(newerRav4.source, /^https:\/\/toyota\.jp\/ucar\/catalog\/brand-TOYOTA\/car-RAV4\/202512\//)
})

test('兄弟車・ミニバン・SUVの追加諸元は指定世代と正式なグレードに限る', () => {
  const expected = [
    ['alphard', 1, 'DBA-ANH20W', 4865, 1840, 1900, 2950, 5.9, 7],
    ['alphard', 2, 'DBA-AGH30W', 4950, 1850, 1935, 3000, 5.8, 7],
    ['vellfire', 0, 'DBA-ANH20W', 4885, 1840, 1900, 2950, 5.9, 7],
    ['vellfire', 1, 'DBA-AGH30W', 4935, 1850, 1880, 3000, 5.8, 7],
    ['noah', 1, 'DBA-ZRR70G', 4595, 1695, 1850, 2825, 5.5, 8],
    ['corolla-cross', 0, '6AA-ZVG13', 4455, 1825, 1620, 2640, 5.2, 5],
    ['noah', 2, 'DBA-ZRR80G', 4695, 1695, 1825, 2850, 5.5, 8],
    ['noah', 3, '6BA-MZRA90W', 4695, 1730, 1895, 2850, 5.5, 7],
    ['voxy', 1, 'DBA-ZRR70G', 4595, 1695, 1850, 2825, 5.5, 8],
    ['voxy', 2, 'DBA-ZRR80G', 4695, 1695, 1825, 2850, 5.5, 7],
    ['sienta', 0, 'UA-NCP81G', 4100, 1695, 1670, 2700, 5.2, 7],
    ['sienta', 1, 'DBA-NSP170G', 4235, 1695, 1675, 2750, 5.2, 7],
    ['alphard', 3, '3BA-AGH40W', 4995, 1850, 1935, 3000, 5.9, 7],
    ['vellfire', 2, '5BA-TAHA40W', 4995, 1850, 1945, 3000, 5.9, 7],
  ]
  for (const [slug, index, ...values] of expected) {
    const car = cars.find(item => item.slug === slug)
    const selection = { car, generation: car.generations[index], index }
    const other = { car: cars.find(item => item.slug === 'voxy'), generation: cars.find(item => item.slug === 'voxy').generations[3], index: 3 }
    const spec = compareSelection(selection, other)[0].spec
    assert.deepEqual([spec.code, spec.length, spec.width, spec.height, spec.wheelbase, spec.turningRadius, spec.seats], values)
    assert.match(spec.grade, /20\d\d年\d{1,2}月/)
    assert.match(spec.source, /^https:\/\/toyota\.jp\/ucar\/catalog\//)
    assert.equal(spec.slidingDoors, undefined)
  }
  const alphard = cars.find(item => item.slug === 'alphard')
  const voxy = cars.find(item => item.slug === 'voxy')
  assert.equal(compareSelection({ car: alphard, generation: alphard.generations[0] }, { car: voxy, generation: voxy.generations[0] })[0].spec.code, 'DBA-ANH10W')
})

test('TOP車種カードで別車種が同一画像データを共有しない', () => {
  const seen = new Map()
  for (const car of cars) {
    const image = getDiscoveryImage(car)
    const bytes = readFileSync(new URL(`../public${image}`, import.meta.url))
    const hash = createHash('sha256').update(bytes).digest('hex')
    assert.ok(!seen.has(hash), `${car.slug} duplicates ${seen.get(hash)}`)
    seen.set(hash, car.slug)
  }
})
test('TOP全車種カードは軽量WebP派生画像を使いMaster Assetを直接配信しない', () => {
  const images=cars.map(car=>getDiscoveryImage(car))
  assert.equal(images.length,43)
  assert.equal(new Set(images).size,43)
  assert.equal(images.filter(Boolean).length,43)
  for(const image of images.filter(Boolean)){
    assert.match(image,/^\/images\/top-cards\/(?:reviewed-20261202\/)?[a-z0-9-]+\.webp$/)
    const file=new URL(`../public${image}`,import.meta.url)
    assert.ok(existsSync(file),image)
    assert.ok(statSync(file).size<250_000,`${image} is too large`)
  }
})
test('再考証したTOP画像は関連車カードにも表示され、保留表示を残さない', () => {
  for (const slug of ['voxy', 'noah', 'prius', 'vezel', 'solio', 'delica-mini', 'stepwgn']) {
    const car = cars.find(item => item.slug === slug)
    assert.equal(getDiscoveryImage(car), `/images/top-cards/reviewed-20261202/${slug}.webp`, slug)
    assert.match(discoveryCardVisualHtml(car), /<img\b/, slug)
  }
  for (const car of cars) {
    const html = discoveryCardVisualHtml(car)
    assert.doesNotMatch(html, /src="(?:null|undefined)"/)
    if (getDiscoveryImage(car)) assert.match(html, /<img\b[^>]*src="\/images\//)
    else assert.doesNotMatch(html, /<img\b/)
  }
})
test('TOPはライセンス同梱のローカル書体を読み込む', () => {
  const html=readFileSync(new URL('../index.html',import.meta.url),'utf8')
  const css=readFileSync(new URL('../src/design-system.css',import.meta.url),'utf8')
  assert.ok(!html.includes('fonts.googleapis.com'))
  assert.match(css,/--cv-font:.*Zen Kaku Gothic New CV/)
  assert.match(css,/font-display: swap/)
  for (const weight of ['Regular','Medium','Bold']) assert.ok(existsSync(new URL(`../public/fonts/ZenKakuGothicNew-${weight}.woff2`,import.meta.url)))
  assert.ok(existsSync(new URL('../public/fonts/OFL-ZenKakuGothicNew.txt',import.meta.url)))
})
test('TOPの43車種は初期HTMLで到達可能なままメーカー絞り込みを提供する', () => {
  const html=readFileSync(new URL('../index.html',import.meta.url),'utf8')
  const js=readFileSync(new URL('../src/home.js',import.meta.url),'utf8')
  assert.match(html,/id="maker-filter"[^>]+hidden/)
  assert.match(html,/id="maker-groups"/)
  assert.match(js,/aria-pressed/)
  assert.match(js,/filter_home_cars/)
  assert.match(js,/group\.hidden = !matches/)
})

test('TOPはメーカー名の大文字小文字が混在しても同一グループへ統合する', () => {
  // Use existing studio-profile slugs; the production renderer must still
  // reject unknown, unapproved vehicle art instead of silently falling back.
  const html = homeCarsHtml([
    { slug:'freed', vehicleName:'ONE', maker:'Honda' },
    { slug:'n-box', vehicleName:'TWO', maker:'HONDA' },
  ])
  assert.throws(() => homeCarsHtml([{ slug:'one', vehicleName:'ONE', maker:'Honda' }]), /Missing published vehicle studio profile/)
  assert.equal((html.match(/class="maker-group"/g) || []).length, 1)
  assert.equal((html.match(/class="maker-name">HONDA/g) || []).length, 1)
  assert.match(html, /ONE/)
  assert.match(html, /TWO/)
})

test('近接する世代注釈はスマホで同じ行に重ならない', () => {
  const lanes = assignAnnotationLanes([
    { x:68, y:39, label:'鋭いヘッドランプ', dir:'top', labelX:67 },
    { x:58, y:25, label:'ボンネットスクープ', dir:'top', labelX:55 },
  ])
  assert.deepEqual([...lanes.values()].sort(), [0, 1])
  for (const car of cars) {
    for (const generation of car.generations) {
      const annotations = generation.annotations || []
      const assigned = assignAnnotationLanes(annotations)
      annotations.forEach((annotation, index) => annotations.slice(index + 1).forEach((other, offset) => {
        if (annotation.dir !== other.dir || Math.abs(annotation.labelX - other.labelX) >= 30) return
        assert.notEqual(assigned.get(index), assigned.get(index + offset + 1), `${car.slug} ${generation.title}`)
      }))
    }
  }
})

test('KICKS国内初代P15は公式根拠付き画像を持つ', () => {
  const kicks = cars.find(car => car.slug === 'kicks')
  const first = kicks.generations[0]
  assert.match(first.code, /P15/)
  assert.match(first.image, /kicks-p15-2020-studio-v1\.webp$/)
  assert.ok(existsSync(new URL(`../public${first.image}`, import.meta.url)))
  assert.ok(kicks.references.items.some(item => item.url.includes('/200624-01-j')))
})

test('VOXY・NOAH比較は判断を先に、詳細条件を初期HTML内の段階表示にする', () => {
  const js=readFileSync(new URL('../src/comparison-page.js',import.meta.url),'utf8')
  assert.match(js,/slug === 'voxy-noah'/)
  assert.match(js,/comparison-deep-dive/)
  assert.match(js,/specsHtml.*usedHtml/)
  assert.match(js,/page\.usedChecks && slug !== 'voxy-noah'/)
  assert.match(js,/data-comparison-view="pair"/)
  assert.match(js,/data-comparison-view="single"/)
  assert.match(js,/data-comparison-view-target/)
  assert.doesNotMatch(js,/\/images\/top-cards\/noah\.webp/, 'mismatched NOAH TOP asset must not leak into comparison navigation')
  assert.doesNotMatch(js,/\/images\/top-cards\/voxy\.webp/, 'unverified VOXY TOP image must not leak into comparison navigation')
})
test('型式・全角・日本語・複数条件・該当なしを区別する', () => {
  assert.equal(findModels(cars,'ＪＦ１')[0].car.slug,'n-box')
  assert.ok(findModels(cars,'タント').every(x=>x.car.slug==='tanto'))
  assert.ok(findModels(cars,'タント').length>0)
  assert.equal(findModels(cars,'タント LA600')[0].generation.code.includes('LA600'),true)
  assert.equal(findModels(cars,'<script>unmatched').length,0)
  assert.equal(findModels(cars,'   ').length,0)
})
test('車名検索はかな・英字・表記揺れ・軽微な誤字から歴代と比較へ進める', () => {
  for (const query of ['NBOX','エヌボックス','えぬぼっくす']) assert.equal(findModels(cars,query)[0].car.slug,'n-box')
  for (const query of ['ベルファイア','ヴェルファイヤ']) assert.equal(findModels(cars,query)[0].car.slug,'vellfire')
  for (const query of ['ベゼル','べぜる','VEZEL']) assert.equal(findModels(cars,query)[0].car.slug,'vezel')
  for (const query of ['ボクシー','ぼくしー','VOXY']) assert.equal(findModels(cars,query)[0].car.slug,'voxy')
  for (const query of ['ハスラー','はすらー','MR92S']) assert.equal(findModels(cars,query)[0].car.slug,'hustler')
  for (const query of ['ルーミー','るーみー','M900A']) assert.equal(findModels(cars,query)[0].car.slug,'roomy')
  for (const query of ['ムーヴ','ムーブ','LA850S']) assert.equal(findModels(cars,query)[0].car.slug,'move')
  assert.equal(findModels(cars,'プリウスス')[0].car.slug,'prius')
  assert.equal(normalizeModelQuery('Ｎ－ＢＯＸ'),'nbox')
  const destinations=findModelDestinations(cars,'ヴェルファイア')
  assert.ok(destinations.some(item=>item.href==='/cars/vellfire.html' && item.kind==='歴代'))
  assert.ok(destinations.some(item=>item.kind==='比較'))
  assert.equal(findModelDestinations(cars,'NBOX').some(item=>item.href.includes('roox')),false)
  const jf5=findModelDestinations(cars,'N-BOX JF5',4)
  assert.equal(findModelDestinations(cars,'ノア ヴォクシー 80系')[0]?.href,'/noah-voxy-80-used-compare.html')
  assert.equal(findModelDestinations(cars,'ノア VOXY')[0]?.href,'/choose-two-vehicles.html?leftCar=noah&rightCar=voxy')
  assert.equal(jf5[0].href,'/cars/n-box.html')
  assert.ok(jf5.slice(1).some(item=>item.href==='/n-box-jf3-vs-jf5.html'), 'the matching generation guide should appear before unrelated JF1 guides')
})
test('型式・世代を指定した検索では無関係な比較ガイドを候補に混ぜない', () => {
  assert.equal(findModels(cars, 'JF1/JF2')[0].car.slug, 'n-box')
  assert.deepEqual(findModels(cars, 'M900B'), [], '存在しない型式を1文字違いで補完しない')
  const jf1 = findModelDestinations(cars, 'ＪＦ１')
  assert.equal(jf1[0].href, '/cars/n-box.html')
  assert.ok(jf1.some(item => item.href === '/n-box-jf1-zenki-kouki.html'))
  assert.ok(jf1.every(item => !item.href.includes('jf3-vs-jf5') && !item.href.includes('spacia')))
  const voxy80 = findModelDestinations(cars, 'VOXY 80系')
  assert.ok(voxy80.some(item => item.href === '/voxy-80-zenki-kouki.html'))
  assert.ok(voxy80.every(item => item.href !== '/voxy-60-vs-70.html'))
  // Exact trim levels are not always in guide titles; retain the type guide.
  assert.ok(findModelDestinations(cars, 'ZRR80W').some(item => item.href === '/voxy-80-90-model-codes.html'))
})
test('車名と初度登録年の組み合わせを検索でき、切替年は両世代を残す', () => {
  const nbox = findModels(cars, 'N-BOX 2017年').filter(item => item.car.slug === 'n-box')
  assert.deepEqual(nbox.map(item => item.generation.code), ['JF1/JF2', 'JF3/JF4'])
  assert.equal(findModels(cars, 'VOXY 2018').every(item => item.car.slug === 'voxy'), true)
  assert.deepEqual(findModels(cars, '2017年'), [], '車名のない年だけで無関係な候補を羅列しない')
})
test('車名と初度登録年は境界年を単一世代に断定しない', () => {
  const prius = cars.find(car => car.slug === 'prius')
  const boundary = findGenerationsByYear(prius, 2015)
  assert.ok(boundary.length >= 2, '2015年は30系と50系の候補を残す')
  assert.ok(boundary.some(item => item.code.includes('ZVW30')))
  assert.ok(boundary.some(item => item.code.includes('ZVW50')))
  assert.deepEqual(generationYearBounds(prius.generations.find(item => item.code.includes('ZVW30'))), { start: 2009, end: 2015 })
})
test('YEAR FINDERは全43車種の全販売境界年と前後年を欠落なく判定する', () => {
  assert.equal(cars.length, 43)
  let checkedYears = 0
  for (const car of cars) {
    const bounds = car.generations.filter(generation => !generation.excludeFromYearFinder).map(generation => ({ generation, ...generationYearBounds(generation) }))
    if (car.generations.every(generation => generation.excludeFromYearFinder)) {
      assert.deepEqual(findGenerationsByYear(car, 2026), [], `${car.slug}: 発売前モデルを初度登録年へ混ぜない`)
      continue
    }
    assert.ok(bounds.length > 0, `${car.slug}: 世代定義なし`)
    for (const { generation, start, end } of bounds) {
      assert.ok(Number.isInteger(start) && Number.isInteger(end) && start <= end, `${car.slug}: ${generation.code} の期間が不正`)
      const years = new Set([start - 1, start, start + 1, end - 1, end, end + 1])
      for (const year of years) {
        const actual = findGenerationsByYear(car, year).map(item => item.code).sort()
        const expected = bounds
          .filter(item => year >= item.start && year <= item.end)
          .map(item => item.generation.code)
          .sort()
        assert.deepEqual(actual, expected, `${car.slug} ${year}年`)
        checkedYears += 1
      }
      assert.ok(findGenerationsByYear(car, start).includes(generation), `${car.slug}: 発売年を候補から落としている`)
      assert.ok(findGenerationsByYear(car, end).includes(generation), `${car.slug}: 終了年を候補から落としている`)
    }
  }
  assert.ok(checkedYears >= 400, `境界年前後の検査数が不足: ${checkedYears}`)
})

test('YEAR FINDERは改良年を世代交代と誤認せず、併売・空白年・未対応年を保守的に扱う', () => {
  const bySlug = slug => cars.find(car => car.slug === slug)

  // 2代目EXは3代目発売後も2011年12月まで公式に併売された。
  assert.deepEqual(findGenerationsByYear(bySlug('prius'), 2010).map(item => item.code), ['NHW20', 'ZVW30'])
  assert.deepEqual(findGenerationsByYear(bySlug('prius'), 2012).map(item => item.code), ['ZVW30'])

  // 初度登録年だけでは同一年内の切替月を確定できないため両候補を残す。
  for (const [slug, year] of [['n-box', 2017], ['n-one', 2020], ['delica-mini', 2025], ['roox', 2025]]) {
    assert.ok(findGenerationsByYear(bySlug(slug), year).length >= 2, `${slug} ${year}年は複数候補`)
  }

  // シエラとノマドは世代交代ではなく併売される別仕様。
  assert.deepEqual(findGenerationsByYear(bySlug('jimny'), 2025).map(item => item.code), ['JB74W', 'JC74W'])

  // 6代目終了後、新型発売前の2024年は掲載世代なし。近い世代へ丸めない。
  assert.deepEqual(findGenerationsByYear(bySlug('move'), 2024), [])

  // 改良年は同一世代内の変更であり、別世代を作らない。
  assert.equal(findGenerationsByYear(bySlug('tanto'), 2015).length, 1)
  assert.equal(findGenerationsByYear(bySlug('roomy'), 2020).length, 1)
  assert.equal(findGenerationsByYear(bySlug('spacia'), 2021).length, 1)

  // 掲載範囲外の年は推測で最古・最新世代へ寄せない。
  assert.deepEqual(findGenerationsByYear(bySlug('vezel'), 2012), [])
  assert.deepEqual(findGenerationsByYear(bySlug('corolla-cross'), 2020), [])
})

test('PAJERO発売予定車は初度登録年判定に混ぜずSUBARU車は型式検索できる', () => {
  const pajero = cars.find(car => car.slug === 'pajero')
  assert.equal(findGenerationsByYear(pajero, 2026).some(item => item.title.includes('2026年モデル')), false)
  for (const [query, slug] of [['SLG','forester'], ['GUF','crosstrek'], ['VN5','levorg']]) {
    assert.equal(findModels(cars, query)[0].car.slug, slug)
  }
  for (const slug of ['pajero','forester','crosstrek','levorg','legacy']) {
    const html = readFileSync(new URL(`../dist/cars/${slug}.html`, import.meta.url), 'utf8')
    assert.ok(html.includes('公式画像未掲載'), `${slug}: 旧世代の非架空画像表示がない`)
  }
})
test('LEGACYはB4・Touring Wagon・Outbackと主要型式から検索できる', () => {
  for (const query of ['レガシィ','B4','ツーリングワゴン','OUTBACK','BP5','BN9','BT5']) {
    assert.ok(findModels(cars, query).some(item => item.car.slug === 'legacy'), query)
  }
  const legacy = cars.find(car => car.slug === 'legacy')
  assert.ok(findGenerationsByYear(legacy, 2006).some(item => item.code.includes('BP5')))
  assert.ok(findGenerationsByYear(legacy, 2023).some(item => item.code.includes('BT5')))
})
test('新型車は車名・型式から到達し、発売日を過ぎたe SKYを登録年候補に含める', () => {
  for (const [query, slug] of [['イースカイ','e-sky'], ['ランクルFJ','land-cruiser-fj'], ['E53','elgrand']]) {
    assert.equal(findModels(cars, query)[0].car.slug, slug)
  }
  assert.equal(findModels(cars, 'KBAAS')[0].car.slug, 'e-sky')
  assert.equal(findModels(cars, 'TRJ240W')[0].car.slug, 'land-cruiser-fj')
  const eSky = cars.find(car => car.slug === 'e-sky')
  assert.deepEqual(findGenerationsByYear(eSky, 2025), [])
  assert.deepEqual(findGenerationsByYear(eSky, 2026), [eSky.generations[0]])
  assert.ok(findModels(cars, 'イースカイ 2026').some(item => item.car.slug === 'e-sky'))
  assert.ok(findModels(cars, 'KBAAS 2026').some(item => item.car.slug === 'e-sky'))
  assert.ok(findGenerationsByYear(cars.find(car => car.slug === 'land-cruiser-fj'), 2026).length === 1)
  assert.ok(findGenerationsByYear(cars.find(car => car.slug === 'elgrand'), 2026).some(item => item.code === 'E53'))
  assert.equal(cars.find(car => car.slug === 'e-sky').generations[0].code, 'ZAA-KBAAS')
  assert.equal(cars.find(car => car.slug === 'land-cruiser-fj').generations[0].code, '3BA-TRJ240W-GGTPK')
})
test('KICKS・CR-V・INSIGHT・Super-ONEは車名と主要型式から到達できる', () => {
  for (const [query, slug] of [['P16','kicks'], ['RS5','cr-v'], ['RM7','insight'], ['JG6','super-one']]) {
    assert.equal(findModels(cars, query)[0].car.slug, slug)
  }
  assert.ok(findGenerationsByYear(cars.find(car => car.slug === 'kicks'), 2026).length === 2)
  assert.ok(findGenerationsByYear(cars.find(car => car.slug === 'cr-v'), 2026).some(item => item.code.includes('RS5')))
  assert.ok(findGenerationsByYear(cars.find(car => car.slug === 'insight'), 2026).some(item => item.code.includes('RM7')))
  assert.ok(findGenerationsByYear(cars.find(car => car.slug === 'super-one'), 2026).some(item => item.code.includes('JG6')))
})
test('販売店質問は確定に必要な項目だけを作り車台番号入力を要求しない', () => {
  const nbox = cars.find(car => car.slug === 'n-box')
  const candidates = findGenerationsByYear(nbox, 2017)
  const questions = buildDealerQuestions(nbox, 2017, candidates)
  for (const term of ['型式', '車台番号の先頭部分', '製造時期', 'グレード', '2WD／4WD', '交換・社外部品']) assert.ok(questions.includes(term), term)
  assert.equal(questions.includes('車台番号を入力'), false)
})
test('N-BOX JF1とVOXY 80系は考証済み変更表と車種別部位拡大を初期HTMLに持つ', () => {
  for (const page of ['n-box-jf1-zenki-kouki', 'voxy-80-zenki-kouki']) {
    const html = readFileSync(new URL(`../dist/${page}.html`, import.meta.url), 'utf8')
    for (const label of ['何が変わった？', '変更あり', '仕様による', '未確認', '部位を拡大して比べる', 'ヘッドライト', 'フロントグリル', 'バンパー']) {
      assert.ok(html.includes(label), `${page}: ${label}`)
    }
    const expectedParts = page.startsWith('n-box') ? 1 : 3
    assert.equal((html.match(/data-facelift-part=/g) || []).length, expectedParts, page)
    assert.ok(html.includes('aria-label="拡大比較を閉じる"'), page)
  }
})

test('部位拡大はページ固有座標を使い、GA4へ部位ID以外の入力値を送らない', async () => {
  const { withFaceliftEnhancement, voxy80Enhancement } = await import('../src/facelift-enhancements.js')
  const nbox = withFaceliftEnhancement((await import('../src/data/comparisons/n-box-jf1-zenki-kouki.js')).default)
  for (const config of [nbox.detailCompare, voxy80Enhancement.detailCompare]) {
    assert.ok(config.parts.length >= 1 && config.parts.length <= 3)
    for (const part of config.parts) {
      assert.match(part.id, /^(headlamp|grille|bumper)$/)
      assert.equal(part.focus.length, 2)
      assert.notDeepEqual(part.focus[0], part.focus[1])
      assert.ok(part.point.length >= 25, `${part.id}: 判別ポイントが具体的でない`)
      for (const focus of part.focus) {
        assert.ok(focus.x > 0 && focus.x < 100, `${part.id}: 部位中心Xが不正`)
        assert.ok(focus.y > 0 && focus.y < 100, `${part.id}: 部位中心Yが不正`)
        assert.ok(focus.size >= 25 && focus.size <= 55, `${part.id}: 切り取り範囲が不正`)
      }
      const sizeRatio = Math.max(part.focus[0].size, part.focus[1].size) / Math.min(part.focus[0].size, part.focus[1].size)
      assert.ok(sizeRatio <= 1.04, `${part.id}: 表示範囲差が大きい`)
    }
  }
  assert.notDeepEqual(nbox.detailCompare.parts[0].focus, voxy80Enhancement.detailCompare.parts[0].focus)
  const source = readFileSync(new URL('../src/facelift-detail-tools.js', import.meta.url), 'utf8')
  assert.ok(source.includes("part: part.id"))
  assert.ok(source.includes('cropViewBox'))
  assert.ok(source.includes('viewBox='))
})
test('42比較ページの初期HTMLに本文・出典・画像・メモが揃う', async () => {
  const files=readdirSync(new URL('../src/data/comparisons/',import.meta.url))
  assert.equal(files.length,42)
  for(const file of files){
    const data=(await import(`../src/data/comparisons/${file}`)).default
    const renderedData=withFaceliftEnhancement(data)
    const html=generationComparisonHtml(data)
    assert.ok(!/\bundefined\b|\bnull\b/.test(html),file)
    assert.ok(html.includes(renderedData.answer.title),file)
    assert.ok(html.includes('lc-visual-first'), `${file}: visual-first layout`)
    assert.ok(html.includes('data-download-inspection'),file)
    for(const car of data.cars) {
      if (car.image === null) {
        const approvedOmission = (file === 'prius-50-vs-60.js' && car.id === 'prius50') ||
          (file === 'noah-70-vs-80.js' && car.id === 'noah70') ||
          (file === 'harrier-60-vs-80.js' && car.id === 'harrier80' && data.imageNote.includes('公式2020年型と外観が異なるため停止'))
        assert.ok(approvedOmission, `${file}: unreviewed image omission`)
        assert.match(html, /画像照合中/)
        assert.doesNotMatch(html, /(?:src|href)="(?:null|undefined)"/)
      } else {
        assert.ok(existsSync(new URL(`../public${car.image}`,import.meta.url)),car.image)
      }
    }
    for(const source of data.sources) assert.ok(html.includes(source.href),file)
    const built=readFileSync(new URL(`../dist/${file.replace('.js','.html')}`,import.meta.url),'utf8')
    assert.ok(built.includes('data-prerendered="true"'),file)
    assert.ok(built.includes(renderedData.answer.title),file)
  }
})
test('N-BOXとVOXYの比較画像は横並びと単独表示を安全に切り替えられる', async () => {
  const nbox=(await import('../src/data/comparisons/n-box-jf1-zenki-kouki.js')).default
  const enhancedNbox=withFaceliftEnhancement(nbox)
  const nboxHtml=generationComparisonHtml(nbox)
  assert.ok(nboxHtml.includes('data-comparison-view="pair"'))
  assert.ok(nboxHtml.includes('data-comparison-view="single"'))
  assert.equal((nboxHtml.match(/class="lc-image-marker"/g)||[]).length,0)
  assert.equal((nboxHtml.match(/class="lc-image-labels"/g)||[]).length,2)
  assert.ok(nboxHtml.includes('comparison-hero-compact'))
  assert.ok(nboxHtml.includes('型式・仕様・購入前確認'))
  assert.ok(nboxHtml.includes('比較条件と画像について'))
  assert.ok(enhancedNbox.cars.every(car=>car.presentation?.scale===1.08))
  assert.ok(enhancedNbox.links.every(link=>link.image?.endsWith('.webp') && link.imageLoading==='eager'))
  assert.equal((nboxHtml.match(/class="lc-related-card"/g)||[]).length,3)
  assert.equal((nboxHtml.match(/loading="eager" fetchpriority="low"/g)||[]).length,3)
  const voxy=readFileSync(new URL('../src/voxy-80-zenki-kouki.js',import.meta.url),'utf8')
  assert.ok(voxy.includes('data-comparison-view-target'))
  assert.ok(voxy.includes('bindComparisonViewToggle'))
  assert.ok(voxy.includes('facelift-card-details'))
  assert.ok(!voxy.includes('lc-image-marker'))
  assert.ok(voxy.includes('lc-image-labels'))
  assert.ok(voxy.includes('comparison-hero-compact'))
  assert.ok(voxy.includes('型式・仕様・購入前確認'))
})
test('ホームはJavaScript実行前から43車種すべての歴代ページにリンクする',()=>{
  const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8')
  for(const car of cars) assert.ok(html.includes(`/cars/${car.slug}.html`),car.slug)
  const catalog=homeCatalog(cars)
  assert.equal(catalog.length,43)
  for(const slug of ['rav4','cx-5','roox','delica-mini','jimny']) {
    assert.ok(catalog.some(car=>car.slug===slug && car.href===`/cars/${slug}.html`),slug)
    assert.ok(html.includes(`href="/cars/${slug}.html"`),slug)
  }
  assert.ok(html.includes('全43車種'))
  assert.ok(!html.includes('mini-card-kind'))
  assert.ok(!html.includes('>新旧比較<'))
})
test('1世代のみの車種は同じ画像を比較せず単一モデルとして表示する',()=>{
  const singleGenerationCars=cars.filter(car=>car.generations.length===1)
  assert.deepEqual(singleGenerationCars.map(car=>car.slug).sort(),['corolla-cross','e-sky','esquire','land-cruiser-fj','raize','roomy','super-one','wagon-r-smile'])
  for(const car of singleGenerationCars){
    const html=readFileSync(new URL(`../dist/cars/${car.slug}.html`,import.meta.url),'utf8')
    assert.ok(html.includes('static-crawl-fallback--single-generation'),car.slug)
    assert.ok(html.includes('掲載モデル・外観の手がかり'),car.slug)
    assert.ok(!html.includes('id="heritage"'),car.slug)
    assert.ok(!html.includes('id="timeline"'),car.slug)
    assert.ok(!html.includes('id="compare"'),car.slug)
    assert.ok(!html.includes('1つの掲載区分'),car.slug)
  }
})

test('歴代カードは車体全体を表示し、共通ズームで見切れさせない',()=>{
  const css=readFileSync(new URL('../src/car-page.css',import.meta.url),'utf8')
  assert.match(css,/\.timeline-thumb img\s*\{[^}]*object-fit:\s*contain/s)
  assert.match(css,/\.timeline-thumb img\s*\{[^}]*transform:\s*none/s)
  assert.match(css,/data-vehicle="voxy"[^}]*data-vehicle="noah"[^}]*timeline-thumb/s)
})

test('歴代詳細画像は実画像比率に合わせ、4:3車両の屋根や車輪を切らない',()=>{
  const css=readFileSync(new URL('../src/car-page.css',import.meta.url),'utf8')
  const js=readFileSync(new URL('../src/car-page.js',import.meta.url),'utf8')
  assert.match(css,/aspect-ratio:\s*var\(--detail-visual-ratio/)
  assert.match(js,/naturalWidth\s*\/\s*refs\.image\.naturalHeight/)
  assert.match(js,/VISUAL_IMAGE_PCT\s*\/\s*100/)
})

test('歴代比較スライダーも実画像比率とcontainで車体を見切れさせない',()=>{
  const css=readFileSync(new URL('../src/car-page.css',import.meta.url),'utf8')
  const js=readFileSync(new URL('../src/car-page.js',import.meta.url),'utf8')
  assert.match(css,/aspect-ratio:\s*var\(--compare-image-ratio/)
  assert.match(css,/\.compare-base,[^{]+\{[^}]*object-fit:\s*contain/s)
  assert.match(js,/--compare-image-ratio/)
})
test('新規歴代車種もTOP専用のフロント右向き三四半角アセットを使う',()=>{
  const expected={
    rav4:'/images/cars/rav4/top-card-front-right-v1.png',
    'cx-5':'/images/cars/cx-5/top-card-front-right-v2.png',
    roox:'/images/cars/roox/top-card-front-right-v1.png',
    jimny:'/images/cars/jimny/top-card-front-right-v2.png',
    hustler:'/images/cars/hustler/top-card-front-right-v2.png',
    roomy:'/images/cars/roomy/top-card-front-right-v3.png',
    'n-one':'/images/cars/n-one/jg3-2020-original-ff-v1.png',
    'wagon-r-smile':'/images/cars/wagon-r-smile/mx91s-2024-hybrid-x-ff-v1.png',
    move:'/images/cars/move/top-card-front-right-v2.png',
    aqua:'/images/cars/aqua/mxpk11-2021-z-ff-v1.png',
    yaris:'/images/cars/yaris/mxph10-2020-hybrid-g-ff-v1.png',
    raize:'/images/cars/raize/a202a-2021-hybrid-z-ff-v1.png',
  }
  for(const [slug,image] of Object.entries(expected)){
    const card=homeCatalog(cars).find(item=>item.slug===slug)
    assert.equal(card?.homeCardImage,image,slug)
    assert.ok(existsSync(new URL(`../public${image}`,import.meta.url)),image)
  }
  assert.equal(homeCatalog(cars).find(item=>item.slug==='delica-mini')?.homeCardImage,null)
})
test('TOP車種カードは全車フロント右向き・フロント優勢3/4の目視監査を必須にする',()=>{
  assert.deepEqual(Object.keys(topCardVisualAudit).sort(),cars.map(car=>car.slug).sort())
  for(const car of cars){
    assert.deepEqual(topCardVisualAudit[car.slug],{direction:'front-right',angle:'front-dominant-3q'},car.slug)
    const image=getDiscoveryImage(car)
    assert.ok(image && existsSync(new URL(`../public${image}`,import.meta.url)),`${car.slug}: missing audited TOP asset`)
  }
  const corollaCross=cars.find(car=>car.slug==='corolla-cross')
  assert.equal(getDiscoveryImage(corollaCross),'/images/top-cards/corolla-cross.webp')
  assert.notEqual(getDiscoveryImage(corollaCross),corollaCross.heroImage,'TOP image must stay independent from the comparison/hero asset')
})
test('個別の配列形式出典を優先し、確認日を捏造しない',()=>{
  const refs=resolveReferences(cars.find(car=>car.slug==='tanto'))
  assert.ok(refs.items.length >= 11, 'launch releases and four reviewed individual grades stay attributed')
  assert.equal(refs.checkedAt,undefined)
  assert.ok(refs.items.every(item => /^https:\/\/(?:www\.daihatsu\.com|u-catch\.daihatsu\.co\.jp)\//.test(item.url)))
  assert.ok(refs.items.some(item=>item.url.endsWith('/20150427-01.html')))
  assert.ok(refs.items.some(item=>item.url.endsWith('/20151214-02.html')))
  for (const grade of ['10014483', '10044860', '10085041', '10122383']) {
    assert.ok(refs.items.some(item => item.url.endsWith(`/GRADE__${grade}/`)), `missing official Tanto grade ${grade}`)
  }
  for(const car of cars) assert.ok(resolveReferences(car)?.items.length>0,car.slug)
})
test('公開候補の初期HTMLとサイトマップに欠落・重複見出しがない',()=>{
  const xml=readFileSync(new URL('../dist/sitemap.xml',import.meta.url),'utf8')
  const urls=[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1])
  assert.ok(urls.length>=156)
  assert.equal(new Set(urls).size,urls.length)
  for(const page of ['freed-2024-serena-c28-three-row','spacia-mk94-roox-b45-rear-seat','tanto-la650-nbox-jf5-boarding','move-la850-wagon-r-smile-sliding','roomy-m900-sienta-10-family-size','rav4-50-forester-sl-awd','cx5-kf-corolla-cross-2023-family','delica-d5-serena-c28-family-trip','prius60-yaris210-hybrid-parking','aqua-mxpk-roomy-m900-door','stepwgn2022-noah90-tailgate','solio-ma37-sienta10-seat-choice','hustler-mr92-raize-a202-kei-suv']) assert.ok(urls.includes(`https://carvista.jp/${page}.html`),page)
  for(const url of urls){
    const pathname=new URL(url).pathname
    const html=readFileSync(new URL(`../dist${pathname==='/'?'/index.html':pathname}`,import.meta.url),'utf8')
    assert.equal((html.match(/<h1\b/g)||[]).length,1,pathname)
    assert.equal((html.match(/rel="canonical"/g)||[]).length,1,pathname)
    const rendered=html.replace(/<!--[\s\S]*?-->/g,'').replace(/<script[\s\S]*?<\/script>/gi,'').replace(/<style[\s\S]*?<\/style>/gi,'')
    const unresolved=/\bundefined\b|\bnull\b|\bNaN\b|\[object Object\]|\$\{[^}]+\}|\{\{[^}]+\}\}|<%[\s\S]*?%>/i
    const invalid=/\bundefined\b|\bnull\b|\bNaN\b|\[object Object\]|\$\{[^}]+\}|\{\{[^}]+\}\}|<%[\s\S]*?%>|\b(?:lorem ipsum|TBD|TODO|PLACEHOLDER)\b/i
    const visibleText=rendered.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()
    assert.ok(!unresolved.test(rendered) && !invalid.test(visibleText),`${pathname}: unresolved display value`)
    for(const heading of rendered.matchAll(/<h([1-4])\b([^>]*)>([\s\S]*?)<\/h\1>/gi)){
      const text=heading[3].replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()
      const dynamic=/\bid="(?:detail-title|facelift-dialog-title)"/.test(heading[2])
      assert.ok((text || dynamic) && !invalid.test(text),`${pathname}: invalid heading ${text}`)
    }
    for(const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) assert.doesNotThrow(()=>JSON.parse(m[1]),pathname)
  }
  const redirects=JSON.parse(readFileSync(new URL('../vercel.json',import.meta.url),'utf8')).redirects
  for(const redirect of redirects) assert.ok(!urls.includes(`https://carvista.jp${redirect.source}`))
  for(const page of ['voxy-60-vs-70','solio-ma15s-zenki-kouki','vellfire-20-zenki-kouki','prius-30-zenki-kouki']) assert.ok(existsSync(new URL(`../dist/${page}.html`,import.meta.url)))
})

test('歴代ページの世代表示値と変化期間は全車種で展開済み',()=>{
  for(const car of cars){
    for(const generation of car.generations){
      for(const key of ['era','title','code','period','yearRange']){
        assert.equal(typeof generation[key],'string',`${car.slug}: ${key} is not a string`)
        assert.ok(generation[key].trim(),`${car.slug}: ${key} is empty`)
      }
      if(generation.facelift?.fromYear || generation.facelift?.toYear){
        assert.equal(typeof generation.facelift.fromYear,'string',`${car.slug} ${generation.title}: missing fromYear`)
        assert.equal(typeof generation.facelift.toYear,'string',`${car.slug} ${generation.title}: missing toYear`)
        assert.ok(generation.facelift.fromYear.trim() && generation.facelift.toYear.trim(),`${car.slug} ${generation.title}: empty change period`)
      }
    }
    const html=readFileSync(new URL(`../dist/cars/${car.slug}.html`,import.meta.url),'utf8')
    const cards=[...html.matchAll(/<article class="static-generation-card">([\s\S]*?)<\/article>/g)]
    assert.equal(cards.length,car.generations.length,`${car.slug}: static generation card count`)
    const displayedGenerations = chronologicalGenerationEntries(car.generations).map(entry => entry.generation)
    for(const [index,match] of cards.entries()){
      const text=match[1].replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()
      assert.ok(text.includes(displayedGenerations[index].title),`${car.slug}: generation title`)
      assert.ok(text.includes(displayedGenerations[index].code),`${car.slug}: generation code`)
      assert.ok(text.includes(displayedGenerations[index].period),`${car.slug}: generation period`)
      assert.ok(!/undefined|null|NaN|\[object Object\]/i.test(text),`${car.slug}: invalid visible value`)
      if(displayedGenerations[index].facelift?.points?.length){
        const yearLabel=value=>/\d$/.test(String(value))?`${value}年`:String(value)
        const period=displayedGenerations[index].facelift.fromYear && displayedGenerations[index].facelift.toYear
          ? `${yearLabel(displayedGenerations[index].facelift.fromYear)}から${yearLabel(displayedGenerations[index].facelift.toYear)}までの主な変化`
          : '主な変化'
        assert.ok(text.includes(period),`${car.slug}: change heading fallback`)
      }
    }
  }
})

test('本番は低リスク防御ヘッダーを強制しCSPだけReport-Onlyで検証する',()=>{
  const vercel=JSON.parse(readFileSync(new URL('../vercel.json',import.meta.url),'utf8'))
  const globalHeaders=vercel.headers?.find(rule=>rule.source==='/(.*)')?.headers||[]
  const byName=new Map(globalHeaders.map(header=>[header.key,header.value]))
  assert.equal(byName.get('X-Content-Type-Options'),'nosniff')
  assert.equal(byName.get('Referrer-Policy'),'strict-origin-when-cross-origin')
  assert.equal(byName.get('X-Frame-Options'),'DENY')
  assert.match(byName.get('Permissions-Policy')||'',/camera=\(\).*microphone=\(\).*geolocation=\(\)/)
  assert.equal(byName.get('Strict-Transport-Security'),'max-age=31536000')
  const reportOnly=byName.get('Content-Security-Policy-Report-Only')||''
  assert.match(reportOnly,/script-src 'self' 'unsafe-inline' https:/)
  assert.match(reportOnly,/object-src 'none'/)
  assert.ok(!byName.has('Content-Security-Policy'),'未検証の強制CSPを公開しない')
  const ninjaTag=readFileSync(new URL('../scripts/ninja-official-switch.tag.txt',import.meta.url),'utf8').replace(/\r\n/g,'\n')
  assert.equal(ninjaTag,'<!-- admax -->\n<script src="https://adm.shinobi.jp/o/7715cbec85d744324b7fe2302020e023"></script>\n<!-- admax -->\n')
})

test('未検証の広告クリエイティブは全ページで表示しない',()=>{
  const htmlFiles=[]
  const walk=(dir)=>readdirSync(dir,{withFileTypes:true}).forEach(entry=>{
    const path=join(dir,entry.name)
    if(entry.isDirectory())walk(path)
    else if(entry.name.endsWith('.html'))htmlFiles.push(path)
  })
  const distRoot=fileURLToPath(new URL('../dist/',import.meta.url))
  walk(distRoot)
  const tagged=htmlFiles.filter(path=>readFileSync(path,'utf8').includes('data-commercial-slot="ninja-carvista"'))
    .map(path=>relative(distRoot,path).replaceAll('\\','/')).sort()
  assert.deepEqual(tagged,[])
  assert.ok(htmlFiles.every(path=>!readFileSync(path,'utf8').includes('adm.shinobi.jp')))
})

test('制作方針は現在の広告運用と公式出典に一致する',()=>{
  const policy=readFileSync(new URL('../dist/editorial-policy.html',import.meta.url),'utf8')
  assert.ok(policy.includes('忍者AdMaxの広告枠も停止'))
  assert.ok(policy.includes('AdSense広告スクリプトの読み込みは停止'))
  assert.ok(policy.includes('最終更新：2026年12月1日'))
  const aqua=readFileSync(new URL('../src/cars/aqua.js',import.meta.url),'utf8')
  assert.ok(aqua.includes('https://toyota.jp/pages/contents/aqua/002_p_010/pdf/aqua_spec_202509.pdf'))
  assert.ok(!aqua.includes('/request/webcatalog/aqua/aqua_main_202509.pdf'))
})

test('全公開ページは独立したスマホ用ホームヘッダー・先頭ボタンを初期HTMLに持つ',()=>{
  const sitemap=readFileSync(new URL('../dist/sitemap.xml',import.meta.url),'utf8')
  const urls=[...sitemap.matchAll(/<loc>https:\/\/carvista\.jp(.*?)<\/loc>/g)].map(match=>match[1]||'/')
  assert.ok(urls.length>=156)
  assert.equal(new Set(urls).size,urls.length)
  for(const url of urls){
    const file=url==='/'?'index.html':url.replace(/^\//,'')
    const html=readFileSync(new URL(`../dist/${file}`,import.meta.url),'utf8')
    assert.equal((html.match(/data-mobile-site-header/g)||[]).length,2,file)
    assert.ok(html.includes('href="/" aria-label="CarVista ホームへ"'),file)
    assert.ok(html.includes('class="mobile-home-link" href="/" aria-label="ホームへ"'),file)
    assert.ok(html.includes('data-scroll-top aria-label="ページ先頭へ"'),file)
    assert.ok(!html.includes('mobile-quick-nav'),file)
  }
  const controller=readFileSync(new URL('../src/mobile-navigation.js',import.meta.url),'utf8')
  assert.ok(controller.includes('scrollY>360'))
  assert.ok(controller.includes('scrollY<240'))
  assert.ok(!controller.includes('scrollingDown'))
  assert.ok(!controller.includes('overlapsVehicleContent'))
  assert.ok(!controller.includes('setTimeout'))
})

test('ROOMY兄弟ガイドはTrustページではなく固有の編集ガイドとして配信する',()=>{
  const html=readFileSync(new URL('../dist/roomy-tank-thor-justy.html',import.meta.url),'utf8')
  assert.ok(html.includes('"@type":"Article"'))
  assert.ok(html.includes('"@type":"ItemList"'))
  assert.ok(html.includes('"@type":"BreadcrumbList"'))
  assert.ok(html.includes('https://carvista.jp/images/cars/roomy/top-card-front-right-v2.png'))
  assert.ok(!html.includes('/images/cars/voxy/hero-gen4-3q.webp'))
  assert.equal((html.match(/rel="canonical"/g)||[]).length,1)
})

test('N-ONE歴代はガソリン車に範囲を限定しN-ONE e:を混同しない',()=>{
  const html=readFileSync(new URL('../dist/cars/n-one.html',import.meta.url),'utf8')
  assert.ok(html.includes('N-ONE e:は対象外'))
  assert.ok(html.includes('別車種・別型式（JG5）'))
  assert.ok(html.includes('公式G・Lパッケージ／Originalを参照した標準系の制作画像'))
})

test('全index対象コンテンツはJavaScriptなしでも主要回答・画像・出典を持つ',()=>{
  const xml=readFileSync(new URL('../dist/sitemap.xml',import.meta.url),'utf8')
  const urls=[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1])
  const trust=new Set(['/','/about.html','/contact.html','/privacy.html','/editorial-policy.html'])
  const exactGradeTable=new Set([
    ...seatDriveDecisions.filter(guide=>!guide.image).map(guide=>`/${guide.slug}.html`),
    ...buyerDecisionGuides.filter(guide=>!guide.image&&guide.imageEvidence==='not-produced').map(guide=>`/${guide.slug}.html`),
    ...phase19ParkingSeatPages,
  ])
  const sourceOnlyCost=new Set(carCostRound3Guides.filter(guide=>!guide.image&&guide.imageEvidence==='not-produced').map(guide=>`/${guide.slug}.html`))
  const sourceOnlyFamily=new Set(familyFourWheelGuides.map(guide=>`/${guide.slug}.html`))
  const publicRecordFallbacks=new Map([
    ['/used-car-repair-history-display-check.html',['https://www.aftc.or.jp/contents/am/kiyaku/chuuko/hitsuyou.html','https://www.aftc.or.jp/contents/am/kiyaku/chuuko/hinshitsu.html','https://toyota.jp/ucar/about/certificate/','https://www.kokusen.go.jp/c-edu/pdf/tr_ucar_ja_lf.pdf']],
    ['/used-car-recall-status-before-purchase.html',['https://renrakuda.mlit.go.jp/renrakuda/recall-search.html','https://renrakuda.mlit.go.jp/renrakuda/recallinfo-000.html','https://renrakuda.mlit.go.jp/renrakuda/report.html']],
    ['/used-car-contract-cancellation-timing.html',['https://www.faq.kokusen.go.jp/category/show/130?site_domain=default','https://www.kokusen.go.jp/c-edu/pdf/tr_ucar_ja_lf.pdf','https://www.kokusen.go.jp/soudan_topics/data/ucar.html']],
    ['/used-car-recycling-fee-estimate-check.html',['https://www.jars.gr.jp/','https://www.jars.gr.jp/gus/exju0010.html','https://www.kokusen.go.jp/wko/pdf/wko-202403_03.pdf']],
    ['/used-car-mileage-meter-replacement-check.html',['https://www.aftc.or.jp/contents/mc/kiyaku/chuuko/hanbai.html','https://www.aftc.or.jp/contents/am/kiyaku/chuuko/hinshitsu.html','https://wwwtb.mlit.go.jp/tohoku/fs/pdf-file/fs-805.pdf#page=104']],
    ['/sale-loan-balance-purchase-cash.html',['https://www.jpuc.or.jp/useful/article/loan/','https://www.jpuc.or.jp/useful/article/car-appraisal-guide-1/','https://www.aftc.or.jp/contents/am/kiyaku/chuuko/hitsuyou.html']],
    ['/first-year-car-cash-calendar.html',['https://www.aftc.or.jp/contents/am/shiharai/index.html','https://www.aftc.or.jp/contents/am/kiyaku/chuuko/hitsuyou.html','https://www.mlit.go.jp/jidosha/jidosha/tenkenseibi/tenken/t1/t1-2/']],
  ])
  for(const url of urls){
    const pathname=new URL(url).pathname
    if(trust.has(pathname)) continue
    const html=readFileSync(new URL(`../dist${pathname}`,import.meta.url),'utf8')
    const body=html.match(/<body[\s\S]*?<\/body>/)?.[0] || ''
    const text=body
      .replace(/<!--[\s\S]*?-->/g,' ')
      .replace(/<script[\s\S]*?<\/script>/g,' ')
      .replace(/<style[\s\S]*?<\/style>/g,' ')
      .replace(/<[^>]+>/g,' ')
      .replace(/&[^;]+;/g,' ')
      .replace(/\s+/g,' ')
      .trim()
    // This is a regression floor, not a claim that length equals quality:
    // it prevents the old 120–200 character crawler shell from returning.
    assert.ok(text.length>=800,`${pathname}: only ${text.length} static characters`)
    const imageWithheld = body.includes('公式カタログとの外観照合で不一致') || body.includes('公式カタログと前面意匠が異なる') || body.includes('公式発売写真との外観照合で不一致が確認されたため掲載を停止') || /制作画像[^<]{0,120}(?:ため掲載を停止しました|の掲載を停止しました|不一致のため掲載停止)/.test(body) || (body.includes('照合済み制作画像はありません') && body.includes('メーカー公式発表の写真を確認'))
    const catalogFallback=exactGradeTable.has(pathname) && body.includes('照合済み制作画像はありません') && body.includes('年式とグレードを固定した公表値') && (body.match(/<th scope="row">/g)||[]).length>=10
    const costSourceFallback=sourceOnlyCost.has(pathname)&&body.includes('掲載可能な照合済み制作画像はありません')&&(body.match(/<th scope="row">/g)||[]).length>=8&&(body.match(/メーカー個別諸元/g)||[]).length>=2
    const familySourceFallback=sourceOnlyFamily.has(pathname)&&body.includes('照合済み制作画像はありません')&&(body.match(/<th scope="row">/g)||[]).length>=5&&(body.match(/https:\/\/toyota\.jp\/ucar\/catalog\//g)||[]).length>=2
    // Contract, recall and recycling decisions are fixed by public records and
    // written terms, not a vehicle photograph. Require every reviewed public
    // source and a concrete decision table instead of adding a misleading car
    // image only to satisfy the visual-content floor.
    const publicRecordSources=publicRecordFallbacks.get(pathname)
    const publicRecordFallback=publicRecordSources?.every(source=>body.includes(`href="${source}"`))
      &&(body.match(/<th scope="row">/g)||[]).length>=3
    const phaseGGuide=phaseGUsedGradeGuides.find(guide=>pathname===`/${guide.slug}.html`)
    const phaseGSourceFallback=phaseGGuide&&body.includes('照合済み制作画像はありません')&&(body.match(/<th scope="row">/g)||[]).length>=7&&[phaseGGuide.left,phaseGGuide.right].every(([model,generation,id])=>{
      const row=availableComparisonSpecs(model,generation).find(spec=>spec.id===id)
      return row?.source&&body.includes(`href="${row.source}"`)
    })&&(body.match(/メーカー個別諸元/g)||[]).length>=2
    const phase134Guide=phase134SubaruLegacy2006Guides.find(guide=>pathname===`/${guide.slug}.html`)
    const phase134SourceFallback=phase134Guide&&body.includes('照合済み制作画像はありません')&&body.includes('メーカー公式発表の写真を確認')&&[phase134Guide.left,phase134Guide.right].every(id=>{
      const row=availableComparisonSpecs('legacy',3).find(spec=>spec.id===id)
      return row?.source&&body.includes(`href="${row.source}"`)
    })
    const calculatorFallback=qualifiesImageFreeCalculator({url:pathname,html,main:body,chars:text.length})
    assert.ok((body.match(/<img\b/g)||[]).length>=1 || (imageWithheld && /https:\/\/(?:toyota\.jp|global\.toyota|www\.subaru\.co\.jp|www\.subaru\.jp|ucar\.subaru\.jp|www\.honda\.co\.jp|newsroom\.mazda\.com|global\.honda|global\.nissannews\.com|history\.nissan\.co\.jp|www\.mitsubishi-motors\.com|www\.mitsubishi-motors\.co\.jp|www\.suzuki\.co\.jp|www\.daihatsu\.com|u-catch\.daihatsu\.co\.jp)\//.test(body)) || catalogFallback || costSourceFallback || familySourceFallback || publicRecordFallback || phaseGSourceFallback || phase134SourceFallback || calculatorFallback,`${pathname}: no image or verified source fallback`)
    assert.ok(/<h2\b/.test(body),`${pathname}: no static information hierarchy`)
    assert.ok(/https:\/\//.test(body),`${pathname}: no static source link`)
    assert.ok(!/画像準備中|alt="(?:undefined|null)"/.test(body),`${pathname}: invalid static image fallback`)
  }
})

test('SERENA C26後期HOLD画像は公開HTMLから参照しない',()=>{
  const xml=readFileSync(new URL('../dist/sitemap.xml',import.meta.url),'utf8')
  for(const match of xml.matchAll(/<loc>(.*?)<\/loc>/g)){
    const pathname=new URL(match[1]).pathname
    const html=readFileSync(new URL(`../dist${pathname==='/'?'/index.html':pathname}`,import.meta.url),'utf8')
    assert.ok(!html.includes('c26-2013-post-facelift-20x-v1.png'),pathname)
  }
})

test('公開車両画像は考証台帳に登録され、未確認を検証済みとして扱わない',()=>{
  const registry=readFileSync(new URL('../docs/product/vehicle-image-verification-registry.tsv',import.meta.url),'utf8')
    .trim().split(/\r?\n/).slice(1).map(line=>line.split('\t'))
  const reviewed=readFileSync(new URL('../docs/product/top-reviewed-image-verification.tsv',import.meta.url),'utf8')
    .trim().split(/\r?\n/).slice(1).map(line=>line.split('\t'))
  assert.equal(reviewed.length,7)
  const byPath=new Map([...registry,...reviewed].map(row=>[row[0],row]))
  const published=new Set()
  for(const file of readdirSync(new URL('../dist',import.meta.url),{recursive:true}).filter(name=>name.endsWith('.html'))){
    const html=readFileSync(new URL(`../dist/${file}`,import.meta.url),'utf8')
    for(const match of html.matchAll(/(?:src|content)="(\/images\/(?:cars|top-cards)\/[^"]+)"/g)) published.add(match[1])
  }
  // The approved studio catalogue migrated some previous hero references
  // from /images/cars and /images/top-cards to a separately pinned profile.
  // Preserve the old total minimum, check every legacy reference against
  // its registry, and add an exact hash and paired-use check for all 43
  // studio profiles; no unverified path can satisfy either count.
  const studio = JSON.parse(readFileSync(new URL('../docs/operations/vehicle-hero-framing-20261223.json',import.meta.url),'utf8')).vehicles
  const home = readFileSync(new URL('../dist/index.html',import.meta.url),'utf8')
  const studioPaths = new Set()
  assert.equal(Object.keys(studio).length,43)
  for(const [slug, profile] of Object.entries(studio)) {
    assert.match(profile.sha256,/^[a-f0-9]{64}$/)
    assert.ok(!studioPaths.has(profile.image),`${slug}: studio path not unique`)
    studioPaths.add(profile.image)
    const detail = readFileSync(new URL(`../dist/cars/${slug}.html`,import.meta.url),'utf8')
    assert.ok(home.includes(profile.image) && detail.includes(profile.image),`${slug}: studio artwork missing from home or detail`)
    const bytes = readFileSync(new URL(`../dist${profile.image}`,import.meta.url))
    assert.equal(createHash('sha256').update(bytes).digest('hex'),profile.sha256,`${slug}: studio artwork hash`)
  }
  assert.ok(new Set([...published,...studioPaths]).size>=179)
  assert.ok(registry.length+reviewed.length>=published.size)
  for(const image of published){
    assert.ok(byPath.has(image),`${image}: verification registry missing`)
    assert.ok(['VERIFIED','CORRECTED','PARTIAL','MISMATCH','UNVERIFIED','HOLD'].includes(byPath.get(image)[3]),`${image}: invalid status`)
  }
  assert.ok(registry.filter(row=>row[3]==='VERIFIED').length>=1)
  assert.ok(registry.filter(row=>row[3]==='HOLD').length>=1)
})

test('視覚比較は照合不能な画像を除外し、制作画像の限界と一次資料を示す',()=>{
  for(const slug of [
    'n-box-2023-vs-2026', 'voxy90-serena-c28-family-compare',
    'sienta10-voxy90-size-seats', 'harrier80-rav4-50-use-compare',
    'freed2024-stepwgn2022-size-seats',
  ]){
    const html=readFileSync(new URL(`../dist/${slug}.html`,import.meta.url),'utf8')
    const visuals=[...html.matchAll(/<img[^>]+src="(\/images\/cars\/[^\"]+)"/g)]
    if(slug==='n-box-2023-vs-2026'){
      assert.equal(visuals.length,1,'mismatched 2026 artwork must stay removed')
      assert.match(html,/Honda公式の2026年N-BOX正面・側面・後面写真/,slug)
      assert.match(html,/global\.honda\/jp\/news\/2026\/4260716-n-box\/image_download\.html/)
      assert.doesNotMatch(html,/src="\/images\/cars\/n-box\/gen3-2026\.webp"/)
    } else if (slug === 'harrier80-rav4-50-use-compare') {
      assert.equal(visuals.length, 1, 'mismatched 2020 Harrier artwork must stay removed')
      assert.match(html, /公式2020年型と外観が異なるため掲載を停止しました/, slug)
      assert.match(html, /global\.toyota\/jp\/newsroom\/toyota\/32732514\.html/, slug)
      assert.doesNotMatch(html, /src="\/images\/cars\/harrier\/gen4-2020-mxua80\.webp"/)
    } else assert.ok(visuals.length>=2,slug)
    assert.ok(visuals.every(match=>existsSync(new URL(`../public${match[1]}`,import.meta.url))),slug)
    assert.match(html,/実車の型式・年式・グレードの証明ではありません/,slug)
    assert.match(html,/メーカー公式資料/,slug)
    assert.doesNotMatch(html,/data-referral="usedCarSearch"/,slug)
  }
})

test('比較ページは仕様・寸法の一次資料照合状態を台帳管理する',()=>{
  const registry=readFileSync(new URL('../docs/product/comparison-spec-verification-registry.tsv',import.meta.url),'utf8')
    .trim().split(/\r?\n/).slice(1).map(line=>line.split('\t'))
  const slugs=readdirSync(new URL('../src/data/comparisons/',import.meta.url)).filter(name=>name.endsWith('.js')).map(name=>name.replace('.js','')).sort()
  assert.deepEqual(registry.map(row=>row[0]).sort(),slugs)
  const verified=registry.reduce((sum,row)=>sum+Number(row[2]),0)
  const hold=registry.reduce((sum,row)=>sum+Number(row[3]),0)
  assert.equal(verified+hold,registry.length*8)
  assert.ok(verified>0)
  assert.ok(hold>0)
  for(const row of registry) assert.ok(['VERIFIED','CORRECTED','HOLD'].includes(row[1]),row[0])
})

test('歴代ページ共通説明に特定車種名を固定しない',()=>{
  const source=readFileSync(new URL('../src/car-page.js',import.meta.url),'utf8')
  assert.ok(source.includes('${config.vehicleName}の役割と技術の変化'))
  assert.ok(!source.includes('プリウスが担った役割'))
})

test('歴代ページは長い共通免責を繰り返さずTrustページへ集約する',()=>{
  for(const car of cars){
    const html=readFileSync(new URL(`../dist/cars/${car.slug}.html`,import.meta.url),'utf8')
    assert.match(html,/制作(?:・画像利用・訂正)?方針/,car.slug)
    assert.ok(!html.includes('CarVistaは各自動車メーカーとは一切関係のない独立したプロジェクトです'),car.slug)
    assert.equal((html.match(/<footer class="policy"/g)||[]).length,1,car.slug)
  }
})

test('Phase 2対象7ページは初期HTMLに固有の比較条件と購入確認情報を持つ',()=>{
  const comparisons=['compare-alphard-vellfire','compare-voxy-noah','compare-freed-sienta','compare-noah-serena-stepwgn','compare-n-box-spacia','compare-voxy-noah-esquire']
  for(const page of comparisons){
    const html=readFileSync(new URL(`../dist/${page}.html`,import.meta.url),'utf8')
    assert.ok(html.includes('比較条件と代表仕様'),page)
    assert.ok(html.includes('中古車で確認すること'),page)
    assert.ok(/(?:6AA|5AA|5BA|6BA|3BA|DBA)-[A-Z0-9]+/.test(html),`${page}: representative model code missing`)
    assert.ok(html.includes('全長×全幅×全高'),page)
  }
  for (const [page, conditions] of [
    ['compare-noah-serena-stepwgn', ['HYBRID Z・7人', 'ハイウェイスターV・8人', 'e:HEV SPADA・7人']],
    ['compare-freed-sienta', ['AIR EX e:HEV・6人', 'HYBRID Z・7人']],
    ['compare-n-box-spacia', ['標準NA・FF', 'HYBRID X・2WD']],
  ]) {
    const html=readFileSync(new URL(`../dist/${page}.html`,import.meta.url),'utf8')
    assert.ok(!html.includes('代表的な仕様を同じ条件で比較') && !html.includes('代表的な仕様を同一条件で比較'),`${page}: unlike grade conditions must not be called the same`)
    for (const condition of conditions) assert.ok(html.includes(condition),`${page}: missing fixed comparison condition ${condition}`)
  }
  const delica=readFileSync(new URL('../dist/cars/delica-d5.html',import.meta.url),'utf8')
  for(const phrase of ['2007年登場｜CV5W','2013年にCV1Wディーゼルを追加','2019年｜同一世代の大幅改良','フルモデルチェンジではありません']) assert.ok(delica.includes(phrase),phrase)
})

test('Phase 3重点3ページは仕様の異なる軸を混同しない',()=>{
  const tanto=readFileSync(new URL('../dist/tanto-l375s-vs-la600s.html',import.meta.url),'utf8')
  assert.ok(tanto.includes('2007年12月17日'))
  assert.ok(tanto.includes('2013年10月3日'))
  assert.ok(tanto.includes('Customは別外装'))

  const harrier=readFileSync(new URL('../dist/harrier-30-vs-60.html',import.meta.url),'utf8')
  assert.ok(harrier.includes('画像から個別グレードを断定せず'))
  assert.ok(harrier.includes('30系240G・2.4Lガソリン・2WD'))
  assert.ok(harrier.includes('掲載画像の仕様を数値の根拠にはしていません'))

  const delica=readFileSync(new URL('../dist/delica-d5-before-after-2019.html',import.meta.url),'utf8')
  assert.ok(delica.includes('外観の改良差とパワートレイン差を分けて確認'))
  assert.ok(delica.includes('同一世代の大幅改良型'))
  assert.ok(delica.includes('型式と燃料を別に確認'))
})

test('ホームは入力欄を先に示しno-JS型式一覧も持つ',()=>{
  const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8')
  assert.ok(html.includes('車名・型式で検索'))
  assert.ok(html.includes('初度登録年から探す'))
  assert.ok(html.indexOf('id="model-finder"') < html.indexOf('id="maker-groups"'))
  assert.ok(html.indexOf('id="model-finder"') < html.indexOf('class="comparison-links"'))
  assert.ok(html.includes('最近の更新'))
  assert.ok(html.includes('2026年11月7日'))
  assert.ok(html.includes('KICKS・CR-V・INSIGHT・SUPER-ONEを追加'))
  assert.ok(html.includes('class="model-directory-group"'))
  for(const code of ['JF1','AGH30','MA36S']) assert.ok(html.includes(code),code)
  assert.ok(html.includes('role="combobox"'))
  assert.ok(html.includes('aria-autocomplete="list"'))
})

test('TOPの信頼情報は読めるコントラストと一致するアクセシブル名を持つ',()=>{
  const html=readFileSync(new URL('../index.html',import.meta.url),'utf8')
  const css=readFileSync(new URL('../src/home.css',import.meta.url),'utf8')
  assert.ok(html.includes('class="home-evolution" id="home-evolution"'))
  assert.ok(html.includes('id="home-menu-toggle"'))
  assert.ok(!html.includes('aria-label="VOXYの歴代モデルを見る"'))
  assert.match(css,/\.policy-text\s*\{[^}]*color:\s*rgba\(244,243,240,\.62\)/s)
  assert.match(css,/\.site-updates time\s*\{[^}]*rgba\(244,243,240,\.62\)/s)
  assert.match(css,/\.brand-note\s*\{[^}]*rgba\(244,243,240,\.62\)/s)
})

test('世代比較ページは説明・共有操作より先に車両画像を表示する',()=>{
  const generation=readFileSync(new URL('../dist/alphard-30-vs-40.html',import.meta.url),'utf8').split('</head>')[1]
  assert.ok(generation.indexOf('class="lc-cars"') < generation.indexOf('比較条件と画像について'))
  assert.ok(generation.indexOf('class="lc-cars"') < generation.indexOf('share-button'))
})

test('初心者用語は必要な車種だけ短く補足する',()=>{
  const nbox=readFileSync(new URL('../dist/cars/n-box.html',import.meta.url),'utf8')
  const voxy=readFileSync(new URL('../dist/voxy-80-zenki-kouki.html',import.meta.url),'utf8')
  const alphard=readFileSync(new URL('../dist/alphard-30-vs-40.html',import.meta.url),'utf8')
  assert.ok(nbox.includes('JFはN-BOXの世代や駆動方式を確認する型式記号'))
  assert.ok(voxy.includes('ZSはスポーティーなエアロ外装のグレード'))
  assert.ok(alphard.includes('GA-K：車の土台となる基本骨格の名称'))
  assert.ok(alphard.includes('逆スラント：フロント上部が下部より前へ出て見える形'))
})

test('兄弟車比較は生成済み初期HTMLでも説明と共有より画像が先にある',()=>{
  const files=readdirSync(new URL('../dist',import.meta.url)).filter(file=>file.startsWith('compare-')&&file.endsWith('.html'))
  assert.ok(files.length>=6,'公開中の兄弟車比較ページを全件検査する')
  for(const file of files){
    const html=readFileSync(new URL(`../dist/${file}`,import.meta.url),'utf8').split('</head>')[1]
    const answer=html.indexOf('class="comparison-answer"')
    const image=html.indexOf('class="comparison-grid"')
    assert.ok(answer>0,file)
    assert.ok(image>0,file)
    assert.ok(answer<image,file)
    assert.ok(image<html.indexOf('class="comparison-image-context"'),file)
    assert.ok(image<html.indexOf('share-button'),file)
    assert.ok(html.includes('画像の制作方針'),file)
  }
})

test('全歴代ページは画像近くに短い制作画像表示を持つ',()=>{
  const pages=readdirSync(new URL('../dist/cars',import.meta.url)).filter(name=>name.endsWith('.html'))
  assert.ok(pages.length>=30)
  for(const file of pages){
    const html=readFileSync(new URL(`../dist/cars/${file}`,import.meta.url),'utf8')
    assert.ok(html.includes('class="static-image-policy"'),file)
    assert.ok(html.includes('掲載画像は公開資料をもとにした制作ビジュアルです'),file)
  }
})

test('全generation比較ページは初期HTMLに3段階の現車確認フローを持つ',()=>{
  const pages=readdirSync(new URL('../dist',import.meta.url)).filter(name=>name.endsWith('.html'))
  const targets=pages.filter(name=>readFileSync(new URL(`../dist/${name}`,import.meta.url),'utf8').split('</head>')[1]?.includes('class="comparison-notebook"'))
  assert.ok(targets.length>=30)
  for(const name of targets){
    const html=readFileSync(new URL(`../dist/${name}`,import.meta.url),'utf8')
    assert.ok(html.includes('写真だけで決めず、3段階で確かめる'),name)
    assert.ok(html.includes('車台番号と装備を照会する'),name)
  }
})

test('購入確認メモは端末保存・消去・ダウンロードを選べる',()=>{
  const html=readFileSync(new URL('../dist/prius-30-vs-50.html',import.meta.url),'utf8')
  assert.match(html,/data-save-inspection/)
  assert.match(html,/data-clear-inspection/)
  assert.match(html,/data-download-inspection/)
  assert.match(html,/内容は外部へ送信しません/)
  assert.match(html,/data-scroll-hint="横にスワイプ"/)
})

test('全generation比較ページは画像ごとに固有の判別点を結び付ける',()=>{
  const pages=readdirSync(new URL('../dist',import.meta.url)).filter(name=>name.endsWith('.html'))
  const targets=pages.filter(name=>readFileSync(new URL(`../dist/${name}`,import.meta.url),'utf8').split('</head>')[1]?.includes('class="comparison-notebook"'))
  for(const name of targets){
    const html=readFileSync(new URL(`../dist/${name}`,import.meta.url),'utf8')
    const imageCards=(html.match(/class="lc-car"/g)||[]).length
    const imageCues=(html.match(/class="lc-image-cue"/g)||[]).length
    const visualPoints=(html.match(/class="lc-visual-points(?: [^"]*)?"/g)||[]).length
    assert.ok(imageCues===imageCards || visualPoints===1,name)
    assert.ok(!html.includes('画像で見る場所</b><strong></strong>'),name)
  }
})

test('検索流入上位3車種は画像比較の直後に計測可能な関連導線を持つ',async()=>{
  const source=readFileSync(new URL('../src/car-page.js',import.meta.url),'utf8')
  assert.ok(source.includes("trackEvent('open_compare_followup'"))
  assert.ok(source.includes('comparisonFollowups.slice(0, 2)'))
  for(const slug of ['noah','voxy','tanto']){
    const car=(await import(`../src/cars/${slug}.js`)).default
    assert.equal(car.comparisonFollowups.length,2)
    for(const item of car.comparisonFollowups){
      assert.ok(item.href.startsWith('/'))
      assert.ok(item.label.length>=8)
    }
  }
})

test('検索反応がある4ページは検索意図と改良境界を初期HTMLで明示する',()=>{
  const noah=readFileSync(new URL('../dist/cars/noah.html',import.meta.url),'utf8')
  const voxy=readFileSync(new URL('../dist/cars/voxy.html',import.meta.url),'utf8')
  const nbox=readFileSync(new URL('../dist/n-box-jf1-zenki-kouki.html',import.meta.url),'utf8')
  const solio=readFileSync(new URL('../dist/solio-ma15s-zenki-kouki.html',import.meta.url),'utf8')
  assert.ok(noah.includes('ノア歴代の顔を比較'))
  assert.ok(noah.includes('標準ボディとエアロ仕様'))
  assert.ok(voxy.includes('ヴォクシー歴代の顔を比較'))
  assert.ok(voxy.includes('2001年〜2007年 · AZR60G / AZR65G'))
  assert.ok(nbox.includes('2015年2月5日の改良境界'))
  assert.ok(solio.includes('2013年11月18日の改良境界'))
})

test('歴代ページの世代選択は日本語・選択中・更新内容を明示する',()=>{
  const js=readFileSync(new URL('../src/car-page.js',import.meta.url),'utf8')
  const css=readFileSync(new URL('../src/car-page.css',import.meta.url),'utf8')
  assert.ok(js.includes('世代を選んで見比べる'))
  assert.ok(js.includes('下の大きな画像・型式・販売期間が切り替わります'))
  assert.ok(js.includes("index === 0 ? '初代' : `${index + 1}代目`"))
  assert.ok(js.includes('を表示中'))
  assert.ok(js.includes('timeline-status'))
  assert.match(css,/\.timeline--grid\[data-count="4"\]/)
  assert.match(css,/\.timeline--scroll \.timeline-options/)
  assert.match(css,/min-height:\s*44px/)
})

test('歴代ページは世代数別UIでも全世代を初期HTMLに保持する',async()=>{
  for(const car of cars){
    const html=readFileSync(new URL(`../dist/cars/${car.slug}.html`,import.meta.url),'utf8')
    for(const generation of car.generations){
      assert.ok(html.includes(generation.code),`${car.slug}: ${generation.code}`)
      assert.ok(html.includes(generation.period),`${car.slug}: ${generation.period}`)
    }
  }
})

test('歴代ページは選択世代の判別点を連動表示し詳細を段階表示する',()=>{
  const js=readFileSync(new URL('../src/car-page.js',import.meta.url),'utf8')
  const css=readFileSync(new URL('../src/car-page.css',import.meta.url),'utf8')
  assert.ok(js.includes("heading.textContent = gen.image ? '画像で見るポイント' : '型式と仕様で選ぶ'"))
  assert.ok(js.includes("refs.numeral.textContent = '選択中'"))
  assert.ok(js.includes("faceliftLabel.textContent = 'この世代の主な改良'"))
  assert.ok(js.includes('全世代の見分け方'))
  assert.ok(js.includes('技術・装備の変化を見る'))
  assert.ok(js.includes('aria-label="${generationLabel(index, generation)}を選択"'))
  assert.match(css,/\.generation-quick-facts/)
  assert.match(css,/\.history-disclosure > summary/)
  assert.match(css,/\.compare-chip\s*\{[\s\S]*min-width:\s*44px;[\s\S]*height:\s*44px;/)
})

test('検索需要上位ページは画像の直後に3点と次の比較を置く',async()=>{
  const js=readFileSync(new URL('../src/car-page.js',import.meta.url),'utf8')
  const css=readFileSync(new URL('../src/car-page.css',import.meta.url),'utf8')
  assert.ok(js.includes('renderQuickGuide(config)'))
  assert.ok(js.includes("trackEvent('open_quick_comparison'"))
  assert.match(css,/\.generation-quick-guide nav a\s*\{[^}]*min-height:\s*44px/s)
  for(const slug of ['solio','noah','voxy']){
    const car=(await import(`../src/cars/${slug}.js`)).default
    assert.equal(car.quickGuide.items.length,3)
    assert.equal(car.quickGuide.links.length,2)
    for(const link of car.quickGuide.links) assert.ok(link.href.startsWith('/'))
  }
  const nbox=readFileSync(new URL('../dist/n-box-jf1-zenki-kouki.html',import.meta.url),'utf8')
  for(const part of ['ヘッドライト','グリル','バンパー']) assert.ok(nbox.includes(part))
})
