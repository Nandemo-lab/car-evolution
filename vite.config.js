import { uxRenewalPlugin } from './scripts/ux-renewal.mjs'
import { vehicleHeroPresentationPlugin } from './scripts/vehicle-hero-presentation.mjs'
import { relatedCars } from './src/discovery.js'
import { staticQuickGuide } from './src/static-quick-guide.js'
import { newModelPages } from './src/data/new-model-pages.js'
import { ninjaParserPlugin } from './scripts/ninja-parser-plugin.mjs'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { runInNewContext } from 'node:vm'
import { defineConfig } from 'vite'
import { homeCarsHtml, homeCatalog, homeComparisonLinksHtml, modelDirectoryHtml } from './src/home-cars-html.js'
import { resolveReferences } from './src/official-sources.js'
import roadmap from './src/roadmap.js'
import { generationComparisonHtml } from './src/generation-comparison-html.js'
import { chronologicalGenerationEntries } from './src/generation-order.js'
import { faceliftChangeMatrixHtml, faceliftDetailCompareHtml } from './src/facelift-detail-tools.js'
import { voxy80Enhancement } from './src/facelift-enhancements.js'
import { vehicleDecisionHtml } from './src/affiliate.js'
import { managedAffiliatePlaceholder } from './src/managed-affiliate.js'
import { historyGuides } from './src/data/history-guide-data.js'
import { gradeVisualGuides } from './src/data/grade-visual-guides.js'
import { practicalGuides, cars as practicalCars } from './src/data/practical-guides.js'
import { parkingScenarios } from './src/data/parking-scenarios.js'
import { gradeDecisionGuides } from './src/data/grade-decision-guides.js'
import { phase19ParkingSeatGuides } from './src/data/phase19-parking-seat-guides.js'
import { visualChangeGuides } from './src/data/visual-change-guides.js'
import { relatedEditorialGuides } from './src/related-editorial-guides.js'
import { powertrainGuides } from './src/data/powertrain-guides.js'
import { vehicleCostGuides } from './src/data/vehicle-cost-guides.js'
import { seatDriveDecisions } from './src/data/seat-drive-decisions.js'
import { buyerDecisionGuides } from './src/data/buyer-decision-guides.js'
import { carCostRound3Guides } from './src/data/phase19-cost-round3-guides.js'
import { crossSegmentGuides } from './src/data/cross-segment-guides.js'
import { safetyDecisionGuides } from './src/data/safety-decision-guides.js'
import { verifiedVisualGuides } from './src/data/verified-visual-guides.js'
import { phase29Pages } from './scripts/phase29-page-source.mjs'
import { phase30Pages } from './scripts/phase30-page-source.mjs'
import { phaseGUsedGradeGuides } from './src/data/phaseg-used-grade-guides.js'
import { phase134SubaruLegacy2006Guides } from './src/data/phase134-subaru-legacy-2006-guides.js'
import { phase135SubaruLegacy2005Guides } from './src/data/phase135-subaru-legacy-2005-guides.js'
import { phase140SubaruLegacy2005SpecialGuides } from './src/data/phase140-subaru-legacy-2005-special-guides.js'

const root = fileURLToPath(new URL('.', import.meta.url))
const redirects = JSON.parse(readFileSync(resolve(root, 'vercel.json'), 'utf8')).redirects || []
const mobileNavigationCss = readFileSync(resolve(root, 'src/mobile-navigation.css'), 'utf8')
const designSystemCss = readFileSync(resolve(root, 'src/design-system.css'), 'utf8')
const mobileNavigationJs = readFileSync(resolve(root, 'src/mobile-navigation.js'), 'utf8')

// Single source of truth for the brand name -- every title/og:site_name/
// JSON-LD name below reads from this constant instead of a repeated
// string literal, so a future rename touches one line, not several.
const SITE_NAME = 'CarVista'

// Production origin. Every canonical/OGP/JSON-LD/sitemap URL below is
// built from this one constant so deployment and search signals agree.
const SITE_ORIGIN = 'https://carvista.jp'

const COMPARISON_PAGES = {
  ...newModelPages,
  'vezel-2024-vs-2026.html': {
    name: 'VEZEL 2024年仕様・2026年改良仕様の違い',
    title: 'ヴェゼル2024年仕様と2026年改良の違い｜e:HEV Zを比較 | CarVista',
    description: 'ホンダ ヴェゼル2代目RV系の2024年仕様と2026年10月改良仕様をe:HEV Z・FFで比較。外装、装備、型式と中古車での確認方法を解説します。',
    image: '/images/cars/vezel/rv5-2026-ehev-z-ff-v1.png',
    models: [
      { name: 'ホンダ VEZEL e:HEV Z 2024年仕様', url: '/vezel-2024-vs-2026.html#vezel2024' },
      { name: 'ホンダ VEZEL e:HEV Z 2026年改良仕様', url: '/vezel-2024-vs-2026.html#vezel2026' },
    ],
  },

  'vellfire-20-zenki-kouki.html': { name:'VELLFIRE 20系 前期・後期', title:'ヴェルファイア20系前期・後期の違い｜見分け方を画像比較 | CarVista', description:'20系ヴェルファイア2.4Z系の前期と2011年11月改良後を画像で比較。グリル、バンパー、型式と中古車での確認方法を解説します。', image:'/images/cars/vellfire/20-2.4z-post-facelift-v1.png', models:[{name:'トヨタ VELLFIRE 20系前期 2.4Z',url:'/vellfire-20-zenki-kouki.html#v20pre'},{name:'トヨタ VELLFIRE 20系後期 2.4Z',url:'/vellfire-20-zenki-kouki.html#v20post'}] },
  'vellfire-20-vs-30.html': { name:'VELLFIRE 20系・30系の違い', title:'ヴェルファイア20系と30系の違い・見分け方 | CarVista', description:'ヴェルファイア20系と30系を画像と公式情報で比較。型式、サイズ、乗り心地、中古車の見分け方を解説します。', image:'/images/cars/vellfire/30-z-a-edition-pre-facelift-v1.png', models:[{name:'トヨタ VELLFIRE 20系',url:'/vellfire-20-vs-30.html#v20'},{name:'トヨタ VELLFIRE 30系',url:'/vellfire-20-vs-30.html#v30'}] },
  'tanto-la600s-zenki-kouki.html': { name:'標準TANTO LA600S 前期・後期', title:'標準タントLA600S前期・後期の違い｜2015年12月改良を比較 | CarVista', description:'標準タントLA600Sの前期と2015年12月改良後を比較。内装や商品構成、SAⅡだけで判別できない理由、車台番号を使った確認方法を解説します。タントカスタムは対象外です。', image:'/images/cars/tanto/la600s-2015-post-facelift-v1.png', models:[{name:'標準タントLA600S前期',url:'/tanto-la600s-zenki-kouki.html#la600pre'},{name:'標準タントLA600S後期',url:'/tanto-la600s-zenki-kouki.html#la600post'}] },
  'sienta-gen2-zenki-kouki.html': { name:'SIENTA 2代目 前期・後期', title:'シエンタ2代目前期・後期の違い・見分け方 | CarVista', description:'シエンタ2代目の前期と後期を比較。2018年改良、グリル、FUNBASE、中古車の見分け方を解説します。', image:'/images/cars/sienta/gen2-2015.png', models:[{name:'シエンタ2代目前期',url:'/sienta-gen2-zenki-kouki.html#sienta2pre'},{name:'シエンタ2代目後期',url:'/sienta-gen2-zenki-kouki.html#sienta2post'}] },
  'n-box-jf1-zenki-kouki.html': { name:'N-BOX JF1/JF2 前期・後期', title:'N-BOX JF1 前期と後期の違い｜2015年改良と中古車の選び方 | CarVista', description:'初代N-BOX JF1（FF）・JF2（4WD）の標準車を画像比較。2015年2月改良の外観、後席スライドのオプション条件、整備費込みの中古車総額の比べ方を解説。Custom・N-BOX+は別仕様です。', image:'/images/cars/n-box/jf1-2015-post-facelift-v1.png', models:[{name:'N-BOX JF1前期',url:'/n-box-jf1-zenki-kouki.html#jf1pre'},{name:'N-BOX JF1後期',url:'/n-box-jf1-zenki-kouki.html#jf1post'}] },
  'solio-ma36s-zenki-kouki.html': { name:'SOLIO MA36S 前期・後期', title:'ソリオMA36S前期・後期の違い・見分け方 | CarVista', description:'標準ソリオMA36Sの前期と後期を比較。2018年仕様変更、安全装備、中古車の見分け方を解説します。', image:'/images/cars/solio/ma36s-2018-post-update-v1.png', models:[{name:'ソリオMA36S前期',url:'/solio-ma36s-zenki-kouki.html#ma36pre'},{name:'ソリオMA36S後期',url:'/solio-ma36s-zenki-kouki.html#ma36post'}] },
  'solio-ma15s-zenki-kouki.html': { name:'SOLIO MA15S 前期・後期', title:'ソリオMA15S前期・後期の違い｜2013年11月の見分け方 | CarVista', description:'標準ソリオMA15Sの前期と後期を画像で比較。2013年11月18日の改良境界、グリル・バンパー、DJEが全車共通ではない点を解説します。', image:'/images/cars/solio/ma15s-2013-post-update-v1.png', models:[{name:'スズキ SOLIO MA15S前期',url:'/solio-ma15s-zenki-kouki.html#ma15pre'},{name:'スズキ SOLIO MA15S後期',url:'/solio-ma15s-zenki-kouki.html#ma15post'}] },
  'stepwgn-rk-vs-rp.html': { name:'STEP WGN RK・RPの違い', title:'ステップワゴン RKとRPの違い・見分け方 | CarVista', description:'標準ステップワゴンのRK系とRP系を画像と公式情報で比較。型式、サイズ、装備、中古車の見分け方を解説します。', image:'/images/cars/stepwgn/gen5-2015.webp', models:[{name:'Honda STEP WGN RK',url:'/stepwgn-rk-vs-rp.html#rk'},{name:'Honda STEP WGN RP',url:'/stepwgn-rk-vs-rp.html#rp'}] },
  'prius-30-vs-50.html': { name:'PRIUS 30系・50系の違い', title:'プリウス 30系と50系の違い・サイズ・見分け方 | CarVista', description:'プリウス30系と50系を画像と公式情報で比較。型式、サイズ、TNGA、安全装備、中古車の見分け方を解説します。', image:'/images/cars/prius/gen4-2015-zvw51-pre-facelift.png', models:[{name:'トヨタ PRIUS 30系',url:'/prius-30-vs-50.html#prius30'},{name:'トヨタ PRIUS 50系',url:'/prius-30-vs-50.html#prius50'}] },
  'prius-30-zenki-kouki.html': { name:'PRIUS 30系 前期・後期', title:'プリウス30系前期・後期の違い｜2011年改良を画像比較 | CarVista', description:'プリウス30系S・2WDの前期と2011年12月改良後を同条件画像で比較。バンパー、グリル、型式と中古車での確認方法を解説します。', image:'/images/cars/prius/zvw30-post-facelift-comparison-v1.png', models:[{name:'トヨタ PRIUS 30系前期 S',url:'/prius-30-zenki-kouki.html#zvw30pre'},{name:'トヨタ PRIUS 30系後期 S',url:'/prius-30-zenki-kouki.html#zvw30post'}] },
  'voxy-60-vs-70.html': { name:'VOXY 60系・70系の違い', title:'ヴォクシー60系と70系の違い｜見分け方・型式を画像比較 | CarVista', description:'初代ヴォクシー60系と2代目70系を画像で比較。ヘッドランプ、グリル、AZR・ZRR型式と中古車での見分け方を解説します。', image:'/images/cars/voxy/gen2-2007.webp', models:[{name:'トヨタ VOXY 60系',url:'/voxy-60-vs-70.html#voxy60'},{name:'トヨタ VOXY 70系',url:'/voxy-60-vs-70.html#voxy70'}] },
  'harrier-30-vs-60.html': { name:'HARRIER 30系・60系の違い', title:'ハリアー 30系と60系の違い・見分け方 | CarVista', description:'ハリアー30系と60系を画像と公式情報で比較。型式、サイズ、装備、中古車の見分け方を解説します。', image:'/images/cars/harrier/gen3-2013-zsu60w.png', models:[{name:'トヨタ HARRIER 30系',url:'/harrier-30-vs-60.html#harrier30'},{name:'トヨタ HARRIER 60系',url:'/harrier-30-vs-60.html#harrier60'}] },
  'noah-70-vs-80.html': { name:'NOAH 70系・80系の違い', title:'ノア70系と80系の違い｜型式・座席と中古車の確認 | CarVista', description:'標準ノア70系と80系の型式、低床化、座席を比較。Siの外装を分け、70系中古車の整備記録と支払総額の確認へつなぎます。', image:'/images/cars/noah/gen3-2014.webp', models:[{name:'トヨタ NOAH 70系',url:'/noah-70-vs-80.html#noah70'},{name:'トヨタ NOAH 80系',url:'/noah-70-vs-80.html#noah80'}] },
  'serena-c25-vs-c26.html': { name:'SERENA C25・C26の違い', title:'セレナ C25とC26の違い・サイズ・見分け方 | CarVista', description:'標準セレナC25とC26を画像と公式情報で比較。型式、サイズ、燃費技術、中古車の見分け方を解説します。', image:'/images/cars/serena/gen4-2010.webp', models:[{name:'日産 SERENA C25',url:'/serena-c25-vs-c26.html#c25'},{name:'日産 SERENA C26',url:'/serena-c25-vs-c26.html#c26'}] },
  'serena-c26-vs-c27.html': { name:'SERENA C26・C27の違い', title:'セレナC26とC27の違い｜型式とe-POWERの確認 | CarVista', description:'C26・C27の型式と顔つきを比較。C27のe-POWER追加、2019年改良を分け、購入候補の動力と装備を確認します。', image:'/images/cars/serena/gen5-2016.webp', models:[{name:'日産 SERENA C26',url:'/serena-c26-vs-c27.html#c26'},{name:'日産 SERENA C27',url:'/serena-c26-vs-c27.html#c27'}] },
  'freed-gen1-vs-gen2.html': { name:'FREED 初代・2代目の違い', title:'フリード 初代と2代目の違い・見分け方 | CarVista', description:'Hondaフリード初代と2代目を画像と公式情報で比較。型式、サイズ、安全装備、中古車の見分け方を解説します。', image:'/images/cars/freed/gen2-2016.webp', models:[{name:'Honda FREED 初代',url:'/freed-gen1-vs-gen2.html#freed1'},{name:'Honda FREED 2代目',url:'/freed-gen1-vs-gen2.html#freed2'}] },
  'solio-ma15s-vs-ma36s.html': { name:'SOLIO MA15S・MA36Sの違い', title:'ソリオ MA15SとMA36Sの違い・見分け方 | CarVista', description:'標準ソリオMA15SとMA36Sを画像と公式情報で比較。型式、サイズ、装備、中古車の見分け方を解説します。', image:'/images/cars/solio/gen3-2015.webp', models:[{name:'スズキ SOLIO MA15S',url:'/solio-ma15s-vs-ma36s.html#ma15s'},{name:'スズキ SOLIO MA36S',url:'/solio-ma15s-vs-ma36s.html#ma36s'}] },
  'sienta-gen1-vs-gen2.html': { name:'SIENTA 初代・2代目の違い', title:'シエンタ 初代と2代目の違い・見分け方 | CarVista', description:'トヨタ シエンタ初代と2代目を画像と公式情報で比較。型式、サイズ、装備、中古車の見分け方を解説します。', image:'/images/cars/sienta/gen2-2015.webp', models:[{name:'トヨタ SIENTA 初代',url:'/sienta-gen1-vs-gen2.html#sienta1'},{name:'トヨタ SIENTA 2代目',url:'/sienta-gen1-vs-gen2.html#sienta2'}] },
  'n-box-jf1-vs-jf3.html': { name:'N-BOX JF1・JF3の違い', title:'N-BOX JF1とJF3の違い・初代と2代目の見分け方 | CarVista', description:'標準N-BOXのJF1とJF3を画像と公式情報で比較。型式、サイズ、安全装備、中古車の見分け方を解説します。', image:'/images/cars/n-box/gen2-2017.webp', models:[{name:'Honda N-BOX JF1',url:'/n-box-jf1-vs-jf3.html#jf1'},{name:'Honda N-BOX JF3',url:'/n-box-jf1-vs-jf3.html#jf3'}] },
  'vellfire-30-vs-40.html': {
    name: 'VELLFIRE 30系・40系の違い', title: 'ヴェルファイア30系と40系の違い・サイズ・見分け方 | CarVista', description: 'ヴェルファイア30系と40系を画像と公式情報で比較。外観、サイズ、装備、中古車での見分け方を解説します。', image: '/images/cars/vellfire/gen3-2023.webp', models: [{ name: 'トヨタ VELLFIRE 30系', url: '/vellfire-30-vs-40.html#vellfire30' }, { name: 'トヨタ VELLFIRE 40系', url: '/vellfire-30-vs-40.html#vellfire40' }],
  },
  'spacia-mk53s-vs-mk94s.html': {
    name: 'SPACIA MK53S・MK94Sの違い', title: 'スペーシア MK53SとMK94Sの違い・見分け方 | CarVista', description: '標準スペーシアの2代目MK53Sと3代目MK94Sを画像と公式情報で比較。型式、装備、中古車での見分け方を解説します。', image: '/images/cars/spacia/gen3-2023.webp', models: [{ name: 'スズキ SPACIA MK53S', url: '/spacia-mk53s-vs-mk94s.html#mk53s' }, { name: 'スズキ SPACIA MK94S', url: '/spacia-mk53s-vs-mk94s.html#mk94s' }],
  },
  'delica-d5-before-after-2019.html': {
    name: 'DELICA D:5 2007年型・2019年改良型の違い', title: 'デリカD:5 2007年型と2019年大幅改良型の違い | CarVista', description: 'デリカD:5の2007年発売時タイプと2019年大幅改良型を画像で比較。外観、型式、装備と中古車の見分け方を解説します。', image: '/images/cars/delica-d5/gen2-2019.webp', models: [{ name: '三菱 DELICA D:5 2007年型', url: '/delica-d5-before-after-2019.html#d5early' }, { name: '三菱 DELICA D:5 2019年改良型', url: '/delica-d5-before-after-2019.html#d5late' }],
  },
  'tanto-l375s-vs-la600s.html': {
    name: 'TANTO L375S・LA600Sの違い', title: 'タント L375SとLA600Sの違い・見分け方 | CarVista', description: '標準タントの2代目L375Sと3代目LA600Sを画像と公式情報で比較。型式、ドア、装備、中古車での見分け方を解説します。', image: '/images/cars/tanto/gen3-2013-la600s.png', models: [{ name: 'ダイハツ TANTO L375S', url: '/tanto-l375s-vs-la600s.html#l375s' }, { name: 'ダイハツ TANTO LA600S', url: '/tanto-l375s-vs-la600s.html#la600s' }],
  },
  'alphard-20-vs-30.html': {
    name: 'ALPHARD 20系・30系の違い', title: 'アルファード20系と30系の違い・サイズ・見分け方 | CarVista', description: 'アルファード20系と30系を画像と公式情報で比較。外観、サイズ、乗り心地、中古車での見分け方を解説します。', image: '/images/cars/alphard/gen3-2015.webp', models: [{ name: 'トヨタ ALPHARD 20系', url: '/alphard-20-vs-30.html#alphard20' }, { name: 'トヨタ ALPHARD 30系', url: '/alphard-20-vs-30.html#alphard30' }],
  },
  'alphard-30-vs-40.html': {
    name: 'ALPHARD 30系・40系の違い', title: 'アルファード30系と40系の違い・サイズ・見分け方 | CarVista', description: 'トヨタ アルファード30系と40系を画像と公式情報で比較。サイズ、型式、装備、中古車の見分け方と選び方を解説します。', image: '/images/cars/alphard/gen4-2023.webp', models: [{ name: 'トヨタ ALPHARD 30系', url: '/alphard-30-vs-40.html#alphard30' }, { name: 'トヨタ ALPHARD 40系', url: '/alphard-30-vs-40.html#alphard40' }],
  },
  'noah-80-vs-90.html': {
    name: 'NOAH 80系・90系の違い', title: 'ノア80系と90系の違い｜車幅35mm・7人／8人と中古車の確認 | CarVista', description: 'ノア80系と90系の違いを標準ボディで比較。90系は代表全幅が35mm広い。7人キャプテン・8人ベンチ、80系の低床と90系のメーカーオプションのステップを分け、駐車枠の余裕を計算し、装着明細・総額を現車で確認します。', image: '/images/cars/noah/gen4-2022.webp', models: [{ name: 'トヨタ NOAH 80系', url: '/noah-80-vs-90.html#noah80' }, { name: 'トヨタ NOAH 90系', url: '/noah-80-vs-90.html#noah90' }],
  },
  'n-box-jf3-vs-jf5.html': {
    name: 'N-BOX JF3・JF5の違い', title: 'N-BOX JF3とJF5の違い｜見分け方・中古の選び方 | CarVista', description: '標準N-BOXのJF3/JF4とJF5/JF6を画像で比較。代表FFの車幅は同じ1,475mm。安全装備の確認、車庫寸法、3年間の総費用の計算例から中古購入を判断します。', image: '/images/cars/n-box/gen3-2023.webp', models: [{ name: 'ホンダ N-BOX JF3/JF4', url: '/n-box-jf3-vs-jf5.html#jf3' }, { name: 'ホンダ N-BOX JF5/JF6', url: '/n-box-jf3-vs-jf5.html#jf5' }],
  },
  'sienta-gen2-vs-gen3.html': {
    name: 'SIENTA 2代目・3代目の違い', title: 'シエンタ170系と10系の違い｜5人・7人乗りを確認 | CarVista', description: 'シエンタ170系と10系を型式・画像で比較。10系の5人乗りと7人乗り、荷室と後席を購入候補車で確かめる手順へ。', image: '/images/cars/sienta/gen3-2022.webp', models: [{ name: 'トヨタ SIENTA 2代目', url: '/sienta-gen2-vs-gen3.html#sienta2' }, { name: 'トヨタ SIENTA 3代目', url: '/sienta-gen2-vs-gen3.html#sienta3' }],
  },
  'solio-ma36s-vs-ma37s.html': {
    name: 'SOLIO MA36S・MA37Sの違い', title: 'ソリオMA36SとMA37Sの違い｜3代目・4代目の見分け方 | CarVista', description: 'スズキ ソリオMA36SとMA37Sを標準車の画像と公式情報で比較。サイズ、荷室、装備、中古車の見分け方を解説します。', image: '/images/cars/solio/gen4-2020.webp', models: [{ name: 'スズキ SOLIO MA36S', url: '/solio-ma36s-vs-ma37s.html#ma36s' }, { name: 'スズキ SOLIO MA37S', url: '/solio-ma36s-vs-ma37s.html#ma37s' }],
  },
  'serena-c27-vs-c28.html': {
    name: 'SERENA C27・C28の違い', title: 'セレナ C27とC28の違い・サイズ・見分け方 | CarVista',
    description: '日産セレナC27とC28を画像、型式、サイズ、装備で比較。中古車の見分け方と、5代目・6代目のどちらが向くかを解説します。',
    image: '/images/cars/serena/gen6-2022.webp', models: [{ name: '日産 SERENA C27', url: '/serena-c27-vs-c28.html#c27' }, { name: '日産 SERENA C28', url: '/serena-c27-vs-c28.html#c28' }],
  },
  'stepwgn-rp-vs-rp6.html': {
    name: 'STEPWGN 5代目・6代目の違い', title: 'ステップワゴン RP系 5代目と6代目の違い | CarVista',
    description: 'ステップワゴン5代目RP1〜RP5と6代目RP6〜RP8を画像と公式諸元で比較。サイズ、外観、装備と見分け方を解説します。',
    image: '/images/cars/stepwgn/gen6-2022.webp', models: [{ name: 'ホンダ STEPWGN 5代目', url: '/stepwgn-rp-vs-rp6.html#rp5' }, { name: 'ホンダ STEPWGN 6代目', url: '/stepwgn-rp-vs-rp6.html#rp6' }],
  },
  'freed-gen2-vs-gen3.html': {
    name: 'FREED 2代目・3代目の違い', title: 'フリードGB5系とGT系の違い｜座席と型式の確認 | CarVista',
    description: 'フリード2代目GB5〜GB8と3代目GT1〜GT8の外観と型式を比較。2代目FREED+の2列と3列FREEDを分け、座席を現車で確認。',
    image: '/images/cars/freed/gen3-2024.webp', models: [{ name: 'ホンダ FREED 2代目', url: '/freed-gen2-vs-gen3.html#freed2' }, { name: 'ホンダ FREED 3代目', url: '/freed-gen2-vs-gen3.html#freed3' }],
  },
  'harrier-60-vs-80.html': {
    name: 'HARRIER 60系・80系の違い', title: 'ハリアー 60系と80系の違い・サイズ・見分け方 | CarVista',
    description: 'トヨタHARRIER 60系と80系を公式写真と諸元で比較。サイズ、外観、装備、中古車の見分け方を解説します。',
    image: '/favicon.png', models: [{ name: 'トヨタ HARRIER 60系', url: '/harrier-60-vs-80.html#harrier60' }, { name: 'トヨタ HARRIER 80系', url: '/harrier-60-vs-80.html#harrier80' }],
  },
  'prius-50-vs-60.html': {
    name: 'PRIUS 50系・60系の違い', title: 'プリウス 50系と60系の違い・サイズ・見分け方 | CarVista',
    description: 'トヨタPRIUS 50系と60系を同一条件の画像と公式諸元で比較。サイズ、ハイブリッド、外観、中古車の見分け方を解説します。',
    image: '/images/cars/prius/gen5-2023-mxwh60.png', models: [{ name: 'トヨタ PRIUS 50系', url: '/prius-50-vs-60.html#prius50' }, { name: 'トヨタ PRIUS 60系', url: '/prius-50-vs-60.html#prius60' }],
  },
  'compare-noah-serena-stepwgn.html': {
    name: 'NOAH・SERENA・STEP WGNの違い',
    title: 'NOAH・SERENA・STEP WGNの違い｜3台を比較 | CarVista',
    description: 'NOAH、SERENA、STEP WGNを画像、電動化、座席、使い方で比較。家族向けMクラスミニバン3台の違いと選び方が分かります。',
    image: '/images/og/noah-serena-stepwgn.webp',
    models: [
      { name: 'トヨタ NOAH', url: '/cars/noah.html' },
      { name: '日産 SERENA', url: '/cars/serena.html' },
      { name: 'ホンダ STEP WGN', url: '/cars/stepwgn.html' },
    ],
  },
  'compare-voxy-noah.html': {
    name: 'VOXY・NOAHの違い',
    title: 'VOXYとNOAHの違い｜兄弟車の選び方・見分け方 | CarVista',
    description: '現行VOXYとNOAHを同じ視点で比較。共通する基本性能、異なるフロントマスクとグレード構成から選び方を整理します。',
    image: '/images/og/voxy-noah.webp',
    models: [
      { name: 'トヨタ VOXY', url: '/cars/voxy.html' },
      { name: 'トヨタ NOAH', url: '/cars/noah.html' },
    ],
  },
  'compare-voxy-noah-esquire.html': {
    name: 'VOXY・NOAH・ESQUIREを見比べる',
    title: 'VOXY・NOAH・ESQUIREの違い｜世代と選び方 | CarVista',
    description: '現行90系VOXY・NOAHと80系ESQUIREを画像で比較。世代、フロントマスク、新車・中古車としての選び方を整理します。',
    image: '/images/og/voxy-noah.webp',
    models: [
      { name: 'トヨタ VOXY', url: '/cars/voxy.html' },
      { name: 'トヨタ NOAH', url: '/cars/noah.html' },
      { name: 'トヨタ ESQUIRE', url: '/cars/esquire.html' },
    ],
  },
  'alphard-30-zenki-kouki.html': {
    name: 'アルファード30系 前期・後期の違い',
    title: 'アルファード30系 前期・後期の違い | CarVista',
    description: 'アルファード30系の前期・後期を同一画角の画像で比較。年式の目安、フロントマスクの見分け方、型式確認のポイントをまとめました。',
    image: '/images/cars/alphard/30-post-facelift-v1.png',
    models: [{ name: 'トヨタ アルファード 30系', url: '/cars/alphard.html' }],
  },
  'vellfire-30-zenki-kouki.html': {
    name: 'VELLFIRE 30系 前期・後期の違い',
    title: 'ヴェルファイア30系 前期・後期の違い・見分け方 | CarVista',
    description: 'トヨタ ヴェルファイア30系 Z“Aエディション”の前期・後期を同一条件の画像で比較。2018年1月改良前後のランプ、グリル、バンパー、型式と中古車の見分け方を解説します。',
    image: '/images/cars/vellfire/30-z-a-edition-post-facelift-v1.png',
    models: [{ name: 'トヨタ VELLFIRE 30系 Z“Aエディション”', url: '/cars/vellfire.html' }],
  },
  'voxy-80-zenki-kouki.html': {
    name: 'VOXY 80系 ZS 前期・後期の違い',
    title: 'VOXY 80系 ZS 前期・後期の違い・見分け方 | CarVista',
    description: 'トヨタ VOXY 80系 ZSの前期・後期を同一条件の画像で比較。2014年〜2017年7月改良前と2017年7月〜2022年1月のヘッドランプ、グリル、バンパー、フォグ周辺、型式の見分け方を解説します。',
    image: '/images/cars/voxy/80-zs-post-facelift-v1.png',
    models: [{ name: 'トヨタ VOXY 80系 ZS', url: '/cars/voxy.html' }],
  },
  'noah-80-zenki-kouki.html': {
    name: 'NOAH 80系 前期・後期の違い',
    title: 'NOAH 80系 前期・後期の違い・見分け方 | CarVista',
    description: 'トヨタ NOAH 80系の前期・後期を同一条件の画像で比較。2017年7月のマイナーチェンジで変わったLEDヘッドランプ、グリル、バンパーと中古車の見分け方を解説します。',
    image: '/images/cars/noah/gen3-2017-zwr80g-post-facelift.png',
    models: [{ name: 'トヨタ NOAH 80系 HYBRID G', url: '/cars/noah.html' }],
  },
  'serena-c27-zenki-kouki.html': {
    name: 'SERENA C27 Highway STAR 前期・後期の違い',
    title: 'SERENA C27 前期・後期の違い・見分け方 | CarVista',
    description: '日産 SERENA C27 Highway STARの前期・後期を同一条件の画像で比較。2016〜2019年と2019〜2022年のグリル、ヘッドランプ、バンパー、型式と中古車の見分け方を解説します。',
    image: '/images/cars/serena/c27-highwaystar-post-facelift-v1.png',
    models: [{ name: '日産 SERENA C27 Highway STAR', url: '/cars/serena.html' }],
  },
  'n-box-jf3-zenki-kouki.html': {
    name: 'N-BOX 2代目 JF3/JF4 前期・後期の違い',
    title: 'N-BOX 2代目（JF3/JF4）前期・後期の違い・見分け方 | CarVista',
    description: 'ホンダ N-BOX 2代目 JF3/JF4の前期・後期を統一画像で比較。2020年12月のマイナーチェンジで変わったCustomのグリル、ナンバー位置、型式と中古車の見分け方を解説。',
    image: '/images/cars/n-box/jf3-custom-post-facelift-v1.png',
    models: [{ name: 'ホンダ N-BOX 2代目 JF3/JF4', url: '/cars/n-box.html' }],
  },
  'prius-50-zenki-kouki.html': {
    name: 'PRIUS 50系 前期・後期の違い',
    title: 'PRIUS 50系 前期・後期の違い・見分け方 | CarVista',
    description: 'トヨタ PRIUS 50系の前期・後期を同一条件の画像で比較。2018年12月のマイナーチェンジで変わったヘッドランプ、グリル、バンパーと中古車の見分け方を解説します。',
    image: '/images/cars/prius/gen4-2015-zvw51-pre-facelift.png',
    models: [{ name: 'トヨタ PRIUS 50系', url: '/cars/prius.html' }],
  },
  'stepwgn-rp-zenki-kouki.html': {
    name: 'STEPWGN RP系 SPADA 前期・後期の違い',
    title: 'STEPWGN RP系 前期・後期の違い・見分け方 | CarVista',
    description: 'ホンダ STEPWGN RP系 SPADAの前期・後期を統一画像で比較。2017年9月のマイナーチェンジで変わったヘッドライト、グリル、バンパーと中古車の見分け方を解説します。',
    image: '/images/cars/stepwgn/rp3-spada-post-facelift-v1.png',
    models: [{ name: 'ホンダ STEPWGN RP系 SPADA', url: '/cars/stepwgn.html' }],
  },
  'harrier-60-zenki-kouki.html': {
    name: 'HARRIER 60系 前期・後期の違い',
    title: 'HARRIER 60系 前期・後期の違い・見分け方 | CarVista',
    description: 'トヨタ HARRIER 60系の前期・後期を同一条件の画像で比較。2017年6月のマイナーチェンジで変わったヘッドランプ、バンパー、フォグ周辺と中古車の見分け方を解説します。',
    image: '/images/cars/harrier/gen3-2017-zsu60w-post-facelift.png',
    models: [{ name: 'トヨタ HARRIER 60系', url: '/cars/harrier.html' }],
  },
  'freed-gb5-zenki-kouki.html': {
    name: 'FREED 2代目 GB5/GB6 前期・後期の違い',
    title: 'FREED 2代目 前期・後期の違い・見分け方 | CarVista',
    description: 'ホンダ FREED 2代目GB5/GB6の前期・後期を同一条件の画像で比較。2019年10月のマイナーチェンジで変わったフード、グリル、バンパーと中古車の見分け方を解説します。',
    image: '/images/cars/freed/gen2-gb5-post-facelift-v1.png',
    models: [{ name: 'ホンダ FREED 2代目 GB5/GB6', url: '/cars/freed.html' }],
  },
  'land-cruiser-300-vs-250.html': {
    name: 'LAND CRUISER 300・250の違い',
    title: 'ランドクルーザー300と250の違い・サイズ・エンジン比較 | CarVista',
    description: 'ランドクルーザー300と250をToyota公式情報で比較。サイズ、エンジン、価格、位置づけ、外観の見分け方と、どちらが向くかを解説します。',
    image: '/images/cars/land-cruiser/300-2021-vja300w-vx.png',
    models: [
      { name: 'トヨタ LAND CRUISER 300 VX', url: '/land-cruiser-300-vs-250.html#lc300' },
      { name: 'トヨタ LAND CRUISER 250 VX', url: '/land-cruiser-300-vs-250.html#lc250' },
    ],
  },
  'tanto-la600s-vs-la650s.html': {
    name: 'タント LA600S・LA650Sの違い',
    title: 'タント LA600SとLA650Sの違い｜3代目・4代目の見分け方 | CarVista',
    description: 'タント LA600SとLA650Sを画像で比較。3代目・4代目の外観、型式、サイズ、2019年フルモデルチェンジの違いと中古車の見分け方を解説します。',
    image: '/images/cars/tanto/gen4-2019-la650s.png',
    models: [
      { name: 'ダイハツ タント LA600S', url: '/tanto-la600s-vs-la650s.html#la600s' },
      { name: 'ダイハツ タント LA650S', url: '/tanto-la600s-vs-la650s.html#la650s' },
    ],
  },
  'compare-alphard-vellfire.html': {
    name: 'Alphard・Vellfireの違い',
    title: 'アルファードとヴェルファイアの違い｜40系比較 | CarVista',
    description: '40系アルファードとヴェルファイアを画像、エンジン、キャラクターで比較。共通点と違い、どちらが向くかを整理します。',
    image: '/images/og/alphard-vellfire.png',
    models: [
      { name: 'トヨタ Alphard', url: '/cars/alphard.html' },
      { name: 'トヨタ Vellfire', url: '/cars/vellfire.html' },
    ],
  },
  'compare-freed-sienta.html': {
    name: 'FREED・SIENTAの違い',
    title: 'フリードとシエンタの違い｜サイズ・座席・選び方 | CarVista',
    description: '現行FREEDとSIENTAを画像、シート構成、パワートレイン、日常の扱いやすさで比較。家族に合う選び方を整理します。',
    image: '/images/og/freed-sienta.webp',
    models: [
      { name: 'ホンダ FREED', url: '/cars/freed.html' },
      { name: 'トヨタ SIENTA', url: '/cars/sienta.html' },
    ],
  },
  'compare-n-box-spacia.html': {
    name: 'N-BOX・SPACIAの違い',
    title: 'N-BOXとスペーシアの違い｜後席・装備・選び方 | CarVista',
    description: '現行N-BOXとSPACIAを画像、後席、パワートレイン、使い勝手で比較。軽スーパーハイトワゴン2台の選び方を整理します。',
    image: '/images/cars/n-box/gen3-2023.webp',
    models: [
      { name: 'ホンダ N-BOX', url: '/cars/n-box.html' },
      { name: 'スズキ SPACIA', url: '/cars/spacia.html' },
    ],
  },
  'voxy-70-80-90.html': {
    name: 'VOXY 70・80・90系の見分け方',
    title: 'VOXY 70・80・90系の見分け方 | CarVista',
    description: 'VOXYの70系・80系・90系を統一画像で比較。フロントマスク、年式の目安、型式から世代を見分けるポイントを解説します。',
    image: '/images/cars/voxy/top-90-standard-v3.jpg',
    models: [{ name: 'トヨタ VOXY', url: '/cars/voxy.html' }],
  },
  'n-box-generations.html': {
    name: 'N-BOX 初代・2代目・3代目の違い',
    title: 'N-BOX 初代・2代目・3代目の違い・見分け方 | CarVista',
    description: 'N-BOXの初代・2代目・3代目を統一画像、型式、販売年で比較。JF1/JF2、JF3/JF4、JF5/JF6の見分け方を解説します。',
    image: '/images/cars/n-box/gen3-2023.webp',
    models: [{ name: 'ホンダ N-BOX', url: '/cars/n-box.html' }],
  },
  'alphard-history-identification.html': {
    name: 'アルファード歴代の見分け方',
    title: 'アルファード歴代の見分け方｜10系・20系・30系・40系 | CarVista',
    description: 'アルファード10系・20系・30系・40系を統一画像と型式で比較。歴代モデルの外観と販売年の見分け方を解説します。',
    image: '/images/cars/alphard/40-2023-agh40w.png',
    models: [{ name: 'トヨタ アルファード', url: '/cars/alphard.html' }],
  },
}

function escapeHtml(value) {
  return String(value).replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[character])
}

// The visual catalogue remains client-rendered, but its meaningful starting
// content must not be absent from the source response. This concise fallback
// is generated from the same car data and comparison definitions as the live
// UI. The app removes it immediately after JavaScript begins, so readers see
// one interface while non-JS crawlers still receive the page topic, key facts,
// and a natural internal link.
function buildStaticVehicleFallback(car, slug, cars) {
  const isSingleGeneration = car.generations.length === 1
  const yearLabel = value => /\d$/.test(String(value)) ? `${escapeHtml(value)}年` : escapeHtml(value)
  const generations = chronologicalGenerationEntries(car.generations).map(({ generation }, index) => {
    const clues = (generation.annotations || []).map(note => escapeHtml(note.label.replace(/<[^>]*>/g,''))).join(' ／ ')
    const changePeriod = generation.facelift?.fromYear && generation.facelift?.toYear
      ? `${yearLabel(generation.facelift.fromYear)}から${yearLabel(generation.facelift.toYear)}までの主な変化`
      : '主な変化'
    const changes = generation.facelift?.points?.length
      ? `<h4>${changePeriod}</h4><ul>${generation.facelift.points.map(point => `<li>${escapeHtml(point)}</li>`).join('')}</ul>`
      : ''
    const visual = generation.image
      ? `<img src="${escapeHtml(generation.image)}" alt="${escapeHtml(`${car.vehicleName} ${generation.title}の代表画像`)}" ${index ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async" />`
      : '<div class="static-generation-image-hold"><strong>公式画像未掲載</strong><span>型式・販売期間・見分け方を掲載しています</span></div>'
    return `<article class="static-generation-card">${visual}<h3>${escapeHtml(generation.era)}・${escapeHtml(generation.title)}</h3><p>${escapeHtml(generation.period)}｜主な型式：${escapeHtml(generation.code)}</p>${clues ? `<p><strong>画像で見る手がかり：</strong>${clues}</p>` : ''}${changes}</article>`
  }).join('')
  const guide = car.generationGuide?.items?.length
    ? `<h2>${escapeHtml(car.generationGuide.title)}</h2><p>${escapeHtml(car.generationGuide.intro)}</p><div>${car.generationGuide.items.map(item => `<article><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.description)}</p><p>${escapeHtml(item.meta)}</p></article>`).join('')}</div>`
    : ''
  const evolution = car.evolutionNotes?.length
    ? `<h2>世代ごとに変わったこと</h2><div>${car.evolutionNotes.map(item => `<article><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.text)}</p><p>${escapeHtml(item.meta)}</p></article>`).join('')}</div>`
    : ''
  const linkedGuides = [...(car.guides || []), ...relatedEditorialGuides(car, slug)]
  const guides = linkedGuides.length
    ? `<h2>関連ガイド</h2><ul>${linkedGuides.map(item => `<li><a href="${escapeHtml(item.href)}">${escapeHtml(item.label || item.title)}</a> — ${escapeHtml(item.description || '')}</li>`).join('')}</ul>`
    : ''
  const sources = (resolveReferences(car)?.items || []).map(source => `<li><a href="${escapeHtml(source.url)}">${escapeHtml(source.label)}</a></li>`).join('')
  const fallbackClass = `static-crawl-fallback${isSingleGeneration ? ' static-crawl-fallback--single-generation' : ''}`
  const answer = isSingleGeneration
    ? `${escapeHtml(car.vehicleName)}の掲載モデルを、型式・販売時期・外観の手がかりで確認できます。`
    : `${escapeHtml(car.vehicleName)}は${car.generations.length}つの掲載区分を、型式・販売時期・外観の手がかりで確認できます。`
  const listHeading = isSingleGeneration ? '掲載モデル・外観の手がかり' : '世代一覧・外観の手がかり'
  const relatedLinks = (relatedCars[slug] ?? []).map(relatedSlug => {
    const related = cars.find(candidate => candidate.slug === relatedSlug)
    return related ? `<li><a href="/cars/${escapeHtml(related.slug)}.html">${escapeHtml(related.vehicleName)}</a></li>` : ''
  }).join('')
  return `<section class="${fallbackClass}" aria-label="${escapeHtml(car.vehicleName)}の車種概要"><div class="static-fast-answer"><p>FAST ANSWER</p><strong>${answer}</strong><span>${escapeHtml(car.seo.description)}</span></div><p class="static-image-policy">掲載画像は公開資料をもとにした制作ビジュアルです。<a href="/editorial-policy.html">画像の制作方針</a></p>${staticQuickGuide(car)}<h2>${listHeading}</h2><div class="static-generation-grid">${generations}</div>${guide}${evolution}${guides}${relatedLinks ? `<h2>あわせて比較する車種</h2><ul>${relatedLinks}</ul>` : ''}<h2>公式資料・参考資料</h2><ul>${sources}</ul><p>画像だけで年式やグレードを断定せず、型式・車台番号・装備情報を販売店の車両情報と照合してください。</p><p><a href="/">CarVistaの掲載車種一覧</a>｜<a href="/editorial-policy.html">制作方針・画像利用・訂正方針</a></p></section>`
}

function standaloneEntryHtml(filename, cars) {
  const htmlPath = resolve(root, filename)
  const html = readFileSync(htmlPath, 'utf8')
  const sourcePath = html.match(/<script type="module" src="\/([^\"]+)"/)?.[1]
  if (!sourcePath || sourcePath === 'src/comparison-page.js') return null
  const source = readFileSync(resolve(root, sourcePath), 'utf8')
  const assignment = source.match(/document\.querySelector\([^\n]+?\)\.innerHTML\s*=\s*`/)
  if (!assignment) return null
  const start = source.indexOf(assignment[0])
  const interactive = source.indexOf('\nasync function copyUrl', start)
  if (interactive < 0) return null
  const bindings = 'const voxy=globalThis.voxy,alphard=globalThis.alphard,faceliftChangeMatrixHtml=globalThis.faceliftChangeMatrixHtml,faceliftDetailCompareHtml=globalThis.faceliftDetailCompareHtml,voxy80Enhancement=globalThis.voxy80Enhancement;'
  const executable = `${bindings}\n${source.slice(0, interactive)
    .replace(/^import .*$/gm, '')}`
  const context = {
    __staticHtml: null,
    voxy: cars.find(car => car.slug === 'voxy'),
    alphard: cars.find(car => car.slug === 'alphard'),
    faceliftChangeMatrixHtml,
    faceliftDetailCompareHtml,
    voxy80Enhancement,
  }
  const target = {
    dataset: {},
    set innerHTML(value) { context.__staticHtml = value },
    get innerHTML() { return context.__staticHtml },
    insertAdjacentHTML(position, value) {
      if (position !== 'beforebegin') throw new Error(`Unsupported prerender insertion: ${position}`)
      context.__staticHtml = context.__staticHtml.replace('<a class="comparison-more"', `${value}<a class="comparison-more"`)
    },
  }
  context.document = { querySelector: () => target }
  try { runInNewContext(executable, context, { filename: sourcePath, timeout: 1000 }) }
  catch (error) { throw new Error(`Unable to prerender ${filename} from ${sourcePath}: ${error.message}`) }
  return context.__staticHtml
}

function genericComparisonData(filename, cars) {
  const slug = filename.replace(/^compare-|\.html$/g, '')
  const source = readFileSync(resolve(root, 'src/comparison-page.js'), 'utf8')
  const renderStart = source.indexOf("document.querySelector('#comparison-page').innerHTML")
  if (renderStart < 0) return null
  const context = {
    document: { documentElement: { dataset: { comparison: slug } } },
    affiliateDestinations: {},
    voxy: cars.find(car => car.slug === 'voxy'),
    noah: cars.find(car => car.slug === 'noah'),
    serena: cars.find(car => car.slug === 'serena'),
    stepwgn: cars.find(car => car.slug === 'stepwgn'),
    esquire: cars.find(car => car.slug === 'esquire'),
    alphard: cars.find(car => car.slug === 'alphard'),
    vellfire: cars.find(car => car.slug === 'vellfire'),
    freed: cars.find(car => car.slug === 'freed'),
    sienta: cars.find(car => car.slug === 'sienta'),
    nBox: cars.find(car => car.slug === 'n-box'),
    spacia: cars.find(car => car.slug === 'spacia'),
  }
  const bindings = 'const voxy=globalThis.voxy,noah=globalThis.noah,serena=globalThis.serena,stepwgn=globalThis.stepwgn,esquire=globalThis.esquire,alphard=globalThis.alphard,vellfire=globalThis.vellfire,freed=globalThis.freed,sienta=globalThis.sienta,nBox=globalThis.nBox,spacia=globalThis.spacia,affiliateDestinations=globalThis.affiliateDestinations;'
  const executable = `${bindings}\n${source.slice(0, renderStart).replace("if (!document.querySelector('#comparison-page').hasAttribute('data-ninja-prerendered')) {", '').replace(/^import .*$/gm, '')}\nglobalThis.__page = page; globalThis.__cards = cards;`
  try { runInNewContext(executable, context, { filename: 'src/comparison-page.js', timeout: 1000 }) }
  catch (error) { throw new Error(`Unable to prerender ${filename} from comparison-page.js: ${error.message}`) }
  return { page: context.__page, cards: context.__cards }
}

function genericComparisonHtml(data) {
  if (!data) return null
  const { page, cards } = data
  const articles = (items) => items?.map(([title, text]) => `<article><h3>${title}</h3><p>${text}</p></article>`).join('') || ''
  return `<header class="comparison-hero comparison-hero-compact"><a class="comparison-home" href="/">CarVista</a><p class="comparison-eyebrow">${page.eyebrow}</p><h1>${page.title}</h1></header>
  ${page.answer ? `<section class="comparison-answer" aria-label="3秒で分かる結論"><p class="comparison-eyebrow">3-SECOND ANSWER</p><h2>先に結論</h2><p>${page.answer}</p></section>` : ''}
  <section class="comparison-grid" aria-label="比較一覧">${cards}</section>
  <details class="comparison-image-context"><summary>比較条件と画像について</summary><p>${page.intro}</p><p>掲載画像は公開資料をもとにした制作ビジュアルです。グレードや用品による外観差は、公式資料と現車で確認してください。<a href="/editorial-policy.html">画像の制作方針</a></p></details>
  <div class="comparison-actions comparison-actions-secondary"><button class="share-button" type="button">共有する</button><button class="copy-button" type="button">URLをコピー</button></div>
  ${page.guideNote ? `<section class="comparison-guide-note" aria-label="比較の基準"><p>${page.guideNote}</p></section>` : ''}
  ${page.timeline ? `<section class="comparison-focus" aria-label="比較する年式の整理"><h2>比較する世代を先に整理する</h2><div class="comparison-next-grid">${page.timeline.map(item => `<div><strong>${item.title}</strong><span>${item.text}</span></div>`).join('')}</div></section>` : ''}
  ${page.reading ? `<section class="comparison-reading" aria-label="デザインの読み解き"><h2>見比べるポイント</h2>${page.reading.map(item => `<article><h3>${item.heading}</h3><p>${item.text}</p></article>`).join('')}</section>` : ''}
  ${page.points ? `<section class="comparison-decision"><h2>買う前に比べたいポイント</h2><div class="comparison-decision-grid">${articles(page.points)}</div></section>` : ''}
  ${page.representativeSpecs ? `<section class="comparison-specs"><h2>比較条件と代表仕様</h2><p class="comparison-basis">${page.comparisonBasis}</p><div class="comparison-spec-list">${page.representativeSpecs.map(([name, condition, size, seats, powertrain]) => `<article><h3>${name}</h3><p>${condition}</p><dl><div><dt>全長×全幅×全高</dt><dd>${size}</dd></div><div><dt>乗車・シート</dt><dd>${seats}</dd></div><div><dt>パワートレイン</dt><dd>${powertrain}</dd></div></dl></article>`).join('')}</div></section>` : ''}
  ${page.usedChecks ? `<section class="comparison-decision"><h2>中古車で確認すること</h2><div class="comparison-decision-grid">${articles(page.usedChecks)}</div></section>` : ''}
  ${page.choices ? `<section class="comparison-decision"><h2>どれが向く？</h2><div class="comparison-decision-grid">${articles(page.choices)}</div></section>` : ''}
  ${page.focus ? `<section class="comparison-focus"><h2>顔つきを、同じ角度で読む</h2><div class="comparison-focus-grid">${page.focus.map(item => `<figure><img src="${item.image}" alt="${item.name}のフロントマスク" loading="lazy" decoding="async" /><figcaption><strong>${item.name}</strong><span>${item.label}</span></figcaption></figure>`).join('')}</div></section>` : ''}
  ${page.sources ? `<section class="comparison-sources"><h2>公式資料で確認したこと</h2><p>${page.sources.map(([label, href]) => `<a href="${href}" target="_blank" rel="noopener noreferrer">${label}</a>`).join('、')}を優先して、車種の位置づけ・装備・仕様を確認しています。</p></section>` : ''}
  ${page.related ? `<section class="comparison-next"><h2>次に見比べる</h2><div class="comparison-next-grid">${page.related.map(item => `<a href="${item.href}"><strong>${item.label}</strong><span>${item.description}</span></a>`).join('')}</div></section>` : ''}
  <a class="comparison-more" href="/#all-cars">ほかの車種の進化を見る</a><footer class="comparison-trust"><nav><a href="/about.html">運営情報</a><a href="/editorial-policy.html">制作方針</a><a href="/contact.html">お問い合わせ</a></nav></footer>`
}

// Disclose commercial content at the beginning of the page, independently
// of the contextual disclosure immediately beside the affiliate creative.
function affiliatePageNotice(html) {
  const body = /<body\b[^>]*>/i
  if (!body.test(html) || html.includes('data-affiliate-page-disclosure')) throw new Error('Unexpected affiliate disclosure insertion')
  return html.replace(body, match => match + '<p data-affiliate-page-disclosure="true" class="affiliate-page-disclosure" style="margin:0;padding:0.4rem 1rem;font-size:0.875rem;line-height:1.5">PR・広告を含みます</p>')
}

function injectStaticFallback(html, fallback) {
  return html.replace(/(<main id="[^"]+">)/, `$1${fallback}`)
}

function condenseVehiclePolicy(html) {
  const policy = `<footer class="policy" aria-label="CarVistaについて"><p class="policy-text">掲載画像は比較条件をそろえた制作ビジュアルです。実車の年式・グレード・装備は、各ページの公式資料と販売店の車両情報で確認してください。</p><p class="policy-text policy-text--invite"><a class="policy-link" href="/editorial-policy.html">制作・画像利用・訂正方針</a>｜<a class="policy-link" href="/about.html">運営情報</a>｜<a class="policy-link" href="/contact.html">お問い合わせ</a></p></footer>`
  return html.replace(/<footer class="policy" aria-label="CarVistaについて">[\s\S]*?<\/footer>/, policy)
}

// Every file in cars/*.html, plus every other *.html at the project
// Root pages are published only after registration in the SEO/page catalog.
// Unregistered local drafts remain available in dev, but cannot leak into dist.
// Vehicle pages retain directory discovery. index.html keeps its entry key.
function discoverEntries() {
  const entries = { main: resolve(root, 'index.html') }
  for (const file of readdirSync(root)) {
    if (file.endsWith('.html') && (COMPARISON_PAGES[file] || EDITORIAL_GUIDES[file] || TRUST_PAGES[file])) {
      entries[file.replace(/\.html$/, '')] = resolve(root, file)
    }
  }
  const carsDir = resolve(root, 'cars')
  if (existsSync(carsDir)) {
    for (const file of readdirSync(carsDir)) {
      if (file.endsWith('.html')) {
        entries[file.replace(/\.html$/, '')] = resolve(carsDir, file)
      }
    }
  }
  return entries
}

// title/vehicleModelDate/productionDate for the JSON-LD ItemList are
// derived entirely from `generations` -- there is no separate list to
// keep in sync. yearRange is "2001–2007" style; a generation whose
// yearRange ends in "現在" is ongoing and gets no productionDate,
// matching how an in-production vehicle's schema.org listing should
// read. Checked against the generation's own yearRange text, not its
// array position -- ESQUIRE (see src/cars/esquire.js) is a single
// generation that's also discontinued (yearRange "2014–2021", not
// "現在"), which an earlier "last generation = ongoing" version of
// this check got wrong for exactly that reason.
function buildJsonLd(brand, vehicleName, generations) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `${brand} ${vehicleName} 歴代モデル`,
    itemListElement: chronologicalGenerationEntries(generations).map(({ generation: gen }) => {
      const [start, end] = gen.yearRange.split('–') // en dash
      const item = { '@type': 'Car', name: `${brand} ${vehicleName} ${gen.title}`, vehicleModelDate: start }
      if (end !== '現在') item.productionDate = `${start}/${end}`
      return item
    }),
  }
}

// BreadcrumbList JSON-LD (2026-07-31 on) -- Home > vehicle, matching the
// site's actual navigable structure (there's no separate maker-listing
// page). Generic and data-driven like buildJsonLd above, so it applies to
// every vehicle page uniformly, including the 8 that predate it -- purely
// additive structured data, no visible/behavioral change, so there's no
// per-vehicle rollout risk the way a new UI section would have.
function buildBreadcrumbJsonLd(car, slug) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: SITE_NAME, item: `${SITE_ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: car.vehicleName, item: `${SITE_ORIGIN}/cars/${slug}.html` },
    ],
  }
}

// Loads every src/cars/*.js file (same discovery mechanism as
// discoverCarEntries above) and returns them sorted by their `order`
// field -- used for the Home page's JSON-LD list of published vehicles.
// Cache-busted per call so `vite` (dev) picks up edits on reload.
async function loadAllCars() {
  const carsDir = resolve(root, 'src/cars')
  if (!existsSync(carsDir)) return []
  const files = readdirSync(carsDir).filter((f) => f.endsWith('.js'))
  const cars = await Promise.all(
    files.map(async (file) => {
      const dataPath = resolve(carsDir, file)
      const mod = await import(`${pathToFileURL(dataPath).href}?t=${Date.now()}`)
      return { ...mod.default, slug: file.replace(/\.js$/, '') }
    })
  )
  return cars.sort((a, b) => (a.order ?? 99) - (b.order ?? 99))
}

// The Home page's JSON-LD isn't about one vehicle's generations (see
// buildJsonLd above) -- it's the catalog itself: every published
// vehicle page, so search engines can discover /cars/* straight from
// the site root.
function buildHomeJsonLd(cars) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `${SITE_NAME} 掲載車種一覧`,
    itemListElement: cars.map((car) => ({
      '@type': 'Car',
      name: `${car.brand} ${car.vehicleName}`,
      url: `${SITE_ORIGIN}/cars/${car.slug}.html`,
    })),
  }
}

// Home's SEO copy is fixed (not derived from any single vehicle) --
// only the JSON-LD list of vehicles is data-driven. og:image borrows
// the first published car's hero shot as a placeholder share image
// until a dedicated brand asset exists.
function buildHomeTags(cars) {
  const url = `${SITE_ORIGIN}/`
  const title = `${SITE_NAME} — クルマの進化が、見てわかる。`
  const description = '同じ視点・同じ条件で、歴代モデルの進化を比較できるビジュアル図鑑。VOXY・アルファードなど、デザインの変遷を独自制作のビジュアルで辿る。'
  const image = cars[0] ? `${SITE_ORIGIN}${cars[0].heroImage}` : ''
  const jsonLd = buildHomeJsonLd(cars)

  const meta = (attrs) => ({ tag: 'meta', attrs, injectTo: 'head' })
  return [
    { tag: 'title', children: title, injectTo: 'head' },
    meta({ name: 'description', content: description }),
    { tag: 'link', attrs: { rel: 'canonical', href: url }, injectTo: 'head' },
    meta({ property: 'og:type', content: 'website' }),
    meta({ property: 'og:site_name', content: SITE_NAME }),
    meta({ property: 'og:title', content: title }),
    meta({ property: 'og:description', content: description }),
    meta({ property: 'og:url', content: url }),
    meta({ property: 'og:image', content: image }),
    meta({ name: 'twitter:card', content: 'summary_large_image' }),
    meta({ name: 'twitter:title', content: title }),
    meta({ name: 'twitter:description', content: description }),
    meta({ name: 'twitter:image', content: image }),
    { tag: 'script', attrs: { type: 'application/ld+json' }, children: JSON.stringify(jsonLd), injectTo: 'head' },
  ]
}

// Fixed SEO tags for editorial-policy.html -- a static, site-wide page
// with no per-vehicle data behind it, so unlike buildHomeTags there's
// no JSON-LD list to generate; just title/description/canonical/OGP
// like any other static page.
const EDITORIAL_GUIDES = {
  'rex-raize-2026-hybrid-grade-price.html': { name: 'レックスとライズのハイブリッド比較｜2026年G・Z価格と装備', title: 'レックスとライズのハイブリッド比較｜2026年G・Z価格差・装備 | CarVista', description: '2026年11月のレックスとライズのG・Zハイブリッドを同じ2WDで比較。公式価格、燃費、寸法、装備差、見積もり条件を確認。', image: '/favicon.ico', models: [{ name: 'SUBARU REX', url: '/rex-2026-g-z-hybrid-4wd-choice.html' },{ name: 'Toyota RAIZE', url: '/cars/raize.html' }] },
  'rex-2026-g-z-hybrid-4wd-choice.html': { name: 'スバル REX 2026年改良｜G・Zの2WD・4WD・ハイブリッドを比較', title: 'スバル REX 2026年改良｜G・Zの2WD・4WD・ハイブリッドを比較 | CarVista', description: '2026年11月改良のREXを6仕様の公式価格・駆動・装備で比較。Gの4WDとハイブリッドの同額、Z系ACCと黒いパックの違いを確認。', image: '/favicon.ico', models: [{ name: 'SUBARU REX', url: '/rex-2026-g-z-hybrid-4wd-choice.html' }] },
  'ascent-2026-japan-touring-parking.html': { name: 'スバル アセント日本限定Touring｜左ハンドル7人乗りと車庫の確認', title: 'スバル アセント日本限定Touring｜左ハンドル7人乗りと車庫の確認 | CarVista', description: '国内導入150台のアセントTouringについて、7人・左ハンドル・全幅1930mm・重量2060kg・抽選期間・価格を確認。', image: '/favicon.ico', models: [{ name: 'SUBARU ASCENT Touring', url: '/ascent-2026-japan-touring-parking.html' }] },
  ...Object.fromEntries(phase134SubaruLegacy2006Guides.map(guide => [`${guide.slug}.html`, {
    name: guide.title,
    title: `${guide.title} | CarVista`,
    description: guide.intro,
    image: '/favicon.ico',
    models: [{ name: 'SUBARU LEGACY 4代目', url: '/cars/legacy.html' }],
  }])),
  ...Object.fromEntries(phase135SubaruLegacy2005Guides.map(guide => [`${guide.slug}.html`, {
    name: guide.title,
    title: `${guide.title} | CarVista`,
    description: guide.intro,
    image: '/favicon.ico',
    models: [{ name: 'SUBARU LEGACY 4代目', url: '/cars/legacy.html' }],
  }])),
  ...Object.fromEntries(phase140SubaruLegacy2005SpecialGuides.map(guide => [`${guide.slug}.html`, {
    name: guide.title,
    title: `${guide.title} | CarVista`,
    description: guide.intro,
    image: '/favicon.ico',
    models: [{ name: 'SUBARU LEGACY 4代目', url: '/cars/legacy.html' }],
  }])),
  ...Object.fromEntries(phaseGUsedGradeGuides.map(guide => [`${guide.slug}.html`, {
    name: guide.title,
    title: `${guide.title} | CarVista`,
    description: guide.description,
    image: '/favicon.ico',
    models: [...new Set([guide.left[0], guide.right[0]])].map(model => ({ name: model, url: `/cars/${model}.html` })),
  }])),
  'noah-90-sg-gas-4wd-eight-vs-hybrid-efour-seven.html': { name: 'ノア90系S-G｜ガソリン4WD・8人とハイブリッドE-Four・7人の選び方', title: 'ノア90系S-G｜ガソリン4WD・8人とハイブリッドE-Four・7人の選び方 | CarVista', description: '2022年ノアS-Gの4WD系2台を、定員、型式、車高、WLTC燃費と現車で試す使い方で比較。', image: '/favicon.ico', models: [{ name: 'ノア90系', url: '/cars/noah.html' }] },
  'noah90-sienta10-efour-seven-garage-family.html': { name: 'ノア90系とシエンタ10系｜7人E-Fourの車庫・家族の荷物を比較', title: 'ノア90系とシエンタ10系｜7人E-Fourの車庫・家族の荷物を比較 | CarVista', description: '2022年型ノアS-GとシエンタGの7人ハイブリッドE-Fourを、車幅、高さ、旋回と荷室の使い方で比較。', image: '/favicon.ico', models: [{ name: 'ノア90系', url: '/cars/noah.html' }, { name: 'シエンタ10系', url: '/cars/sienta.html' }] },
  'e-sky-super-one-2026-ev-parking-charge-choice.html': { name: '2026年e SKYとSuper-ONEの車庫・充電', title: 'e SKYとSuper-ONE｜軽EV・小型EVの車庫幅と充電 | CarVista', description: '軽EV e SKYと小型EV Super-ONEの全幅100mm差、G/X別価格と充電環境を公式諸元で確認。', image: '/favicon.ico', models: [{ name: 'e SKY', url: '/cars/e-sky.html' }, { name: 'Super-ONE', url: '/cars/super-one.html' }] },
  'e-sky-2026-g-vs-x-acc-power-outlet.html': { name: '2026年e SKY GとXのACC・給電', title: 'e SKY GとX｜ACC・1500Wコンセントと40万円差 | CarVista', description: '同じ26kWh・2WDのG/X。急速充電は共通、XのACCと車内1500Wコンセント、画面用品を別条件で見積もる。', image: '/favicon.ico', models: [{ name: 'e SKY G', url: '/cars/e-sky.html' }, { name: 'e SKY X', url: '/cars/e-sky.html' }] },
  'super-one-2026-vs-n-one-original-2025-ev-gas-garage.html': { name: 'Super-ONEとN-ONE Originalの車庫・費用', title: 'Super-ONEとN-ONE Original｜EVか軽ガソリンか | CarVista', description: '小型EVと軽ガソリンを全幅100mm・全高70mm差、購入本体、充電設置と給油から比較する。', image: '/favicon.ico', models: [{ name: 'Super-ONE', url: '/cars/super-one.html' }, { name: 'N-ONE Original', url: '/cars/n-one.html' }] },
  'crv-rs-2026-ff-vs-4wd-winter-fuel.html': { name: '2026年CR-V RSのFFと4WD', title: '2026年CR-V RSのFFと4WD｜冬の装備と燃料費 | CarVista', description: '同じRSのFF/4WDで本体269,500円差、WLTC21.8/19.6km/L。前後席ヒーターと仮定燃料費を分けて判断。', image: '/favicon.ico', models: [{ name: 'CR-V 6代目', url: '/cars/cr-v.html' }] },
  ...Object.fromEntries(phase30Pages.map((page) => [`${page.slug}.html`, {
    name: page.title,
    title: `${page.title} | CarVista`,
    description: page.description,
    image: '/favicon.ico',
    models: [{ name: page.model, url: `/cars/${page.model}.html` }],
  }])),
  ...Object.fromEntries(phase29Pages.map((page) => [`${page.slug}.html`, {
    name: page.title,
    title: `${page.title} | CarVista`,
    description: page.description,
    image: '/favicon.ico',
    models: [{ name: page.model, url: `/cars/${page.model}.html` }],
  }])),
  'crosstrek-gu-2026-premium-shev-ex-navigation-audio.html': { name: '2026年クロストレックS:HEVのナビ・音響', title: '2026年クロストレックS:HEVとEX｜ナビ・音響の条件 | CarVista', description: '同じストロングハイブリッドAWDで本体22万円差。非EXのナビ追加、EX標準ナビとEXの音響オプションを分けて見積もる。', image: '/favicon.ico', models: [{ name: 'クロストレック GU系', url: '/cars/crosstrek.html' }] },
  'move-la850-2025-x-vs-g-parking-hold.html': { name: '2025年ムーヴXとGの停止保持', title: '2025年ムーヴXとG｜電動パーキングと価格 | CarVista', description: '同じ自然吸気2WDのX/Gで本体225,500円差。G標準の電動パーキング・ホールドと右側電動ドアの別条件を確認。', image: '/favicon.ico', models: [{ name: 'ムーヴ LA850系', url: '/cars/move.html' }] },
  'spacia-mk94-2026-hybrid-x-safety-plus-66k.html': { name: '現行スペーシアXの安全パック', title: 'スペーシアXセーフティプラス｜6.6万円の判断 | CarVista', description: '同じHYBRID X 2WDの通常車と安全パック装着車。ACC・電動パーキングをグレード標準と混ぜず注文書で照合。', image: '/favicon.ico', models: [{ name: 'スペーシア MK94S', url: '/cars/spacia.html' }] },
  'tanto-la650-2025-x-limited-dual-power-door.html': { name: '2025年タントX Limitedの両側電動', title: 'タントX Limited｜右側電動ドアと別売用品 | CarVista', description: '2025年7月の標準系X Limitedは右側電動ドア追加。車両価格と42,130円の別売用品を分けて見積もる。', image: '/favicon.ico', models: [{ name: 'タント LA650系', url: '/cars/tanto.html' }] },
  'nbox-jf5-2026-joy-black-style-equipment.html': { name: '2026年N-BOX JOY BLACK STYLE', title: 'N-BOX JOY BLACK STYLE｜黒内装とナビの確認 | CarVista', description: '2026年JOY自然吸気BLACK STYLEのモノトーンと2トーンを駆動別に比較。黒内装・ナビ・ターボ固有装備を区別。', image: '/favicon.ico', models: [{ name: 'N-BOX JF5系', url: '/cars/n-box.html' }] },
  'hustler-mr92-2026-x-na-vs-turbo-ff-cost.html': { name: '2026年ハスラーX自然吸気とターボ', title: 'ハスラーX自然吸気・ターボ｜2WD購入費と燃料 | CarVista', description: '2026年改良、Xの2WD同士で78,100円の車両差と公表燃費を固定。坂道試乗と仮定した年間燃料費を別に判断。', image: '/favicon.ico', models: [{ name: 'ハスラー MR92S', url: '/cars/hustler.html' }] },
  'roox-bb-2026-s-vs-x-comfort-pack-family.html': { name: '2026年ルークスSとXの送迎装備', title: '2026年ルークスSとX｜快適パックと送迎 | CarVista', description: '2026年11月の2WD自然吸気S/Xで本体108,900円差。Sを除く標準快適パックと4WD設定を区別。', image: '/favicon.ico', models: [{ name: 'ルークス BB系', url: '/cars/roox.html' }] },
  'corollacross-2025-hybrid-g-vs-s-ff-wheel-budget.html': { name: '2025年カローラクロスGとSの17インチ', title: '2025年カローラクロスG・S｜同じ17インチと22万円差 | CarVista', description: '2025年ハイブリッドFFのG/Sを型式ZVG13で固定。共通燃費・外寸、スチールとアルミの装備差を確認。', image: '/favicon.ico', models: [{ name: 'カローラ クロス', url: '/cars/corolla-cross.html' }] },
  'forester-sl-xbreak-shev-vs-ex-eyesightx.html': { name: 'フォレスターX-BREAK S:HEVとEX', title: 'フォレスターX-BREAK S:HEVとEX｜EyeSight Xの条件 | CarVista', description: '同じX-BREAK S:HEVでEXの14.3万円差、EyeSight X、運転者監視と乗降装備を公式グレード表で判断。', image: '/favicon.ico', models: [{ name: 'フォレスター SL系', url: '/cars/forester.html' }] },
  'kicks-p16-2026-x-simple-vs-x-audio.html': { name: '2026年キックスXシンプルとXの音響', title: '2026年キックスXシンプル・X｜オーディオレスと本体差 | CarVista', description: '2026年P16のXシンプルパッケージとX。2WD・e-4ORCE別の価格、オーディオレスと選択オプションを区別。', image: '/favicon.ico', models: [{ name: 'キックス P16', url: '/cars/kicks.html' }] },
  'hustler-mr92-2026-g-vs-x-safety-cabin.html': { name: '2026年ハスラーG/Xの安全と室内', title: '2026年ハスラーGとX｜共通安全装備と室内の価格差 | CarVista', description: '2026年改良の自然吸気2WD・CVTでG/Xを固定。BSM・RCTAや電動パーキングは共通、発表時159,500円差とナビ込み予算を確認。', image: '/favicon.ico', models: [{ name: 'ハスラー MR92S', url: '/cars/hustler.html' }] },
  'roox-bb-2026-x-vs-x-turbo-uphill.html': { name: '2026年ルークスXの自然吸気とターボ', title: '2026年ルークスXとXターボ｜坂道と本体価格差 | CarVista', description: '2026年11月の同じ標準外装Xで自然吸気とターボを2WD・4WD別に比較。本体201,300円差と共通の快適装備を分ける。', image: '/favicon.ico', models: [{ name: 'ルークス BB系', url: '/cars/roox.html' }] },
  'roox-bb-2026-rock-creek-turbo-price.html': { name: '2026年ルークスROCK CREEKターボの防水装備', title: '2026年ルークスROCK CREEKターボ｜防水装備と価格 | CarVista', description: 'XターボとROCK CREEKターボを同じ駆動で比較。発表時の本体差、防水シート・防汚荷室と専用オプションの見積条件を確認。', image: '/favicon.ico', models: [{ name: 'ルークス BB系', url: '/cars/roox.html' }] },
  'hustler-toughwild-2024-spacia-gear-2024-school-run.html': { name: '2024年タフワイルドとギアの送迎', title: '2024年ハスラー タフワイルドとスペーシア ギア｜送迎 | CarVista', description: '同じ自然吸気2WD・CVTでも後席ドアと荷室の使い方が異なる。本体192,500円差、WLTC25.0/23.9km/Lを条件固定。', image: '/favicon.ico', models: [{ name: 'ハスラー MR92S', url: '/cars/hustler.html' }, { name: 'スペーシア ギア', url: '/cars/spacia.html' }] },
  'serena-c28-2026-black-epower-2wd-e4orce-snow.html': { name: '2026年セレナBlackの2WD/4WD', title: '2026年セレナBlack Edition｜e-POWERとe-4ORCE | CarVista', description: '同じ7人乗りBlack Editionの2WD 393.25万円と4WD 429.88万円。雪道での駆動、冬タイヤと総費用を分けて判断。', image: '/favicon.ico', models: [{ name: 'セレナ C28', url: '/cars/serena.html' }] },

  'corollacross-2026-z-adventure-ff-efour-winter.html': { name: '2026年カローラクロスZ Adventureの駆動', title: '2026年カローラクロスZ Adventure｜2WDとE-Four | CarVista', description: '同じ1.8Lハイブリッドで本体258,500円差、WLTC26.4/24.6km/L。雪道、ミラー幅と冬タイヤを確認。', image: '/favicon.ico', models: [{ name: 'カローラ クロス', url: '/cars/corolla-cross.html' }] },
  'corollacross-2026-z-adventure-accessory-cost.html': { name: 'Z Adventureの写真・用品と手入れ', title: 'カローラクロスZ Adventureの写真｜29.7万円用品と洗車 | CarVista', description: '公式写真の標準外装と販売店装着297,000円セット＋取付費、特別色、メテオコートの洗車条件を区別。', image: '/favicon.ico', models: [{ name: 'カローラ クロス', url: '/cars/corolla-cross.html' }] },
  'corollacross-2026-rav4-adventure-parking.html': { name: 'カローラクロスとRAV4 Adventureの車庫', title: 'カローラクロスZ AdventureとRAV4 Adventure｜車庫寸法 | CarVista', description: '2026年特別仕様カローラクロスと2025年RAV4 HEV。全長165mm・全幅55mm・全高60mm差を車庫と荷物で判断。', image: '/favicon.ico', models: [{ name: 'カローラ クロス', url: '/cars/corolla-cross.html' }, { name: 'RAV4 6代目', url: '/cars/rav4.html' }] },
  'serena-c28-2026-black-vs-autech-line-seven-eight.html': { name: 'セレナBlackとAUTECH LINEの席数', title: '2026年セレナBlack EditionとAUTECH LINE｜7人・8人 | CarVista', description: '2026年11月の同じe-POWER 2WD本体393.25万円。Blackは7人、AUTECH LINEは8人で内外装と家族の席を確認。', image: '/favicon.ico', models: [{ name: 'セレナ C28', url: '/cars/serena.html' }] },
  'cx5-km-2026-g-vs-l-family-cabin.html': { name: '2026年CX-5 GとLの家族装備', title: '2026年CX-5 GとL｜後席・画面・荷室装備 | CarVista', description: '同じFF・2.5LでG 352万円とL 407万円。EX Packageの一括選択、後席、ハンズフリー荷室を確認。', image: '/favicon.ico', models: [{ name: 'CX-5 KM系', url: '/cars/cx-5.html' }] },
  'cx5-km-2026-see-through-parking.html': { name: '2026年CX-5のシースルービューと駐車', title: '2026年CX-5シースルービュー｜側面と駐車枠の確認 | CarVista', description: '新型KMの360°モニターで停車時・ミラー格納時に側面を確認。車幅1860mmと車庫実測を別に判断。', image: '/favicon.ico', models: [{ name: 'CX-5 KM系', url: '/cars/cx-5.html' }] },
  'cx5-km-2026-dea-sd-card-service.html': { name: '2026年CX-5のDEA作動条件', title: '2026年CX-5 DEA｜SDカードと自動通報契約の確認 | CarVista', description: 'ドライバー異常時対応の路肩寄せにはSDカード、停止後の自動通報にはコネクティッド契約が必要という公式脚注を確認。', image: '/favicon.ico', models: [{ name: 'CX-5 KM系', url: '/cars/cx-5.html' }] },
  'cx5-km-2026-google-gemini-update.html': { name: '2026年CX-5のGemini対応条件', title: '2026年CX-5 Google Gemini｜無償更新と利用条件 | CarVista', description: '2026年10月のGoogle Play無償配信。Google搭載の対象車、18歳以上、別途アプリ設定、物理ボタンを区別。', image: '/favicon.ico', models: [{ name: 'CX-5 KM系', url: '/cars/cx-5.html' }] },
  'rav4-60-2026-z-hev-vs-phev-charging.html': { name: '6代目RAV4 ZのHEVとPHEV・自宅充電', title: '6代目RAV4 Z HEVとPHEV｜充電環境と購入差額 | CarVista', description: 'E-FourのZ同士。2025年12月HEV 490万円と2026年3月PHEV 600万円を比較。EV距離は社内測定値と明示。', image: '/favicon.ico', models: [{ name: 'RAV4 6代目', url: '/cars/rav4.html' }] },
  'rav4-60-2026-phev-z-vs-gr-sport.html': { name: '6代目RAV4 PHEV ZとGR SPORT', title: '2026年RAV4 PHEV ZとGR SPORT｜外観・走行装備 | CarVista', description: '同じPHEV E-FourのZ 600万円とGR SPORT 630万円。専用空力、GRダンパー、ブレースと試乗判断。', image: '/favicon.ico', models: [{ name: 'RAV4 6代目', url: '/cars/rav4.html' }] },
  'hustler-mr92-2026-x-2wd-4wd-winter.html': { name: '2026年ハスラーXの2WDと4WD', title: '2026年ハスラーHYBRID X 2WD・4WD｜雪道と燃料費 | CarVista', description: '自然吸気X・CVTで固定。本体134,200円差、WLTC24.3対22.4km/Lと冬タイヤを分けて確認。', image: '/favicon.ico', models: [{ name: 'ハスラー MR92S', url: '/cars/hustler.html' }] },
  'serena-c28-2026-luxion-step-type-boarding.html': { name: '2026年セレナLUXIONとステップタイプ', title: '2026年セレナLUXIONとステップタイプ｜乗降と価格 | CarVista', description: '11月改良のe-POWER 2WD・7人同士。通常479.71万円とステップタイプ500.83万円、冬装備と乗降を確認。', image: '/favicon.ico', models: [{ name: 'セレナ C28', url: '/cars/serena.html' }] },
  'hustler-mr92-2024-vs-2026-parking-safety.html': { name: 'ハスラー2024年型と2026年改良の駐車・安全', title: 'ハスラー2024/2026年改良｜電動パーキングと後方確認 | CarVista', description: 'HYBRID X自然吸気2WDを固定。2026年のBSM・RCTA全車標準と電動パーキング、WLTC・価格を2024年仕様と区別。', image: '/favicon.ico', models: [{ name: 'ハスラー MR92S', url: '/cars/hustler.html' }] },
  'corollacross-2026-z-adventure-exterior-used.html': { name: '2026年カローラクロスZ Adventure', title: '2026年カローラクロスZ Adventure｜60周年外装と中古確認 | CarVista', description: '2026年7月特別仕様Z Adventureの専用グリル・17インチ・ミネラル内装。公式写真の2WD・特別色・オプション条件を明記。', image: '/favicon.ico', models: [{ name: 'カローラ クロス', url: '/cars/corolla-cross.html' }] },
  'serena-c28-2026-luxion-november-winter-price.html': { name: 'セレナLUXIONの2026年11月改良', title: '2026年セレナLUXIONの冬装備と価格改定 | CarVista', description: 'e-POWER LUXION 2WD・7人乗りの2026年2月／11月を比較。冬用パッケージ標準化と本体201,300円差を確認。', image: '/favicon.ico', models: [{ name: 'セレナ C28', url: '/cars/serena.html' }] },
  'solio-2025-mg-power-slide-delete-choice.html': { name: '2025年ソリオMGの電動ドア非装着', title: '2025年ソリオMG｜パワースライドドア非装着と送迎 | CarVista', description: 'MG・2WDの受注生産で58,300円減額の左後席パワースライドドア非装着車。両側クローザーも失う条件を確認。', image: '/favicon.ico', models: [{ name: 'ソリオ', url: '/cars/solio.html' }] },
  'serena-c28-2026-autech-line-eight-seat.html': { name: '2026年セレナAUTECH LINEの8人乗り', title: '2026年セレナAUTECH LINEとハイウェイスターV | CarVista', description: 'ガソリン2WD・8人乗りでベース車と比較。テーラーフィットシート、黒いグリルと本体110,000円差。', image: '/favicon.ico', models: [{ name: 'セレナ C28', url: '/cars/serena.html' }] },
  'serena-c28-2026-multibox-vs-multibed.html': { name: '2026年セレナの収納と就寝仕様', title: 'セレナ2026マルチボックスとマルチベッド｜収納と就寝 | CarVista', description: '同じガソリン2WD X XVパッケージベース5人乗り。収納ボックスとベッド、生地オプション、本体41,800円差を分離。', image: '/favicon.ico', models: [{ name: 'セレナ C28', url: '/cars/serena.html' }] },
  'cx5-kf-2023-mt-discontinued-used-check.html': { name: 'CX-5 KFの6MT中古と2023年廃止', title: 'CX-5 KFの6MT中古車｜2023年廃止と改良前の確認 | CarVista', description: '2023年改良でSKYACTIV-MT廃止。2023年登録の中古MTを改良前の年次・型式・動力で確認し、AT価格表と混同しない。', image: '/favicon.ico', models: [{ name: 'CX-5 KF系', url: '/cars/cx-5.html' }] },
  'aqua-mxpk-2025-parking-brake-hold-used.html': { name: '2025年アクアの電動パーキングと中古確認', title: '2025年改良アクア｜電動パーキングとブレーキホールド | CarVista', description: '2025年9月改良車の電動パーキングとブレーキホールドを、2021年型中古車と混同せず取扱説明書・現車で確認。', image: '/favicon.ico', models: [{ name: 'アクア MXPK系', url: '/cars/aqua.html' }] },
  'hustler-mr92-2024-g-vs-x-cabin-safety.html': { name: '2024年ハスラーGとXの室内装備', title: '2024年ハスラーHYBRID GとX｜LED・室内と価格 | CarVista', description: '2024年改良の自然吸気2WD・CVTでG/Xを固定。同じWLTC25.0km/L、本体154,000円差とX専用の遮熱・室内装備。', image: '/favicon.ico', models: [{ name: 'ハスラー MR92S', url: '/cars/hustler.html' }] },
  'cx5-kf-2023-sports-vs-exclusive-grille.html': { name: '2023年CX-5 SportsとExclusiveのグリル', title: '2023年CX-5 Sports AppearanceとExclusive Mode | CarVista', description: '同じ2023年改良のXD・2WDで固定。黒とガンメタの縦基調グリル、前席の装備、本体93,500円差を確認。', image: '/favicon.ico', models: [{ name: 'CX-5 KF系', url: '/cars/cx-5.html' }] },
  'solio-2025-mx-vs-mz-option-budget.html': { name: '2025年ソリオMXとMZのナビ込み予算', title: '2025年ソリオHYBRID MXとMZ｜ナビ・ドア・予算 | CarVista', description: '2025年改良の2WD・CVTで固定し、本体196,900円差、全方位ナビ220,000円と停止保持、スライドドアの確認を整理。', image: '/favicon.ico', models: [{ name: 'ソリオ', url: '/cars/solio.html' }] },
  'spacia-gear-2024-2wd-4wd-snow-cost.html': { name: '2024年スペーシアギアの2WDと4WD', title: '2024年スペーシア ギア2WD・4WD｜雪道と燃料費 | CarVista', description: '同じHYBRID XZ自然吸気・CVTで駆動を比較。本体119,900円差、WLTC23.9対22.4km/Lと冬タイヤの判断を分離。', image: '/favicon.ico', models: [{ name: 'スペーシア ギア', url: '/cars/spacia.html' }] },
  'serena-c28-2026-multibox-five-vs-eight-seats.html': { name: '2026年セレナ マルチボックスと8人乗り', title: '2026年セレナ マルチボックス5人乗りと8人乗り | CarVista', description: 'ガソリン2WD X XVパッケージで通常8人とマルチボックス5人を比較。収納ボックス、定員と本体529,100円差の判断。', image: '/favicon.ico', models: [{ name: 'セレナ C28', url: '/cars/serena.html' }] },
  'cx5-kf-2023-retro-sports-vs-black-tone.html': {
    name: '2023年CX-5 Retro SportsとBlack Tone',
    title: '2023年CX-5 Retro Sports EditionとBlack Tone｜外装・中古車装備 | CarVista',
    description: 'KF系2023年改良の20S・2WDを固定し、ベース車Black ToneとRetro Sportsの本体価格187,000円差、内外装、年次確認を整理。',
    image: '/favicon.ico',
    models: [{ name: 'CX-5 KF系', url: '/cars/cx-5.html' }],
  },
  'serena-c28-2026-camera-parking-check.html': {
    name: '2026年セレナのカメラと駐車確認',
    title: '2026年セレナC28のカメラ｜狭い駐車場と中古車の確認 | CarVista',
    description: '2025年12月発表の3D、フロントワイド、ミラー閉時サイドビューを2022年型C28と区別。自宅駐車枠と装着オプションの確認方法。',
    image: '/favicon.ico',
    models: [{ name: 'セレナ C28', url: '/cars/serena.html' }],
  },
  'aqua-2018-crossover-glam-vs-crossover.html': {
    name: '2018年アクアCrossover Glamと通常Crossover',
    title: `アクアCrossover“Glam”｜2018年の通常Crossoverとの装備差 | ${SITE_NAME}`,
    description: '2018年9月のGlamは通常Crossoverベースで茶黒内装、スマートエントリーとICSを特別装備。オリーブ色やオプション写真、2017年改良との差を照合。',
    image: '/images/cars/aqua/nhp10-2011-s-ff-v1.png',
    models: [{ name: '初代アクア', url: '/cars/aqua.html' }],
  },
  'sienta-2019-glamper-five-seven-seats.html': {
    name: '2019年シエンタGLAMPERとFUNBASE',
    title: `シエンタ“GLAMPER”｜2019年の5・6・7人乗りと用品 | ${SITE_NAME}`,
    description: '2019年GLAMPERのGとFUNBASE Gは座席・動力・駆動で5、6、7人に分かれる。黒外装とコハク内装、TRD販売店用品を分けて中古車を照合。',
    image: '/images/cars/sienta/gen2-2015.webp',
    models: [{ name: '2代目シエンタ', url: '/cars/sienta.html' }],
  },
  'prius-50-black-edition-2021-s-a.html': {
    name: '2021年プリウス50系Black Edition',
    title: `プリウス50系Black Edition｜2021年SとA、PHVとの違い | ${SITE_NAME}`,
    description: '2021年S/AツーリングBlack Editionの17インチと灯火、アルミペダルを確認。一部改良のDA標準化、プリウスPHV、後期安全特別仕様と分離。',
    image: '/images/cars/prius/gen4-2015-zvw51-pre-facelift.png',
    models: [{ name: 'プリウス50系', url: '/cars/prius.html' }],
  },
  'sienta-2020-2021-safety-edition.html': {
    name: 'シエンタSafety EditionとⅡの年次差',
    title: `シエンタSafety EditionとⅡ｜2020・2021年の駐車支援 | ${SITE_NAME}`,
    description: '2020年のパノラミックビュー対応ナビレディとUV・ヒーター、2021年Ⅱのバックカメラを含むナビレディと黒外装を分けて同じ定員で比較。',
    image: '/images/cars/sienta/gen2-2015.webp',
    models: [{ name: '2代目シエンタ', url: '/cars/sienta.html' }],
  },
  'sienta-2025-juno-vs-seven-seat.html': {
    name: 'シエンタJUNOと7人乗り',
    title: `シエンタJUNOと7人乗り｜2025年の架装・座席と用途 | ${SITE_NAME}`,
    description: '2025年JUNOの専用フロアと家具モジュールを通常7人乗りと分け、3列目・車中泊・用品・見積条件を確認。公式写真の各セットを標準装備と混同しない。',
    image: '/images/cars/sienta/gen3-2022.webp',
    models: [{ name: 'シエンタ', url: '/cars/sienta.html' }],
  },
  'sienta-2022-vs-2025-parking-brake-hold.html': {
    name: 'シエンタ2022年式と2025年改良車のブレーキ操作',
    title: `シエンタ10系の電動パーキング｜2022年式と2025年改良車 | ${SITE_NAME}`,
    description: '2022年式シエンタの足踏み式と2025年8月改良車の電動パーキング・ブレーキホールドをトヨタ取扱説明書とカタログで照合。中古車の現車確認手順。',
    image: '/images/cars/sienta/gen3-2022.webp',
    models: [{ name: 'シエンタ10系', url: '/cars/sienta.html' }],
  },
  'prius-2024-phev-g-vs-z.html': {
    name: 'プリウスPHEV GとZ',
    title: `プリウスPHEV GとZ｜2024年の追加グレードと装備 | ${SITE_NAME}`,
    description: '2023年Zのみで発売されたPHEVに2024年Gを追加。PHEV専用灯火・19インチと通常HEV Gを区別し、充電条件と同年次見積を比較。',
    image: '/images/cars/prius/gen5-2023-mxwh60.png',
    models: [{ name: 'プリウス', url: '/cars/prius.html' }],
  },
  'prius-2025-night-shade-vs-g-phev.html': {
    name: 'プリウスG Night ShadeとPHEV G',
    title: `プリウスG“Night Shade”とPHEV G｜2025年の黒い専用外装 | ${SITE_NAME}`,
    description: '2025年のPHEV G特別仕様Night Shadeに設定された黒いグリル、エンブレム、19インチ、内装を通常Gと区別。2025年Z共通改良も分離。',
    image: '/images/cars/prius/gen5-2023-mxwh60.png',
    models: [{ name: 'プリウス', url: '/cars/prius.html' }],
  },
  'aqua-2024-raffine-ff-efour.html': {
    name: 'アクアZ Raffineの2WDとE-Four',
    title: `アクアZ“Raffine”｜2024年特別仕様の2WDとE-Four | ${SITE_NAME}`,
    description: '2024年Raffineのブロンズ外装・ルーフと、2WDの195/55R16／E-Fourの185/65R15を区別。サイド用品、8月以降発売予定の条件と駐車・タイヤ費を確認。',
    image: '/images/cars/aqua/mxpk11-2021-z-ff-v1.png',
    models: [{ name: 'アクア', url: '/cars/aqua.html' }],
  },
  'yaris-2025-z-urbano-vs-z.html': {
    name: '2025年ヤリスZ URBANOと通常Z',
    title: `ヤリスZ“URBANO”と通常Z｜2025年の黒い専用外装・用品 | ${SITE_NAME}`,
    description: 'トヨタ2025年のハイブリッド2WD公式写真から黒い外装と185/55R16ホイールを照合。エンブレムなど販売店装着オプション、通常Z、ヤリスクロスとの違いを区別。',
    image: '/images/cars/yaris/mxph10-2020-hybrid-g-ff-v1.png',
    models: [{ name: 'ヤリス', url: '/cars/yaris.html' }],
  },
  'aqua-gr-sport-2022-vs-2026.html': {
    name: 'アクアGR SPORTの2022・2026年型',
    title: `アクアGR SPORT 2022年と2026年｜同名グレードの外装・装備 | ${SITE_NAME}`,
    description: '2022年GR SPORTの専用床下ブレース、サスペンション、205/45R17と2026年改良の装備画像を区別。年式別の標準・オプションと修理履歴を確認。',
    image: '/images/cars/aqua/mxpk11-2021-z-ff-v1.png',
    models: [{ name: '2代目アクア', url: '/cars/aqua.html' }],
  },
  'alphard-30-type-gold2-vs-3.html': {
    name: 'アルファードTYPE GOLD IIとIII',
    title: `アルファードTYPE GOLD ⅡとⅢ｜2021・2022年の安全・内装 | ${SITE_NAME}`,
    description: '2021年全車両側電動ドアとTYPE GOLD Ⅱのゴールド加飾、2022年Ⅲのシート・BSM・後方接近車両支援を分けて購入個体の装着と保証を照合。',
    image: '/images/cars/alphard/gen3-2015.webp',
    models: [{ name: 'アルファード30系', url: '/cars/alphard.html' }],
  },
  'rav4-adventure-2019-gas-vs-2021-hybrid.html': {
    name: 'RAV4 Adventureガソリンと2021年HEV',
    title: `RAV4 Adventure｜2019年ガソリンと2021年ハイブリッドの違い | ${SITE_NAME}`,
    description: '2021年12月のAdventureハイブリッドE-Four追加を2019年ガソリン発売時と分け、灯火・ホイール改良、燃費測定条件と中古車の見積りを確認。',
    image: '/images/cars/rav4/axah54-2019-hybrid-g.webp',
    models: [{ name: 'RAV4 50系', url: '/cars/rav4.html' }],
  },
  'aqua-2017-crossover-vs-g-exterior.html': {
    name: '2017年アクアCrossoverとGの外観・装備',
    title: `アクア2017年CrossoverとG｜後期の顔と専用外装を区別 | ${SITE_NAME}`,
    description: 'トヨタ2017年改良の共通ヘッドランプ・バンパー変更とCrossover専用グリル・ルーフモール・16インチホイールを分離。JC08と7月発売予定の条件も確認。',
    image: '/images/cars/aqua/nhp10-2011-s-ff-v1.png',
    models: [{ name: '初代アクア', url: '/cars/aqua.html' }],
  },
  'prius-50-safety-plus-2017-vs-2020.html': {
    name: 'プリウスS Safety Plusと2020年IIの安全装備',
    title: `プリウスS“Safety Plus”とⅡ｜2017・2020年の駐車・安全装備 | ${SITE_NAME}`,
    description: '2017年特別仕様のSafety Sense P・ICSと2020年全車ICS標準化、特別仕様ⅡのBSM・後方左右接近警報・ナビレディを分けて中古車を確認。',
    image: '/images/cars/prius/gen4-2015-zvw51-pre-facelift.png',
    models: [{ name: 'プリウス50系', url: '/cars/prius.html' }],
  },
  'rav4-50-offroad-package-2020-vs-2022.html': {
    name: 'RAV4 OFFROAD packageとIIの年次差',
    title: `RAV4 OFFROAD packageとⅡ｜2020・2022年の外装と安全改良 | ${SITE_NAME}`,
    description: '2020年専用足回り・ルーフ用品と2022年ⅡのGORI GORI BLACK塗装を分け、同時のRAV4全体の安全改良、未確認の車高、オプション写真を購入個体で照合。',
    image: '/images/cars/rav4/axah54-2019-hybrid-g.webp',
    models: [{ name: 'RAV4 50系', url: '/cars/rav4.html' }],
  },
  'freed-2019-crosstar-plus-five-six.html': {
    name: '2019年フリードCROSSTARとFREED＋の定員',
    title: `2019年フリードCROSSTARは5人？6人？FREED＋との違い | ${SITE_NAME}`,
    description: 'Honda公式2019年タイプ別表でFREED CROSSTARの6人とFREED＋ CROSSTARの5人を駆動・動力固定で確認。専用外装、標準車改良、安全装備、荷室と見積条件を分離。',
    image: '/images/cars/freed/gen2-2016.webp',
    models: [{ name: '2代目フリード', url: '/cars/freed.html' }],
  },
  'sienta-2020-funbase-g-cuero-vs-g-cuero.html': {
    name: '2020年シエンタFUNBASE G CueroとG Cuero',
    title: `シエンタFUNBASE G CueroとG Cuero｜2020年の5・6・7人仕様 | ${SITE_NAME}`,
    description: '2020年トヨタ公式表のFUNBASE G Cuero 2列5人とG Cuero 3列6／7人を駆動・動力別に確認。LED・駐車支援・ACコンセントの標準とオプションを区別。',
    image: '/images/cars/sienta/gen2-2015.webp',
    models: [{ name: 'シエンタ170系', url: '/cars/sienta.html' }],
  },
  'noah-voxy-80-2020-wb3-kirameki3.html': {
    name: '2020年ノアW×B Ⅲとヴォクシー煌 Ⅲ',
    title: `ノアSi“W×B Ⅲ”とヴォクシーZS“煌 Ⅲ”｜2020年特別装備 | ${SITE_NAME}`,
    description: 'トヨタ2020年発表のノア特別内装・メッキミラーとヴォクシーのシルバー加飾を分け、共通の電動ドア・後席空調と2019年Ⅱとの差を購入個体で照合。',
    image: '/images/cars/noah/gen3-2014.webp',
    models: [{ name: 'ノア80系', url: '/cars/noah.html' }, { name: 'ヴォクシー80系', url: '/cars/voxy.html' }],
  },
  'sienta-170-2020-safety-edition-five-seven.html': {
    name: '2020年シエンタSafety Editionの座席と装備',
    title: `シエンタG“Safety Edition”とFUNBASE G｜5・6・7人乗りと特別装備 | ${SITE_NAME}`,
    description: '2020年トヨタ公式発表からFUNBASEの2列5人、Gの3列6／7人とガソリン・ハイブリッド、静止物支援・パノラミックビュー・シートヒーターを条件別に確認。',
    image: '/images/cars/sienta/gen2-2015.webp',
    models: [{ name: 'シエンタ170系', url: '/cars/sienta.html' }],
  },
  'noah-voxy-80-2019-pedestrian-parking-safety.html': {
    name: '2019年ノア・ヴォクシーの歩行者検知と駐車支援',
    title: `2019年ノア・ヴォクシー80系｜歩行者検知と駐車支援の装着条件 | ${SITE_NAME}`,
    description: '2019年1月改良の昼間歩行者検知とインテリジェントクリアランスソナーを区別。X系のオプション、車いす仕様車の例外と購入個体の照合順をトヨタ発表脚注で確認。',
    image: '/images/cars/noah/gen3-2014.webp',
    models: [{ name: 'ノア80系', url: '/cars/noah.html' }, { name: 'ヴォクシー80系', url: '/cars/voxy.html' }],
  },
  'used-car-registration-year-facelift-check.html': {
    name: '中古車の初度登録と改良時期の確認',
    title: `2018年式だけで後期型は分かる？シエンタとプリウスの改良月 | ${SITE_NAME}`,
    description: 'シエンタの2018年9月、プリウスの同年12月と2020年7月のメーカー改良日を起点に、初度登録年だけでは後期型や安全装備を断定できない理由と個体の確認順。',
    image: '/images/cars/prius/gen4-2015-zvw51-pre-facelift.png',
    models: [{ name: 'シエンタ170系', url: '/cars/sienta.html' }, { name: 'プリウス50系', url: '/cars/prius.html' }],
  },
  'used-car-model-code-grade-verification.html': {
    name: '中古車の型式と席数・グレード確認',
    title: `中古車の型式だけで7人乗りやグレードは分かる？実例と確認順 | ${SITE_NAME}`,
    description: '2022年シエンタMXPL10Gの5／7人、ノアZWR90Wの7／8人、2023年プリウスMXWH60のZ／G。同じ型式の別条件を公式個別諸元で示し、購入車両の確認順を説明。',
    image: '/images/cars/sienta/gen3-2022.webp',
    models: [{ name: 'シエンタ', url: '/cars/sienta.html' }, { name: 'ノア', url: '/cars/noah.html' }, { name: 'プリウス', url: '/cars/prius.html' }],
  },
  'parking-length-4500-compact-minivan.html': {
    name: '奥行き4500mmの車庫とフリード・シエンタ',
    title: `駐車場の奥行き4500mm｜フリードとシエンタの車体長・後方余裕 | ${SITE_NAME}`,
    description: '2022年シエンタZ・7人と2024年フリードAIR・6人の公表全長を固定し、4500mm枠の余り240／190mmと後方ゲートの実際の余裕を分けて確認します。',
    image: '/images/cars/sienta/gen3-2022.webp',
    models: [{ name: '2022年シエンタZ', url: '/cars/sienta.html' }, { name: '2024年フリードAIR', url: '/cars/freed.html' }],
  },
  'parking-height-1800-family-minivan.html': {
    name: '高さ1800mmの車庫と家族用ミニバン',
    title: `高さ1800mmの車庫｜シエンタ・フリード・ステップワゴンの車高と定員 | ${SITE_NAME}`,
    description: '2022年シエンタZ、2024年フリードAIR、2022年ステップワゴンe:HEV AIRの定員と公表全高を年式・グレード固定で比較。車庫規約と用品を別に確認。',
    image: '/images/cars/sienta/gen3-2022.webp',
    models: [{ name: 'シエンタ', url: '/cars/sienta.html' }, { name: 'フリード', url: '/cars/freed.html' }, { name: 'ステップワゴン', url: '/cars/stepwgn.html' }],
  },
  ...Object.fromEntries(buyerDecisionGuides.map(guide => [`${guide.slug}.html`, {
    name: guide.title, title: `${guide.title} | ${SITE_NAME}`, description: guide.description,
    image: guide.image, models: [guide.left, guide.right].map(([slug]) => ({ name: slug, url: `/cars/${slug}.html` })),
  }])),
  ...Object.fromEntries(carCostRound3Guides.map(guide => [`${guide.slug}.html`, {
    name: guide.title, title: `${guide.title} | ${SITE_NAME}`, description: guide.description,
    image: guide.image, models: [guide.left, guide.right].map(([slug]) => ({ name: slug, url: `/cars/${slug}.html` })),
  }])),
  ...Object.fromEntries(verifiedVisualGuides.map(guide => [`${guide.slug}.html`, {
    name: guide.title, title: `${guide.title} | ${SITE_NAME}`,
    description: guide.description.slice(0, 155), image: guide.image, models: guide.models,
  }])),
  ...Object.fromEntries(parkingScenarios.map(item => [`${item.slug}.html`, {
    name: item.title, title: `${item.title} | ${SITE_NAME}`, description: item.description,
    image: item.image, models: item.vehicles.map(key => {
      const slug = key.split(':')[0]
      return { name: slug, url: `/cars/${slug}.html` }
    }),
  }])),
  ...Object.fromEntries(vehicleCostGuides.map(guide => [`${guide.slug}.html`, {
    name: guide.title, title: `${guide.title} | CarVista`, description: guide.description,
    image: guide.image, models: [{ name: guide.title, url: `/cars/${guide.car}.html` }],
  }])),
  ...Object.fromEntries(seatDriveDecisions.map(guide => [`${guide.slug}.html`, {
    name: guide.title, title: `${guide.title} | ${SITE_NAME}`, description: guide.description,
    image: guide.image,
    models: [{ name: guide.title, url: `/cars/${guide.car}.html` }],
  }])),
  ...Object.fromEntries(crossSegmentGuides.map(guide => [`${guide.slug}.html`, {
    name: guide.title,
    title: `${guide.title} | ${SITE_NAME}`,
    description: guide.description,
    image: guide.heroImage,
    models: guide.cars.map(item => ({ name: item.label, url: `/cars/${item.slug}.html` })),
  }])),
  'crv-rw-2018-gas-seven-vs-hybrid-five.html': {
    name: '2018年CR-V RW系の7人ガソリンと5人ハイブリッド',
    title: `2018年CR-V RW系の7人ガソリンと5人ハイブリッド | ${SITE_NAME}`,
    description: '国内2018年発売の5代目CR-Vで、7人乗りはガソリンEX系、ハイブリッドは5人乗り。3列目と荷室を現車で確認。',
    image: '', models: [{ name: 'CR-Vの歴代', url: '/cars/cr-v.html' }],
  },
  'cx5-ke-2012-vs-2015-front-face.html': {
    name: '初代CX-5 KEの2012年と2015年の外観', title: `初代CX-5 KEの前期後期の見分け方 | ${SITE_NAME}`,
    description: '2015年1月改良のグレーの水平フィングリルとLED前後灯火を公式発売資料で照合。2012年車との見分け方と装備の確認順。',
    image: '', models: [{ name: 'CX-5歴代', url: '/cars/cx-5.html' }],
  },
  'forester-sj-2012-vs-2015-face.html': {
    name: 'フォレスターSJ前期と2015年改良の外観', title: `フォレスターSJ前期後期の見分け方 | ${SITE_NAME}`,
    description: '2015年11月のSJ系大幅改良。前後灯火とグリル、NA用バンパーのグレード例外を公式資料で照合。',
    image: '', models: [{ name: 'フォレスター歴代', url: '/cars/forester.html' }],
  },
  'legacy-bp-2003-vs-2006-face.html': {
    name: 'レガシィBPの2003年と2006年改良の外観', title: `レガシィBP前期後期の見分け方 | ${SITE_NAME}`,
    description: '2006年5月改良の灯火、グリル、後部意匠を公式資料で確認。BPと次代BRの境界を混同せず中古車の年次を特定。',
    image: '', models: [{ name: 'レガシィ歴代', url: '/cars/legacy.html' }],
  },
  'kicks-p15-2022-2wd-four-cargo-fuel.html': {
    name: '2022年キックスP15 XとX FOURの荷室・燃料費', title: `2022年キックスP15の2WDと4WD｜荷室と維持費 | ${SITE_NAME}`,
    description: '2022年7月改良のX・X FOUR。日産公式の荷室423L・276L、WLTC 23.0・19.2km/Lと発売時価格を同条件で比較。',
    image: '', models: [{ name: 'キックス歴代', url: '/cars/kicks.html' }],
  },
  'delica-d5-2019-p-vs-g-power-equipment.html': {
    name: '2019年デリカD:5 PとG-Power Package', title: `2019年デリカD:5 PとG-Power Packageの違い | ${SITE_NAME}`,
    description: '2019年2月発売と11月改良を分けて、P標準・G-Power Packageオプションの後側方警戒と電動ステップを確認。',
    image: '', models: [{ name: 'デリカD:5歴代', url: '/cars/delica-d5.html' }],
  },
  'levorg-vm-2014-16gt-vs-20gt-cost.html': {
    name: '2014年レヴォーグVM 1.6GTと2.0GT', title: `レヴォーグVM 2014年1.6GTと2.0GT｜燃費・費用 | ${SITE_NAME}`,
    description: '2014年発売時のEyeSightグレードを固定。1.6/2.0直噴ターボ、JC08燃費の例外、燃料種と新車価格差を比較。',
    image: '', models: [{ name: 'レヴォーグ歴代', url: '/cars/levorg.html' }],
  },
  'n-one-jg1-2015-lowdown-vs-standard.html': {
    name: '2015年初代N-ONE LOWDOWNと標準車', title: `初代N-ONEのLOWDOWNと標準車｜2015年の全高 | ${SITE_NAME}`,
    description: 'Honda2015年7月のLOWDOWN全高1545mmと通常車を駐車場条件で比較。GとPremium Tourerの価格・FF条件を固定。',
    image: '', models: [{ name: 'N-ONE歴代', url: '/cars/n-one.html' }],
  },
  ...Object.fromEntries(practicalGuides.map(item => [`${item.slug}.html`, {
    name: item.title,
    title: `${item.title} | ${SITE_NAME}`,
    description: `${item.lead} ${item.answer}`.slice(0, 150),
    image: practicalCars[item.cars[0]].image,
    models: item.cars.map(id => ({ name: practicalCars[id].name, url: practicalCars[id].url })),
  }])),
  ...Object.fromEntries(powertrainGuides.map(guide => [`${guide.slug}.html`, {
    name: guide.title, title: `${guide.title} | CarVista`, description: guide.description,
    image: guide.image, models: guide.models,
  }])),
  ...Object.fromEntries(safetyDecisionGuides.map(guide => [`${guide.slug}.html`, {
    name: guide.title, title: `${guide.title} | CarVista`, description: guide.description,
    image: guide.image, models: guide.models,
  }])),
  'trade-in-vs-separate-sale.html': {
    name: '下取りと別売却の負担額比較',
    title: `車の下取りと別売却を比較｜買い替えの実質負担額 | ${SITE_NAME}`,
    description: '購入先の下取りと別の売却先、それぞれの購入額と手取り額から負担差を比較。値引き、契約、引き渡し条件をそろえるための手順も説明します。',
    image: '/images/cars/voxy/gen4-2022.webp',
    models: [{ name: 'ヴォクシー歴代', url: '/cars/voxy.html' }, { name: 'シエンタ歴代', url: '/cars/sienta.html' }],
  },
  'replacement-sale-offer-range.html': {
    name: '車の査定額の幅と買い替え資金',
    title: `売却査定の下限・上限で買い替え資金を比較 | ${SITE_NAME}`,
    description: '同じ車の査定下限・上限、旧車残債、購入日の借入と現金を入力し、入金時期別の購入日不足と売却後の必要資金を計算します。',
    image: '', models: [{ name: '下取りと別売却', url: '/trade-in-vs-separate-sale.html' }],
  },
  'sale-loan-balance-purchase-cash.html': {
    name: '車の売却時の残債と買い替え資金',
    title: `車売却のローン残債と買い替え資金を計算 | ${SITE_NAME}`,
    description: '売却見積額から一括精算額と確定費用を引き、買い替えに使える手取りと購入日の必要資金を1円単位で計算。入金時期と所有権解除も確認します。',
    image: '', models: [{ name: '下取りと別売却', url: '/trade-in-vs-separate-sale.html' }],
  },
  'first-year-car-cash-calendar.html': {
    name: '中古車購入後12か月の資金繰り',
    title: `中古車購入後12か月の資金繰り｜車検・保険・売却入金を月別に計算 | ${SITE_NAME}`,
    description: '中古車購入日と毎月の現金、売却手取りの入金月、車検・保険・タイヤなどの支払月から、購入後12か月で必要な追加現金を計算。実際の見積額だけを入力します。',
    image: '', models: [{ name: '中古車の見積比較', url: '/used-car-estimate-compare.html' }],
  },
  'car-insurance-deductible-compare.html': {
    name: '中古車の車両保険料と免責の見積比較',
    title: `車両保険の免責金額と保険料を比較｜中古車購入後の自己負担 | ${SITE_NAME}`,
    description: '任意保険2見積りの年間保険料と1回目の免責額を入力し、事故なし・補償対象の修理1回で初年度の手元負担を比較。翌年の等級変化は推定しません。',
    image: '', models: [{ name: '中古車の見積比較', url: '/used-car-estimate-compare.html' }],
  },
  'new-vs-used-ownership-cost.html': {
    name: '新車と中古車の保有費用比較',
    title: `新車と中古車の総費用を比較｜購入額・維持費・売却額 | ${SITE_NAME}`,
    description: '同じ年数で購入し売却する場合の差引負担を、手元の支払総額、年間費用、利息と売却想定額から計算。頭金と借入元本の二重計上を防ぎます。',
    image: '', models: [{ name: '中古車の見積比較', url: '/used-car-estimate-compare.html' }],
  },
  'used-car-condition-checklist.html': {
    name: '中古車の現車確認チェックリスト',
    title: `中古車の現車確認チェックリスト｜表示・状態・見積もりの順番 | ${SITE_NAME}`,
    description: '中古車を見るときに初度登録、走行距離、修復歴、整備記録、保証、支払総額を同じ順番で確認。制作比較画像と現車の証拠を区別する一時的なチェックリストです。',
    image: '/images/cars/n-box/gen3-2023.webp',
    models: [{ name: 'N-BOX歴代', url: '/cars/n-box.html' }, { name: 'スペーシア歴代', url: '/cars/spacia.html' }],
  },
  'used-car-repair-history-display-check.html': {
    name: '中古車の修復歴表示の照合',
    title: `中古車の修復歴なしを確認｜広告・店頭・修復箇所の書面 | ${SITE_NAME}`,
    description: '中古車の修復歴「有」「無」「不明」を広告・店頭・車台番号・修復箇所書面で照合。外板補修と骨格修復を分け、未確認時の質問を端末内で整理します。',
    image: '', models: [{ name: '中古車の現車確認', url: '/used-car-condition-checklist.html' }],
  },
  'used-car-estimate-compare.html': {
    name: '中古車の見積もり比較と支払総額の確認',
    title: `中古車の見積もり比較｜支払総額・整備費・下取りの差額 | ${SITE_NAME}`,
    description: '中古車2件の支払総額、別途整備費、下取り額を端末内で比較。保証、修復歴、走行距離と納車条件の確認方法も自動車公正取引協議会の表示ルールに沿って整理します。',
    image: '/images/cars/noah/gen4-2022.webp',
    models: [{ name: 'ノア歴代モデル', url: '/cars/noah.html' }, { name: 'ヴォクシー歴代モデル', url: '/cars/voxy.html' }],
  },
  'used-car-mileage-meter-replacement-check.html': {
    name: '中古車の走行距離とメーター交換記録の確認',
    title: `中古車の走行距離が合わないとき｜メーター交換・記録を確認 | ${SITE_NAME}`,
    description: '中古車の表示走行距離と車検証・整備記録が合わない場合の確認順。メーター交換、走行距離不明、改ざんを区別し、契約前に販売書面へ残す項目を整理します。',
    image: '', models: [{ name: '中古車の現車確認', url: '/used-car-condition-checklist.html' }],
  },
  'used-car-recall-status-before-purchase.html': {
    name: '中古車のリコール等実施状況を購入前に確認',
    title: `中古車のリコール未実施を購入前に確認｜車台番号の照合手順 | ${SITE_NAME}`,
    description: '中古車のリコール、改善対策、サービスキャンペーンを購入前に確認。型式検索と車台番号検索を分け、改修済みか販売店へ書面で確認する手順を整理します。',
    image: '', models: [{ name: '中古車の現車確認', url: '/used-car-condition-checklist.html' }],
  },
  'used-car-contract-cancellation-timing.html': {
    name: '中古車の契約成立時期とキャンセル条件',
    title: `中古車契約はいつ成立する？キャンセル条件を注文書で確認 | ${SITE_NAME}`,
    description: '中古車の契約成立時期、申込金、ローン審査、キャンセル料を注文書で確認する手順。見積比較から契約へ進む前に確認する項目を整理します。',
    image: '', models: [{ name: '中古車の見積比較', url: '/used-car-estimate-compare.html' }],
  },
  'used-car-recycling-fee-estimate-check.html': {
    name: '中古車のリサイクル料金と預託状況の確認',
    title: `中古車のリサイクル料金は見積りのどこを見る？預託状況を確認 | ${SITE_NAME}`,
    description: '中古車購入・下取り時のリサイクル料金を見積書で確認。車両価格、支払総額、預託状況、売却手取りへ二重計上しないための照合手順を整理します。',
    image: '', models: [{ name: '下取りと別売却の比較', url: '/trade-in-vs-separate-sale.html' }],
  },
  "nbox-jf5-spacia-mk94-family-cargo.html": { name: "N-BOX JF5とスペーシア MK94S｜送迎と荷物の積み替え", title: "N-BOX JF5とスペーシア MK94S｜送迎と荷物の積み替え | CarVista", description: "ベビーカーを積んだまま買い物袋を置けるか、後席を子どもの位置に合わせて確かめたい家族向け。 N-BOX JF5とスペーシア MK94Sをメーカーの発売資料で区別し、家族の乗降、荷室、駐車、購入候補の確認順を整理します。", image: "/images/cars/n-box/gen3-2023.webp", models: [{ name: "N-BOX JF5", url: "/cars/n-box.html" }, { name: "スペーシア MK94S", url: "/cars/spacia.html" }] },
  "nbox-jf5-delicamini-ba-daytrip.html": { name: "N-BOX JF5とデリカミニ BA系｜日常送迎と週末の外遊び", title: "N-BOX JF5とデリカミニ BA系｜日常送迎と週末の外遊び | CarVista", description: "平日の狭い駐車枠を基準にするか、週末の大きな荷物と外装の好みを重視するかを整理。 N-BOX JF5とデリカミニ BA系をメーカーの発売資料で区別し、家族の乗降、荷室、駐車、購入候補の確認順を整理します。", image: "/images/cars/n-box/gen3-2023.webp", models: [{ name: "N-BOX JF5", url: "/cars/n-box.html" }, { name: "デリカミニ BA系", url: "/cars/delica-mini.html" }] },
  "spacia-mk94-wagonr-smile-parking.html": { name: "スペーシア MK94SとワゴンRスマイル 2024年改良｜立体駐車場と後席の乗降", title: "スペーシア MK94SとワゴンRスマイル 2024年改良｜立体駐車場と後席の乗降 | CarVista", description: "軽スライドドア車でも駐車場の高さ制限と隣接車との間隔は家庭ごとに異なる。 スペーシア MK94SとワゴンRスマイル 2024年改良をメーカーの発売資料で区別し、家族の乗降、荷室、駐車、購入候補の確認順を整理します。", image: "/images/cars/spacia/gen3-2023.webp", models: [{ name: "スペーシア MK94S", url: "/cars/spacia.html" }, { name: "ワゴンRスマイル 2024年改良", url: "/cars/wagon-r-smile.html" }] },
  "solio-ma37-freed-gt-sixth-seat.html": { name: "ソリオ MA37Sとフリード 2024年型｜5人家族と6人目の同乗", title: "ソリオ MA37Sとフリード 2024年型｜5人家族と6人目の同乗 | CarVista", description: "日常は5人でも祖父母を乗せる頻度で、二列の小型車と三列車の必要性が変わる。 ソリオ MA37Sとフリード 2024年型をメーカーの発売資料で区別し、家族の乗降、荷室、駐車、購入候補の確認順を整理します。", image: "/images/cars/solio/gen4-2020.webp", models: [{ name: "ソリオ MA37S", url: "/cars/solio.html" }, { name: "フリード 2024年型", url: "/cars/freed.html" }] },
  "roomy-m900-freed-gt-family-door.html": { name: "ルーミー M900Aとフリード 2024年型｜子ども2人の乗降と三列目", title: "ルーミー M900Aとフリード 2024年型｜子ども2人の乗降と三列目 | CarVista", description: "送迎の動線だけなら両車に候補があり、帰省で増える同乗者が境界になる。 ルーミー M900Aとフリード 2024年型をメーカーの発売資料で区別し、家族の乗降、荷室、駐車、購入候補の確認順を整理します。", image: "/images/cars/roomy/m900a-2026-custom-gt-ff-v1.webp", models: [{ name: "ルーミー M900A", url: "/cars/roomy.html" }, { name: "フリード 2024年型", url: "/cars/freed.html" }] },
  "sienta10-serena-c28-baggage-third-row.html": { name: "シエンタ 10系とセレナ C28｜三列目を使う日の荷室", title: "シエンタ 10系とセレナ C28｜三列目を使う日の荷室 | CarVista", description: "2022年シエンタZガソリン7人とセレナC28 Xガソリン8人を区別。両車の全幅1695mm、全長430mm差を公式値で確認し、満席時の荷室を実車で試します。", image: "/images/cars/sienta/gen3-2022.webp", models: [{ name: "シエンタ 10系", url: "/cars/sienta.html" }, { name: "セレナ C28", url: "/cars/serena.html" }] },
  "sienta10-stepwgn-rp6-narrow-garage.html": { name: "シエンタ 10系とステップワゴン RP6系｜狭い車庫と後席アクセス", title: "シエンタ 10系とステップワゴン RP6系｜狭い車庫と後席アクセス | CarVista", description: "2022年シエンタZガソリン7人とステップワゴンe:HEV AIR 7人の公式外寸差は全長540mm・全幅55mm。狭い車庫で後席乗降と後部ゲートを試す条件を示します。", image: "/images/cars/sienta/gen3-2022.webp", models: [{ name: "シエンタ 10系", url: "/cars/sienta.html" }, { name: "ステップワゴン RP6系", url: "/cars/stepwgn.html" }] },
  "voxy90-alphard40-family-budget.html": { name: "ヴォクシー 90系とアルファード 40系｜送迎中心と後席快適性", title: "ヴォクシー 90系とアルファード 40系｜送迎中心と後席快適性 | CarVista", description: "2022年ヴォクシーS-Gと2023年アルファードZの7人ガソリン2WDで全長300mm・全幅120mm差。車庫の1850mm規約と保有費の見積を別に検討。", image: "/images/cars/voxy/gen4-2022.webp", models: [{ name: "ヴォクシー 90系", url: "/cars/voxy.html" }, { name: "アルファード 40系", url: "/cars/alphard.html" }] },
  "raize-a202-corollacross-family-parking.html": { name: "ライズ A202Aとカローラクロス 2023年改良｜街の車庫と週末の荷物", title: "ライズ A202Aとカローラクロス 2023年改良｜街の車庫と週末の荷物 | CarVista", description: "2022年ライズHEV Zと2023年カローラクロスHEV Z・E-Fourの全幅差130mm。1700mmの車庫規約と異なるハイブリッド方式を混同せず確認。", image: "/images/cars/raize/a202a-2021-hybrid-z-ff-v1.png", models: [{ name: "ライズ A202A", url: "/cars/raize.html" }, { name: "カローラクロス 2023年改良", url: "/cars/corolla-cross.html" }] },
  "kicks-p15-corollacross-family-rear-seat.html": { name: "キックス P15とカローラクロス 2023年改良｜後席と電動パワートレーン", title: "キックス P15とカローラクロス 2023年改良｜後席と電動パワートレーン | CarVista", description: "2020年型キックスP15と2023年改良カローラクロスは、動力の仕組みと後席条件を分けて比較する。 キックス P15とカローラクロス 2023年改良をメーカーの発売資料で区別し、家族の乗降、荷室、駐車、購入候補の確認順を整理します。", image: "/images/cars/kicks/kicks-p15-2020-studio-v1.webp", models: [{ name: "キックス P15", url: "/cars/kicks.html" }, { name: "カローラクロス 2023年改良", url: "/cars/corolla-cross.html" }] },
  "vezel-rv-cx5-kf-stroller-cargo.html": { name: "ヴェゼル RV系とCX-5 KF系｜家族用SUVのベビーカー収納", title: "ヴェゼル RV系とCX-5 KF系｜家族用SUVのベビーカー収納 | CarVista", description: "SUVの外観が似ていても、ベビーカーの積み下ろし姿勢と後席の子どもの乗降は個別に確認する。 ヴェゼル RV系とCX-5 KF系をメーカーの発売資料で区別し、家族の乗降、荷室、駐車、購入候補の確認順を整理します。", image: "/images/cars/vezel/rv5-2026-ehev-z-ff-v1.png", models: [{ name: "ヴェゼル RV系", url: "/cars/vezel.html" }, { name: "CX-5 KF系", url: "/cars/cx-5.html" }] },
  "rav4-50-corollacross-family-garage.html": { name: "RAV4 50系とカローラクロス 2023年改良｜SUVの車庫幅と旅行荷物", title: "RAV4 50系とカローラクロス 2023年改良｜SUVの車庫幅と旅行荷物 | CarVista", description: "2019年RAV4 HYBRID Gと2023年カローラクロスHEV Z・E-Fourの全幅差30mm。1850mm規約ではRAV4の公表幅が5mm超過する条件を確認。", image: "/images/cars/rav4/axah54-2019-hybrid-g.webp", models: [{ name: "RAV4 50系", url: "/cars/rav4.html" }, { name: "カローラクロス 2023年改良", url: "/cars/corolla-cross.html" }] },
  "harrier80-corollacross-family-boarding.html": { name: "ハリアー 80系とカローラクロス 2023年改良｜後席の乗降と車体サイズ", title: "ハリアー 80系とカローラクロス 2023年改良｜後席の乗降と車体サイズ | CarVista", description: "上質な内装を重視する日と、子どもの毎日の乗降のしやすさを比べる。 ハリアー 80系とカローラクロス 2023年改良をメーカーの発売資料で区別し、家族の乗降、荷室、駐車、購入候補の確認順を整理します。", image: "/favicon.png", models: [{ name: "ハリアー 80系", url: "/cars/harrier.html" }, { name: "カローラクロス 2023年改良", url: "/cars/corolla-cross.html" }] },
  "forester-sl-cx5-kf-winter-family.html": { name: "フォレスター SL系とCX-5 KF系｜雪道を想定した家族のSUV", title: "フォレスター SL系とCX-5 KF系｜雪道を想定した家族のSUV | CarVista", description: "冬の走行があるならSUVという車種名だけで安全を決めず、駆動方式と冬用タイヤを個体ごとに確認する。 フォレスター SL系とCX-5 KF系をメーカーの発売資料で区別し、家族の乗降、荷室、駐車、購入候補の確認順を整理します。", image: "/images/cars/forester/forester-current-studio-v1.webp", models: [{ name: "フォレスター SL系", url: "/cars/forester.html" }, { name: "CX-5 KF系", url: "/cars/cx-5.html" }] },
  "prius60-sienta10-commute-family.html": { name: "プリウス 60系とシエンタ 10系｜通勤と家族送迎の両立", title: "プリウス 60系とシエンタ 10系｜通勤と家族送迎の両立 | CarVista", description: "2023年プリウスZと2022年シエンタZガソリンを公式WLTCの同モードで比較。全幅85mm・全高265mm差と通勤燃料費、送迎時の後席を分けて判断。", image: "/images/cars/prius/gen5-2023-mxwh60.png", models: [{ name: "プリウス 60系", url: "/cars/prius.html" }, { name: "シエンタ 10系", url: "/cars/sienta.html" }] },
  "tanto-la650-delicamini-b3-used-family.html": { name: "タント LA650系とデリカミニ B3系｜軽スライドドア中古車の乗降", title: "タント LA650系とデリカミニ B3系｜軽スライドドア中古車の乗降 | CarVista", description: "中古の軽を探すとき、スライドドア周辺の状態と年式ごとの装備を同時に確かめる。 タント LA650系とデリカミニ B3系をメーカーの発売資料で区別し、家族の乗降、荷室、駐車、購入候補の確認順を整理します。", image: "/images/cars/tanto/gen4-2019-la650s.png", models: [{ name: "タント LA650系", url: "/cars/tanto.html" }, { name: "デリカミニ B3系", url: "/cars/delica-mini.html" }] },
  "wagonrsmile-none-jg3-door-choice.html": { name: "ワゴンRスマイル 2024年改良とN-ONE JG3｜スライドドアとヒンジドア", title: "ワゴンRスマイル 2024年改良とN-ONE JG3｜スライドドアとヒンジドア | CarVista", description: "かわいい軽を選ぶときは見た目の好みと後席の開け方を別々の条件で判断する。 ワゴンRスマイル 2024年改良とN-ONE JG3をメーカーの発売資料で区別し、家族の乗降、荷室、駐車、購入候補の確認順を整理します。", image: "/images/cars/wagon-r-smile/mx91s-2024-hybrid-x-ff-v1.png", models: [{ name: "ワゴンRスマイル 2024年改良", url: "/cars/wagon-r-smile.html" }, { name: "N-ONE JG3", url: "/cars/n-one.html" }] },
  "aqua-mxpk-corollacross-family-hybrid.html": { name: "アクア MXPK系とカローラクロス 2023年改良｜通勤中心のハイブリッド車と家族SUV", title: "アクア MXPK系とカローラクロス 2023年改良｜通勤中心のハイブリッド車と家族SUV | CarVista", description: "どちらもトヨタのハイブリッドを選べるが、日常の後席利用と車庫の制約は同じではない。 アクア MXPK系とカローラクロス 2023年改良をメーカーの発売資料で区別し、家族の乗降、荷室、駐車、購入候補の確認順を整理します。", image: "/images/cars/aqua/mxpk11-2021-z-ff-v1.png", models: [{ name: "アクア MXPK系", url: "/cars/aqua.html" }, { name: "カローラクロス 2023年改良", url: "/cars/corolla-cross.html" }] },
  "prius60-harrier80-commute-space.html": { name: "プリウス 60系とハリアー 80系｜長距離通勤と後席の快適さ", title: "プリウス 60系とハリアー 80系｜長距離通勤と後席の快適さ | CarVista", description: "長い通勤と家族の週末利用を兼ねるとき、運転席の姿勢と後席の乗降を同じ日に試す。 プリウス 60系とハリアー 80系をメーカーの発売資料で区別し、家族の乗降、荷室、駐車、購入候補の確認順を整理します。", image: "/images/cars/prius/gen5-2023-mxwh60.png", models: [{ name: "プリウス 60系", url: "/cars/prius.html" }, { name: "ハリアー 80系", url: "/cars/harrier.html" }] },
  "delicamini-b3-hustler-mr92-outdoor.html": { name: "デリカミニ B3系とハスラー MR92S｜外遊びに使う軽自動車", title: "デリカミニ B3系とハスラー MR92S｜外遊びに使う軽自動車 | CarVista", description: "遊び道具を積む頻度だけでなく、平日の子どもの乗降がどのドア方式に合うか確認する。 デリカミニ B3系とハスラー MR92Sをメーカーの発売資料で区別し、家族の乗降、荷室、駐車、購入候補の確認順を整理します。", image: "/images/cars/delica-mini/b38a-2023-t-premium.webp", models: [{ name: "デリカミニ B3系", url: "/cars/delica-mini.html" }, { name: "ハスラー MR92S", url: "/cars/hustler.html" }] },
  "roox-bb-nbox-jf5-new-kei.html": { name: "ルークス BB系とN-BOX JF5｜2025年型と2023年型の軽送迎", title: "ルークス BB系とN-BOX JF5｜2025年型と2023年型の軽送迎 | CarVista", description: "新しいルークスBB系とN-BOX JF5を比べるなら、発売年と装備を混同せず後席の実用性を確かめる。 ルークス BB系とN-BOX JF5をメーカーの発売資料で区別し、家族の乗降、荷室、駐車、購入候補の確認順を整理します。", image: "/images/cars/roox/bb2a-2025-highway-star.webp", models: [{ name: "ルークス BB系", url: "/cars/roox.html" }, { name: "N-BOX JF5", url: "/cars/n-box.html" }] },
  "solio-ma37-aqua-mxpk-city-family.html": { name: "ソリオ MA37Sとアクア MXPK系｜一台で送迎と通勤を担う小型車", title: "ソリオ MA37Sとアクア MXPK系｜一台で送迎と通勤を担う小型車 | CarVista", description: "毎日の通勤と子どもの送迎を一台で済ませるなら、運転時間より先に後席の使い方を決める。 ソリオ MA37Sとアクア MXPK系をメーカーの発売資料で区別し、家族の乗降、荷室、駐車、購入候補の確認順を整理します。", image: "/images/cars/solio/gen4-2020.webp", models: [{ name: "ソリオ MA37S", url: "/cars/solio.html" }, { name: "アクア MXPK系", url: "/cars/aqua.html" }] },
  "alphard40-serena-c28-third-row-value.html": { name: "アルファード 40系とセレナ C28｜三列目を毎週使う場合の見積", title: "アルファード 40系とセレナ C28｜三列目を毎週使う場合の見積 | CarVista", description: "上質な二列目への予算と、三列目・荷室を頻繁に使う実務を分けて考える。 アルファード 40系とセレナ C28をメーカーの発売資料で区別し、家族の乗降、荷室、駐車、購入候補の確認順を整理します。", image: "/images/cars/alphard/gen4-2023.webp", models: [{ name: "アルファード 40系", url: "/cars/alphard.html" }, { name: "セレナ C28", url: "/cars/serena.html" }] },
  ...Object.fromEntries(gradeVisualGuides.map(item => [`${item.slug}.html`, {
    name: item.title,
    title: `${item.title} | ${SITE_NAME}`,
    description: item.answer,
    image: item.images[0],
    models: [{ name: item.title, url: `/cars/${item.car}.html` }],
  }])),
  ...Object.fromEntries(gradeDecisionGuides.map(item => [`${item.slug}.html`, {
    name: item.title,
    title: `${item.title} | ${SITE_NAME}`,
    description: item.answer,
    image: item.image,
    models: [{ name: item.title, url: `/cars/${item.car}.html` }],
  }])),
  ...Object.fromEntries(phase19ParkingSeatGuides.map(item => [`${item.slug}.html`, {
    name: item.title,
    title: `${item.title} | ${SITE_NAME}`,
    description: item.answer,
    models: [{ name: item.title, url: `/cars/${item.car}.html` }],
  }])),
  ...Object.fromEntries(visualChangeGuides.map(item => [`${item.slug}.html`, {
    name: item.title,
    title: `${item.title} | ${SITE_NAME}`,
    description: item.answer,
    image: item.image,
    models: [{ name: item.title, url: `/cars/${item.car}.html` }],
  }])),
  ...Object.fromEntries(historyGuides.filter(item => existsSync(resolve(root, `${item.slug}.html`))).map(item => {
    const html = readFileSync(resolve(root, `${item.slug}.html`), 'utf8')
    const image = html.match(/<img[^>]+src="(\/images\/[^\"]+)"/)?.[1]
    if (!image) throw Error(`History guide missing visual: ${item.slug}`)
    return [`${item.slug}.html`, {
      name: item.name,
      title: `${item.title} | ${SITE_NAME}`,
      description: item.answer,
      image,
      models: [{ name: item.name, url: `/cars/${item.car}.html` }],
    }]
  })),
  'parking-clearance.html': {
    name: '車体寸法と駐車スペースの確認',
    title: `車体寸法と駐車スペースを比較｜全長・全幅・全高の差 | ${SITE_NAME}`,
    description: '購入候補車の公式諸元と駐車枠の実測値を入力し、全長・全幅・全高の差を確認。入口、ミラー、柱、ドアの開閉は現地で別に確認します。',
    image: '/images/cars/voxy/gen4-2022.webp',
    models: [{ name: 'ヴォクシー90系', url: '/cars/voxy.html' }, { name: 'シエンタ10系', url: '/cars/sienta.html' }],
  },
  'freed-2024-serena-c28-three-row.html': { name: 'フリード2024年型とセレナC28｜3列目を使う家族の車選び', title: 'フリード2024年型とセレナC28｜3列目を使う家族の車選び | CarVista', description: '週末だけ3列目を使うのか、毎日乗るのかで、比べるべき後席と荷室の状態は変わります。コンパクトミニバンとミドルクラスを車両価格だけで選ばず、家族全員を乗せた状態で確かめます。', image: '/images/cars/serena/gen6-2022.webp', models: [{ name: 'フリード3代目 2024年発売期', url: '/cars/freed.html' }, { name: 'セレナC28 2022年発表期', url: '/cars/serena.html' }] },
  'spacia-mk94-roox-b45-rear-seat.html': { name: 'スペーシアMK94SとルークスB45A｜軽スーパーハイトの後席比較', title: 'スペーシアMK94SとルークスB45A｜軽スーパーハイトの後席比較 | CarVista', description: '同じ軽のスライドドアでも、後席の操作や荷室の使い方は同じではありません。2023年のスペーシア3代目と2020年型を起点とするルークスB4系を比べます。', image: '/images/cars/roox/b45a-2023-highway-star.webp', models: [{ name: 'スペーシア3代目 2023年型', url: '/cars/spacia.html' }, { name: 'ルークスB4系 2023年改良前後', url: '/cars/roox.html' }] },
  'tanto-la650-nbox-jf5-boarding.html': { name: 'タントLA650SとN-BOX JF5｜乗降口と子どもの送迎を比較', title: 'タントLA650SとN-BOX JF5｜乗降口と子どもの送迎を比較 | CarVista', description: 'タント4代目とN-BOX3代目は両方とも軽スーパーハイト。日々の送迎では、ドアの名前より、家の駐車位置で親子が安全に乗り降りできるかが重要です。', image: '/images/cars/n-box/gen3-2023.webp', models: [{ name: 'タント4代目 2019年発売期', url: '/cars/tanto.html' }, { name: 'N-BOX3代目 標準車 2023年発売期', url: '/cars/n-box.html' }] },
  'move-la850-wagon-r-smile-sliding.html': { name: 'ムーヴLA850SとワゴンRスマイル｜軽スライドドアの選び方', title: 'ムーヴLA850SとワゴンRスマイル｜軽スライドドアの選び方 | CarVista', description: '2025年にスライドドアを採用したムーヴと、2024年改良のワゴンRスマイル。似た用途でも外観の印象とグレードの装備は別です。', image: '/images/cars/wagon-r-smile/mx91s-2024-hybrid-x-ff-v1.png', models: [{ name: 'ムーヴLA850S X 2025年発売期', url: '/cars/move.html' }, { name: 'ワゴンRスマイルHYBRID X 2024年改良期', url: '/cars/wagon-r-smile.html' }] },
  'roomy-m900-sienta-10-family-size.html': { name: 'ルーミーM900Aとシエンタ10系｜5人と7人の使い分け', title: 'ルーミーM900Aとシエンタ10系｜5人と7人の使い分け | CarVista', description: '2016年ルーミーGの5人と2022年シエンタZの7人。公式外寸は全長560mm・全幅25mm差。6人目の同乗頻度と毎日の車庫条件で判断。', image: '/images/cars/sienta/gen3-2022.webp', models: [{ name: 'ルーミーM900A（後年の制作画像）', url: '/cars/roomy.html' }, { name: 'シエンタ3代目 2022年発売期', url: '/cars/sienta.html' }] },
  'rav4-50-forester-sl-awd.html': { name: 'RAV4 50系とフォレスターSL｜SUVの荷室と駐車条件', title: 'RAV4 50系とフォレスターSL｜SUVの荷室と駐車条件 | CarVista', description: '2019年発売のRAV4 50系と2025年登場のフォレスターSL系は購入年と車格の前提が異なります。4WDの呼び名だけで選ばず、使う環境をそろえて比べます。', image: '/images/cars/forester/forester-current-studio-v1.webp', models: [{ name: 'RAV4 50系 HYBRID G 2019年発売期', url: '/cars/rav4.html' }, { name: 'フォレスターSL系 2025年発売期', url: '/cars/forester.html' }] },
  'cx5-kf-corolla-cross-2023-family.html': { name: 'CX-5 KF系とカローラクロス｜家族のSUVを後席から比較', title: 'CX-5 KF系とカローラクロス｜家族のSUVを後席から比較 | CarVista', description: 'CX-5 KF系と2023年改良期のカローラクロスを外観で見比べ、用途の違いを後席、荷室、購入後の維持で考えます。', image: '/images/cars/corolla-cross/zvg13-2025-hybrid-z-ff-v1.jpg', models: [{ name: 'CX-5 KF系 2021年改良期', url: '/cars/cx-5.html' }, { name: 'カローラクロス 2025年仕様の制作画像', url: '/cars/corolla-cross.html' }] },
  'delica-d5-serena-c28-family-trip.html': { name: 'デリカD:5とセレナC28｜家族旅行の3列目・荷室比較', title: 'デリカD:5とセレナC28｜家族旅行の3列目・荷室比較 | CarVista', description: '2019年大幅改良のデリカD:5とセレナC28では、3列に人を乗せる日の荷物と走る道を分けて考えると選びやすくなります。', image: '/images/cars/serena/gen6-2022.webp', models: [{ name: 'デリカD:5 2019年大幅改良期', url: '/cars/delica-d5.html' }, { name: 'セレナC28 2022年発表期', url: '/cars/serena.html' }] },
  'prius60-yaris210-hybrid-parking.html': { name: 'プリウス60系とヤリス210系｜ハイブリッド車の駐車と後席', title: 'プリウス60系とヤリス210系｜ハイブリッド車の駐車と後席 | CarVista', description: 'ハイブリッドの燃費だけで選ぶ前に、プリウス60系とヤリス210系が日常の駐車場、後席と荷物に合うか確かめます。', image: '/images/cars/yaris/mxph10-2020-hybrid-g-ff-v1.png', models: [{ name: 'プリウス5代目 2023年発売期', url: '/cars/prius.html' }, { name: 'ヤリス HYBRID G 2020年発売期', url: '/cars/yaris.html' }] },
  'aqua-mxpk-roomy-m900-door.html': { name: 'アクアMXPK系とルーミーM900A｜送迎で使う後席ドアを比較', title: 'アクアMXPK系とルーミーM900A｜送迎で使う後席ドアを比較 | CarVista', description: '2021年アクアZと2016年ルーミーGはともに5人仕様。公表寸法の全長350mm・全高250mm差と、ヒンジ式／スライド式の後席乗降を車庫で試す。', image: '/images/cars/roomy/top-card-front-right-v2.png', models: [{ name: 'アクア2代目 Z 2021年発売期', url: '/cars/aqua.html' }, { name: 'ルーミー（後年仕様の制作画像）', url: '/cars/roomy.html' }] },
  'stepwgn2022-noah90-tailgate.html': { name: 'ステップワゴン2022年型とノア90系｜後ろの開口と3列目', title: 'ステップワゴン2022年型とノア90系｜後ろの開口と3列目 | CarVista', description: 'ミドルサイズの3列ミニバンで迷ったら、背面の開口を使う駐車場所と3列目使用時の荷室から比較します。', image: '/images/cars/noah/gen4-2022-front.webp', models: [{ name: 'ステップワゴン6代目 AIR 2022年発売期', url: '/cars/stepwgn.html' }, { name: 'ノア90系 標準 2022年発売期', url: '/cars/noah.html' }] },
  'solio-ma37-sienta10-seat-choice.html': { name: 'ソリオMA37Sとシエンタ10系｜5人乗りと7人乗りの判断', title: 'ソリオMA37Sとシエンタ10系｜5人乗りと7人乗りの判断 | CarVista', description: 'スライドドアを重視する家族でも、5人で足りるか、3列目が必要かによって選ぶ車が変わります。2020年発売ソリオと2022年発売シエンタで用途を整理します。', image: '/images/cars/sienta/gen3-2022.webp', models: [{ name: 'ソリオ4代目 2020年発売期', url: '/cars/solio.html' }, { name: 'シエンタ3代目 2022年発売期', url: '/cars/sienta.html' }] },
  'hustler-mr92-raize-a202-kei-suv.html': { name: 'ハスラーMR92SとライズA202A｜軽と小型SUVの乗り換え', title: 'ハスラーMR92SとライズA202A｜軽と小型SUVの乗り換え | CarVista', description: '軽クロスオーバーから小型SUVへ移るとき、写真の雰囲気よりも後席、荷室、駐車枠と支払総額が判断材料になります。', image: '/images/cars/raize/a202a-2021-hybrid-z-ff-v1.png', models: [{ name: 'ハスラーMR92S HYBRID X 2026年改良期', url: '/cars/hustler.html' }, { name: 'ライズA202A HYBRID Z 2021年発売期', url: '/cars/raize.html' }] },

  'alphard30-serena-c28-family-value.html': { name: 'アルファード30系とセレナC28｜3列目・維持費を考える', title: 'アルファード30系とセレナC28｜3列目・維持費を考える | CarVista', description: 'アルファード30系とセレナC28の用途差を、後席・荷室・中古車の総額から比較。', image: '/images/cars/alphard/gen3-2015.webp', models: [{ name: '2015年アルファード30系', url: '/cars/alphard.html' }, { name: '2022年セレナC28', url: '/cars/serena.html' }] },

  'freed-2024-noah90-three-row.html': { name: 'フリード2024年型とノア90系｜3列目と車体の使い分け', title: 'フリード2024年型とノア90系｜3列目と車体の使い分け | CarVista', description: '2024年フリードAIRガソリンFF 6人と2022年ノアS-GガソリンFF 7人の全長385mm・全幅35mm差。帰省時の6人目と荷物、駐車条件を分けて確認。', image: '/images/cars/freed/gen3-2024.webp', models: [{ name: '2024年フリード3代目 GT系', url: '/cars/freed.html' }, { name: '2022年ノア90系', url: '/cars/noah.html' }] },

  'jimny-sierra-jb74-hustler-mr92-use.html': { name: 'ジムニーシエラJB74とハスラーMR92S｜外観が似ても用途は違う', title: 'ジムニーシエラJB74とハスラーMR92S｜外観が似ても用途は違う | CarVista', description: 'ジムニーシエラとハスラーの外観と後席・荷室を比較。軽ジムニーとの混同を避ける。', image: '/images/cars/jimny/jb74w-2018-jc-v1.jpg', models: [{ name: '2018年ジムニーシエラJC JB74W', url: '/cars/jimny.html' }, { name: '2026年改良ハスラーHYBRID X MR92S', url: '/cars/hustler.html' }] },

  'tanto-la650-spacia-mk94-opening.html': { name: 'タントLA650系とスペーシア3代目｜乗降口と荷室を比べる', title: 'タントLA650系とスペーシア3代目｜乗降口と荷室を比べる | CarVista', description: 'タント4代目とスペーシア3代目の代表画像から、子どもの乗降・荷室の使い方を整理。', image: '/images/cars/tanto/gen4-2019-la650s.png', models: [{ name: '2019年タント4代目 LA650系', url: '/cars/tanto.html' }, { name: '2023年スペーシア3代目 MK94S系', url: '/cars/spacia.html' }] },

  'prius-60-aqua-mxpk-hybrid-use.html': { name: 'プリウス60系とアクア2代目｜後席・荷室から選ぶハイブリッド', title: 'プリウス60系とアクア2代目｜後席・荷室から選ぶハイブリッド | CarVista', description: 'プリウス60系とアクアMXPK系の外観を並べ、送迎・荷室・駐車を実車で比べる。', image: '/images/cars/prius/gen5-2023-mxwh60.png', models: [{ name: '2023年プリウス60系', url: '/cars/prius.html' }, { name: '2021年アクア2代目Z', url: '/cars/aqua.html' }] },

  'nbox-jf5-wagon-r-smile-sliding-door.html': { name: 'N-BOX JF5とワゴンRスマイル｜後席ドアと荷物の使い方', title: 'N-BOX JF5とワゴンRスマイル｜後席ドアと荷物の使い方 | CarVista', description: 'N-BOX JF5標準車と2024年改良ワゴンRスマイルを、乗降と荷室から比較。', image: '/images/cars/n-box/gen3-2023.webp', models: [{ name: '2023年N-BOX JF5標準車', url: '/cars/n-box.html' }, { name: '2024年改良ワゴンRスマイルHYBRID X', url: '/cars/wagon-r-smile.html' }] },

  'raize-a202-kicks-p15-city-suv.html': { name: 'ライズとキックスP15｜街で使う小型SUVの外観と荷室', title: 'ライズとキックスP15｜街で使う小型SUVの外観と荷室 | CarVista', description: '2021年ライズHYBRID Zと2020年キックスP15を、駐車・後席・荷室の条件で比べる。', image: '/images/cars/raize/a202a-2021-hybrid-z-ff-v1.png', models: [{ name: '2021年ライズHYBRID Z', url: '/cars/raize.html' }, { name: '2020年キックスP15', url: '/cars/kicks.html' }] },

  'aqua-mxpk-yaris-210-city-use.html': { name: 'アクア2代目とヤリス｜街乗り・後席・荷室で比べる', title: 'アクア2代目とヤリス｜街乗り・後席・荷室で比べる | CarVista', description: '2021年アクアMXPK系と2020年ヤリス210系の代表画像を並べ、コンパクトカーの後席と荷室、駐車時の選び方を整理。', image: '/images/cars/aqua/mxpk11-2021-z-ff-v1.png', models: [{ name: 'アクア2代目 Z（2021年）', url: '/cars/aqua.html' }, { name: 'ヤリス HYBRID G（2020年）', url: '/cars/yaris.html' }] },
  'vezel-rv-corolla-cross-family-suv.html': { name: 'ヴェゼルRVとカローラクロス｜家族のSUVは後席と荷室で選ぶ', title: 'ヴェゼルRVとカローラクロス｜家族のSUVは後席と荷室で選ぶ | CarVista', description: 'ヴェゼルRV系とカローラクロスを同じ角度の制作画像で比較。後席、荷室、駐車場、年式・グレード別の確認点を整理。', image: '/images/cars/vezel/rv5-2024-ehev-z-ff-v1.png', models: [{ name: 'ヴェゼルRV系 e:HEV Z（2024年改良）', url: '/cars/vezel.html' }, { name: 'カローラクロス HYBRID Z（2023年改良）', url: '/cars/corolla-cross.html' }] },
  'crosstrek-gu-corolla-cross-parking.html': { name: 'クロストレックGUとカローラクロス｜駐車と荷室のSUV比較', title: 'クロストレックGUとカローラクロス｜駐車と荷室のSUV比較 | CarVista', description: 'クロストレックGU系とカローラクロスの画像を並べ、駐車枠、フェンダー、乗降、荷室の見方を公式資料に基づいて解説。', image: '/images/cars/crosstrek/crosstrek-current-studio-v1.webp', models: [{ name: 'クロストレックGU系 Limited AWD', url: '/cars/crosstrek.html' }, { name: 'カローラクロス HYBRID Z（2023年改良）', url: '/cars/corolla-cross.html' }] },
  'kicks-p15-vezel-rv-compact-suv.html': { name: 'キックスP15とヴェゼルRV｜コンパクトSUVの使い方比較', title: 'キックスP15とヴェゼルRV｜コンパクトSUVの使い方比較 | CarVista', description: '2020年キックスP15とヴェゼルRV系を画像で比較。e-POWERとe:HEVを混同せず、後席・荷室・駐車場での選び方を整理。', image: '/images/cars/kicks/kicks-p15-2020-studio-v1.webp', models: [{ name: 'キックスP15（2020年発売期）', url: '/cars/kicks.html' }, { name: 'ヴェゼルRV系 e:HEV Z（2024年改良）', url: '/cars/vezel.html' }] },
  'serena-c28-stepwgn-rp6-third-row.html': { name: 'セレナC28とステップワゴン6代目｜3列目と荷室の使い方', title: 'セレナC28とステップワゴン6代目｜3列目と荷室の使い方 | CarVista', description: '2022年世代のセレナC28とステップワゴンRP6系を画像で比較。3列目を使う日、荷室、e-POWERとe:HEVを分ける。', image: '/images/cars/serena/gen6-2022.webp', models: [{ name: 'セレナC28（2022年発売期）', url: '/cars/serena.html' }, { name: 'ステップワゴン6代目 AIR（2022年）', url: '/cars/stepwgn.html' }] },
  'delica-d5-2019-noah90-family.html': { name: 'デリカD:5とノア90系｜3列・荷室・駐車場で選ぶ', title: 'デリカD:5とノア90系｜3列・荷室・駐車場で選ぶ | CarVista', description: '2019年改良型デリカD:5と2022年ノア90系の代表画像を比較。用途、後席の乗降と荷室、動力方式を分けて確認。', image: '/images/cars/delica-d5/gen2-2019.webp', models: [{ name: 'デリカD:5 2019年大幅改良型', url: '/cars/delica-d5.html' }, { name: 'ノア90系（2022年）', url: '/cars/noah.html' }] },
  'hustler-mr92s-n-one-jg3-use.html': { name: 'ハスラーMR92SとN-ONE JG3｜軽自動車の使い方を画像で比較', title: 'ハスラーMR92SとN-ONE JG3｜軽自動車の使い方を画像で比較 | CarVista', description: 'ハスラー2代目とN-ONE 2代目を代表画像で比較。後席、荷物、外装の違いと、2026年改良画像の注意点を整理。', image: '/images/cars/hustler/mr92s-2026-hybrid-x-ff-v1.webp', models: [{ name: 'ハスラー2代目 HYBRID X（2026年改良期）', url: '/cars/hustler.html' }, { name: 'N-ONE 2代目 Original（2020年発売期）', url: '/cars/n-one.html' }] },
  'rav4-50-cx5-kf-suv-use.html': { name: 'RAV4 50系とCX-5 KF系｜外観と荷室でSUVを比較', title: 'RAV4 50系とCX-5 KF系｜外観と荷室でSUVを比較 | CarVista', description: '2019年RAV4 HYBRID GとCX-5 KF系SPORTS APPEARANCEの代表画像を比較。年式・グレードを分けて後席と荷室を確認。', image: '/images/cars/rav4/axah54-2019-hybrid-g.webp', models: [{ name: 'RAV4 50系 HYBRID G（2019年）', url: '/cars/rav4.html' }, { name: 'CX-5 KF系 SPORTS APPEARANCE（後年仕様）', url: '/cars/cx-5.html' }] },
  'forester-sl-harrier80-family-suv.html': { name: 'フォレスターSLとハリアー80系｜家族のSUVを外観・荷室で比べる', title: 'フォレスターSLとハリアー80系｜家族のSUVを外観・荷室で比べる | CarVista', description: '2025年フォレスターSLと2020年ハリアー80系を画像とメーカー資料で比較。AWD、荷室、乗降を同じ条件で確認します。', image: '/images/cars/forester/forester-current-studio-v1.webp', models: [{ name: 'フォレスター6代目', url: '/cars/forester.html' }, { name: 'ハリアー80系', url: '/cars/harrier.html' }] },
  'cx5-kf-harrier80-exterior.html': { name: 'CX-5 KFとハリアー80系｜外観・荷室・動力の選び方', title: 'CX-5 KFとハリアー80系｜外観・荷室・動力の選び方 | CarVista', description: 'CX-5 KF系とハリアー80系の外観を比較。発売年・装備やガソリン／ディーゼルの条件を混同せず、候補車の荷室で確かめます。', image: '/images/cars/cx-5/kf5p-sports-appearance.webp', models: [{ name: 'CX-5 KF系', url: '/cars/cx-5.html' }, { name: 'ハリアー80系', url: '/cars/harrier.html' }] },
  'nbox-jf5-roox-b45a-family.html': { name: 'N-BOX JF5とルークスB45A｜軽スーパーハイトの比較', title: 'N-BOX JF5とルークスB45A｜軽スーパーハイトの比較 | CarVista', description: '2023年型N-BOX標準車と2023年型ルークス ハイウェイスターの外観と乗降を比較。グレード差を混同せず確認。', image: '/images/cars/n-box/gen3-2023.webp', models: [{ name: 'N-BOX JF5系・標準車', url: '/cars/n-box.html' }, { name: 'ルークスB45A・ハイウェイスター', url: '/cars/roox.html' }] },
  'delica-mini-spacia-mk94-door-use.html': { name: 'デリカミニとスペーシア3代目｜後席ドアと荷室の比較', title: 'デリカミニとスペーシア3代目｜後席ドアと荷室の比較 | CarVista', description: '2023年型デリカミニT Premiumと3代目スペーシアの外観・乗降を比較。異なるグレードを明示して荷室と駐車場で試す。', image: '/images/cars/delica-mini/b38a-2023-t-premium.webp', models: [{ name: 'デリカミニ 2023年型 T Premium', url: '/cars/delica-mini.html' }, { name: 'スペーシア3代目・標準車', url: '/cars/spacia.html' }] },
  'prius60-corolla-cross-family-choice.html': { name: 'プリウス60系とカローラクロス｜後席・荷物・用途で選ぶ', title: 'プリウス60系とカローラクロス｜後席・荷物・用途で選ぶ | CarVista', description: '2023年プリウス60系とカローラクロスの制作画像で外観を比較。後席、荷室、駐車枠、年次別グレードを確認する。', image: '/images/cars/prius/gen5-2023-mxwh60.png', models: [{ name: 'プリウス60系 2023年型', url: '/cars/prius.html' }, { name: 'カローラクロス 2023年型 HYBRID Z', url: '/cars/corolla-cross.html' }] },
  'hustler-2014-vs-2026-exterior.html': {
    name: 'ハスラー初代と2代目改良型の外観',
    title: `ハスラー初代と2026年型の違い｜丸い灯火とボディ形状 | ${SITE_NAME}`,
    description: '初代MR31Sと2代目MR92Sの代表外観を比較。2020年の世代交代と2026年の改良を分けて、丸い灯火・ボディ・グリルを確認。',
    image: '/images/cars/hustler/mr92s-2026-hybrid-x-ff-v1.webp',
    models: [{ name: 'ハスラー初代・2代目', url: '/cars/hustler.html' }],
  },
  'move-2014-vs-2025-sliding-door.html': {
    name: 'ムーヴ6代目と7代目のドア・外観',
    title: `ムーヴ2014年型と2025年型｜後席ドアと外観の違い | ${SITE_NAME}`,
    description: '6代目LA150Sと7代目LA850Sの標準Xを比較。ヒンジドアからスライドドアへの変化と購入時の確認を公式資料に基づいて整理。',
    image: '/images/cars/move/la850s-2025-x-ff-v1.webp',
    models: [{ name: 'ムーヴ6代目・7代目', url: '/cars/move.html' }],
  },
  'vitz-130-vs-yaris-210-exterior.html': {
    name: 'ヴィッツ130系とヤリス210系の外観',
    title: `ヴィッツ130系とヤリス210系の違い｜名前と顔の変化 | ${SITE_NAME}`,
    description: '2010年発売ヴィッツ130系と2020年発売ヤリス210系の代表画像を比較。国内車名変更とモデルチェンジ、2014年・2017年改良を分離。',
    image: '/images/cars/yaris/mxph10-2020-hybrid-g-ff-v1.png',
    models: [{ name: 'ヴィッツ130系とヤリス210系', url: '/cars/yaris.html' }],
  },
  'aqua-2011-vs-2021-exterior.html': {
    name: 'アクア初代と2代目の外観',
    title: `アクア初代NHP10と2代目MXPKの違い｜外観を比較 | ${SITE_NAME}`,
    description: '2011年発売の初代Sと2021年発売の2代目Zを画像で比較。2014年・2017年の初代内改良と世代差を分けて解説。',
    image: '/images/cars/aqua/mxpk11-2021-z-ff-v1.png',
    models: [{ name: 'アクア初代・2代目', url: '/cars/aqua.html' }],
  },
  'spacia-2013-vs-2023-standard.html': {
    name: 'スペーシア初代と3代目の標準車比較',
    title: `スペーシア初代と3代目｜標準車の外観・後席の違い | ${SITE_NAME}`,
    description: '2013年の初代MK32Sと2023年の3代目MK94Sを標準車で比較。カスタムを混ぜず、顔つきと後席の使い方を整理。',
    image: '/images/cars/spacia/gen3-2023.webp',
    models: [{ name: 'スペーシア初代・3代目', url: '/cars/spacia.html' }],
  },
  'choose-two-vehicles.html': {
    name: '車種・グレード比較と保有費試算',
    title: `車種・グレード比較｜燃費・サイズ・保有費を最大3台で試算 | ${SITE_NAME}`,
    description: '確認済みのグレードを最大3台選び、同じ走行距離・燃料単価で燃料費と3・5・7・10年の保有費を比較。購入・維持・売却は見積条件を入力。世代別の画像・型式や駐車条件も確認できます。',
    image: '/images/cars/voxy/gen4-2022.webp',
    models: [{ name: 'CarVista掲載車種', url: '/' }],
  },
  'n-box-2023-vs-2026.html': {
    name: 'N-BOX 2023年型と2026年改良型の外観',
    title: `N-BOX 2023年型と2026年改良型｜標準車・Customの違い | ${SITE_NAME}`,
    description: '3代目N-BOXの2023年発売時と2026年改良を比較。標準車とCustomを混同せず、公式写真と候補車で外観・装備を照合。',
    // 2026 artwork does not depict the official 2026 standard front accurately.
    // Keep this guide's representative image at the 2023 launch condition.
    image: '/images/cars/n-box/gen3-2023.webp',
    models: [{ name: 'N-BOX 3代目', url: '/cars/n-box.html' }],
  },
  'voxy90-serena-c28-family-compare.html': {
    name: 'ヴォクシー90系とセレナC28の家族向け比較',
    title: `ヴォクシー90系とセレナC28｜外観・座席・荷室の違い | ${SITE_NAME}`,
    description: '同じ2022年世代のヴォクシー90系とセレナC28を制作画像と公式資料で比較。家族の乗降、3列目、荷室の確認順。',
    image: '/images/cars/voxy/gen4-2022.webp',
    models: [{ name: 'ヴォクシー90系', url: '/cars/voxy.html' }, { name: 'セレナC28', url: '/cars/serena.html' }],
  },
  'sienta10-voxy90-size-seats.html': {
    name: 'シエンタ10系とヴォクシー90系のサイズと座席',
    title: `シエンタ10系とヴォクシー90系｜サイズ・7人乗り・荷室 | ${SITE_NAME}`,
    description: 'シエンタ10系とヴォクシー90系の代表仕様の全長・全幅を公式値で比較。家族の座席と荷室、駐車場での確認手順。',
    image: '/images/cars/sienta/gen3-2022.webp',
    models: [{ name: 'シエンタ10系', url: '/cars/sienta.html' }, { name: 'ヴォクシー90系', url: '/cars/voxy.html' }],
  },
  'harrier80-rav4-50-use-compare.html': {
    name: 'ハリアー80系とRAV4 50系の用途別比較',
    title: `ハリアー80系とRAV4 50系｜外観・荷室・使い勝手 | ${SITE_NAME}`,
    description: '2020年ハリアーと2019年RAV4を公式資料で比較。顔、側面、後席と荷室の使い勝手、駆動方式を候補車で確認。',
    image: '/favicon.png',
    models: [{ name: 'ハリアー80系', url: '/cars/harrier.html' }, { name: 'RAV4 50系', url: '/cars/rav4.html' }],
  },
  'freed2024-stepwgn2022-size-seats.html': {
    name: 'フリードとステップワゴンのサイズと座席',
    title: `フリード2024年型とステップワゴン2022年型｜サイズ・3列目 | ${SITE_NAME}`,
    description: 'ホンダのコンパクトとMクラスのミニバンを、代表仕様の寸法、7・8人乗り、3列目と荷室の使い方で比較。',
    image: '/images/cars/freed/gen3-2024.webp',
    models: [{ name: 'フリード3代目', url: '/cars/freed.html' }, { name: 'ステップワゴン6代目', url: '/cars/stepwgn.html' }],
  },
  'sienta-170-funbase-used-check.html': {
    name: 'シエンタ170系FUNBASEと3列仕様の確認',
    title: `シエンタ170系FUNBASE中古車｜5人乗りと3列の違い | ${SITE_NAME}`,
    description: '2018年改良シエンタの2列5人乗りFUNBASEと3列6・7人乗りを区別。荷室、乗降、年次装備を購入候補車で確認。',
    image: '/images/cars/sienta/gen2-2015.webp',
    models: [{ name: 'シエンタ170系', url: '/cars/sienta.html' }],
  },
  'stepwgn-rp-family-used-check.html': {
    name: 'ステップワゴンRP系の家族向け中古車確認',
    title: `ステップワゴンRP系中古車｜2017年改良と後席・荷室 | ${SITE_NAME}`,
    description: '5代目ステップワゴンRP系の標準車とSPADA、2017年改良、後席とわくわくゲートの動作を現車で確かめる。',
    image: '/images/cars/stepwgn/gen5-2015.webp',
    models: [{ name: 'ステップワゴン5代目', url: '/cars/stepwgn.html' }],
  },
  'n-box-jf5-used-check.html': {
    name: 'N-BOX 3代目JF5/JF6の中古車確認',
    title: `N-BOX JF5/JF6中古車｜標準車・Customと年次装備 | ${SITE_NAME}`,
    description: '2023年発売の3代目N-BOXについて、標準車・Custom、2024年JOY、2026年改良を分け、後席と装備を現車で確認。',
    image: '/images/cars/n-box/gen3-2023.webp',
    models: [{ name: 'N-BOX JF5/JF6', url: '/cars/n-box.html' }],
  },
  'spacia-mk94s-family-used-check.html': {
    name: 'スペーシアMK94Sの家族向け中古車確認',
    title: `スペーシアMK94S中古車｜後席フラップと荷室を確認 | ${SITE_NAME}`,
    description: '2023年発売の3代目スペーシアを2代目MK53Sと分け、マルチユースフラップ、スライドドア、荷室と装備を実車で確認。',
    image: '/images/cars/spacia/gen3-2023.webp',
    models: [{ name: 'スペーシア3代目', url: '/cars/spacia.html' }],
  },
  'voxy-90-grade-seats-check.html': {
    name: 'ヴォクシー90系S-G・S-Zの座席と装備確認',
    title: `ヴォクシー90系S-G・S-Z｜7人・8人乗りと装備 | ${SITE_NAME}`,
    description: '2022年発売時のヴォクシーS-G・S-Zの代表仕様を基に、7人・8人乗りとグレード・オプションを候補車で確認する手順。',
    image: '/images/cars/voxy/gen4-2022.webp',
    models: [{ name: 'ヴォクシー90系', url: '/cars/voxy.html' }],
  },
  'sienta-freed-family-compare.html': {
    name: 'シエンタ10系とフリード3代目の家族向け比較',
    title: `シエンタとフリード｜5・6・7人乗りと荷室の選び方 | ${SITE_NAME}`,
    description: 'シエンタ10系と2024年型フリードを、座席の列数・通路・荷室・チャイルドシートの使い方から比較。候補車の定員と装備は実車で確認。',
    image: '/images/cars/sienta/gen3-2022.webp',
    models: [{ name: 'シエンタ10系', url: '/cars/sienta.html' }, { name: 'フリード3代目', url: '/cars/freed.html' }],
  },
  'roomy-solio-family-compare.html': {
    name: 'ルーミーとソリオの家族向け中古車比較',
    title: `ルーミーとソリオの中古車比較｜後席・荷室・装備 | ${SITE_NAME}`,
    description: '2020年改良ルーミーと2020年発売の4代目ソリオを、後席・荷室・左右スライドドアと中古車の総額で比べる手順。',
    image: '/images/cars/roomy/m900a-2026-custom-gt-ff-v1.webp',
    models: [{ name: 'ルーミー', url: '/cars/roomy.html' }, { name: 'ソリオ', url: '/cars/solio.html' }],
  },
  'n-box-jf3-used-check.html': {
    name: 'N-BOX 2代目JF3/JF4の中古車確認',
    title: `N-BOX JF3/JF4中古車｜2020年改良と後席を確認 | ${SITE_NAME}`,
    description: '2代目N-BOX JF3/JF4の2017年発売と2020年改良を分け、標準車とCustom、後席・安全装備を個体ごとに確かめる。',
    image: '/images/cars/n-box/gen2-2017.webp',
    models: [{ name: 'N-BOX JF3/JF4', url: '/cars/n-box.html' }],
  },
  'serena-c28-seats-check.html': {
    name: 'セレナC28の座席とe-POWER確認',
    title: `セレナC28中古車｜8人乗り・LUXIONと座席の確認 | ${SITE_NAME}`,
    description: 'C28セレナの8人乗りとe-POWER LUXIONを混同せず、座席、3列目の移動、運転支援と見積もりを候補車ごとに照合。',
    image: '/images/cars/serena/gen6-2022.webp',
    models: [{ name: 'セレナC28', url: '/cars/serena.html' }],
  },
  'voxy80-serena-c27-family-compare.html': {
    name: 'ヴォクシー80系とセレナC27の中古車比較',
    title: `ヴォクシー80系とセレナC27｜家族の中古車選び | ${SITE_NAME}`,
    description: 'ヴォクシー80系とセレナC27を、7・8人乗り、後席、動力の違い、保証と支払総額を同じ条件で比較。',
    image: '/images/cars/voxy/gen3-2014.webp',
    models: [{ name: 'ヴォクシー80系', url: '/cars/voxy.html' }, { name: 'セレナC27', url: '/cars/serena.html' }],
  },
  'n-box-jf1-used-check.html': {
    name: 'N-BOX初代JF1・JF2の中古車確認',
    title: `N-BOX JF1・JF2中古車｜2015年改良と後席の確認 | ${SITE_NAME}`,
    description: 'Honda公式資料を基に初代N-BOXの2015年改良、標準車とCustom、後席・スライドドア、保証と支払総額を候補車ごとに確認。',
    image: '/images/cars/n-box/gen1-2011.webp',
    models: [{ name: 'N-BOX初代の現車確認', url: '/n-box-jf1-used-check.html' }],
  },
  'serena-c27-powertrain-used-check.html': {
    name: 'セレナC27中古車の動力と装備確認',
    title: `セレナC27中古車｜e-POWER・ガソリンと2019年改良 | ${SITE_NAME}`,
    description: '日産の2016年発売、2018年e-POWER追加、2019年改良資料を基に、C27の動力方式、運転支援、座席と保証を現車で照合。',
    image: '/images/cars/serena/gen5-2016.webp',
    models: [{ name: 'セレナC27の現車確認', url: '/serena-c27-powertrain-used-check.html' }],
  },
  'sienta-10-seats-used-check.html': {
    name: 'シエンタ10系中古車の座席確認',
    title: `シエンタ10系中古車｜5人乗り・7人乗りと荷室 | ${SITE_NAME}`,
    description: 'トヨタ2022年発売と2024年改良資料を基に、シエンタ10系の5人・7人乗り、荷室、駆動、装備と総額を候補車で確認。',
    image: '/images/cars/sienta/gen3-2022.webp',
    models: [{ name: 'シエンタ10系の座席・荷室', url: '/sienta-10-seats-used-check.html' }],
  },
  'freed-gb5-used-check.html': {
    name: 'フリードGB5・GB6系の中古車確認',
    title: `フリードGB5・GB6中古車｜3列とFREED+、2019年改良 | ${SITE_NAME}`,
    description: 'Honda2016年発売・2019年改良資料を基に、2代目FREEDとFREED+の列数、CROSSTAR、駆動と後席を現車で確認。',
    image: '/images/cars/freed/gen2-2016.webp',
    models: [{ name: '2代目フリードの現車確認', url: '/freed-gb5-used-check.html' }],
  },
  'noah-70-used-check.html': {
    name: 'ノア70系の中古車確認',
    title: `ノア70系中古車｜80系との違いと座席・維持費 | ${SITE_NAME}`,
    description: 'トヨタ2007年・2014年発売資料を基に、ノア70系の型式、Siと標準車、座席、整備記録と支払総額を80系と比較。',
    image: null,
    models: [{ name: 'ノア70系の現車確認', url: '/noah-70-used-check.html' }],
  },
  'voxy-80-used-check.html': {
    name: 'ヴォクシー80系の中古車確認',
    title: `ヴォクシー80系の中古車確認｜前期・後期と装備 | ${SITE_NAME}`,
    description: 'トヨタ公式の2014年発売・2017年改良資料を基に、80系ヴォクシーの外観、型式、7・8人乗りと室内装備を中古車ごとに確認する順番を整理。',
    image: '/images/cars/voxy/gen3-2014.webp',
    models: [{ name: 'ヴォクシー80系中古車の確認', url: '/voxy-80-used-check.html' }],
  },
  'noah-voxy-80-used-compare.html': {
    name: 'ノア80系・ヴォクシー80系の中古車比較',
    title: `ノア80系とヴォクシー80系の中古車比較｜見積もり・装備 | ${SITE_NAME}`,
    description: 'トヨタの2014年発売・2017年改良資料を基に、ノア80系とヴォクシー80系の年式、座席、装備と2台の見積もり差額を同条件で確認。',
    image: '/images/og/voxy-noah.webp',
    models: [{ name: 'ノア80系', url: '/cars/noah.html' }, { name: 'ヴォクシー80系', url: '/cars/voxy.html' }],
  },
  'spacia-mk53s-used-check.html': {
    name: 'スペーシアMK53Sの中古車確認',
    title: `スペーシアMK53S中古車確認｜標準車・カスタムと装備 | ${SITE_NAME}`,
    description: 'スズキ公式の2017年全面改良資料を基に、2代目MK53Sの標準車とカスタム、電動スライドドア、安全装備、後席を現車で確かめる手順。',
    image: '/images/cars/spacia/gen2-2017.webp',
    models: [{ name: 'スペーシアMK53Sの現車確認', url: '/spacia-mk53s-used-check.html' }],
  },
  'prius-30-50-used-check.html': {
    name: 'プリウス30系・50系の中古車確認',
    title: `プリウス30系・50系の中古車確認｜改良年と装備 | ${SITE_NAME}`,
    description: 'トヨタ公式の2009年・2015年発売資料を基に30系と50系の世代、2011年・2018年の改良境界、駆動と装備、保証と総額の確認順を整理。',
    image: '/images/cars/prius/gen4-2015-zvw51-pre-facelift.png',
    models: [{ name: 'プリウス30系・50系中古車の確認', url: '/prius-30-50-used-check.html' }],
  },
  'noah-80-used-check.html': {
    name: 'ノア80系の中古車・2017年改良前後の確認',
    title: `ノア80系の中古車確認｜2017年改良前後・座席と装備 | ${SITE_NAME}`,
    description: 'トヨタ公式の2014年発売・2017年改良資料を基に、ノア80系の外観、定員、後席装備と中古車の現車確認を整理。前後期だけで装備を断定しない。',
    image: '/images/cars/noah/gen3-2014.webp',
    models: [{ name: 'ノア80系・2017年改良前後の現車確認', url: '/noah-80-used-check.html' }],
  },
  'solio-family-used-check.html': {
    name: 'ソリオMA36S・MA37Sの家族向け中古車確認',
    title: `ソリオMA36S・MA37S中古車確認｜荷室と後席 | ${SITE_NAME}`,
    description: 'スズキ公式資料を基に、ソリオ3代目と4代目の荷室、スライドドア、安全装備を実車で比べる確認順を紹介。型式と年次装備を別に照合。',
    image: '/images/cars/solio/gen4-2020.webp',
    models: [{ name: 'ソリオMA36S・MA37Sの現車確認', url: '/solio-family-used-check.html' }],
  },
  'freed-2024-seats-used-check.html': {
    name: '2024年型フリードの5・6・7人乗り確認',
    title: `2024年型フリードの中古車確認｜AIR・CROSSTARの定員 | ${SITE_NAME}`,
    description: 'Hondaの2024年発売資料に基づき、3代目フリードのAIR、AIR EX、CROSSTARの5・6・7人乗りと2列・3列の実車確認を整理。',
    image: '/images/cars/freed/gen3-2024.webp',
    models: [{ name: '2024年型フリードの定員と座席', url: '/freed-2024-seats-used-check.html' }],
  },
  'noah-80-90-model-codes.html': {
    name: 'ノア80系・90系の型式一覧',
    title: `ノア80系・90系の型式｜ZRR・ZWR・MZRAと駆動方式 | ${SITE_NAME}`,
    description: 'トヨタ公式諸元の2014年発売時と2023年11月版を基にノア80系・90系のガソリン、ハイブリッド、駆動方式を一覧化。中古車の確認順も掲載。',
    image: '/images/cars/noah/gen4-2022.webp',
    models: [
      { name: 'ノア80系ガソリン ZRR80・ZRR85', url: '/noah-80-90-model-codes.html#zrr80' },
      { name: 'ノア80系ハイブリッド ZWR80', url: '/noah-80-90-model-codes.html#zwr80' },
      { name: 'ノア90系ガソリン MZRA90・MZRA95', url: '/noah-80-90-model-codes.html#mzra90' },
      { name: 'ノア90系ハイブリッド ZWR90・ZWR95', url: '/noah-80-90-model-codes.html#zwr90' },
    ],
  },
  'solio-model-code-years.html': {
    name: 'ソリオ歴代の型式と代表サイズ',
    title: `ソリオMA15S・MA36S・MA37Sの型式とサイズ | ${SITE_NAME}`,
    description: 'スズキ公式歴代資料を使いソリオの代表型式、動力、全長・全幅を世代別に整理。MA26S・MA46S・MA27Sも含め、中古車の照合順を掲載。',
    image: '/images/cars/solio/gen4-2020.webp',
    models: [
      { name: 'ソリオ2代目 MA15S', url: '/solio-model-code-years.html#ma15s' },
      { name: 'ソリオ3代目 MA36S・MA26S・MA46S', url: '/solio-model-code-years.html#ma36s' },
      { name: 'ソリオ4代目 MA37S・MA27S', url: '/solio-model-code-years.html#ma37s' },
    ],
  },
  'noah-voxy-90-used-check.html': {
    name: 'ノア・ヴォクシー90系中古車の座席・装備確認',
    title: `ノア・ヴォクシー90系の中古車確認｜7人・8人乗りと装備 | ${SITE_NAME}`,
    description: 'トヨタ公式の発売資料と諸元を基に、ノア・ヴォクシー90系で定員、2列目、駆動、スライドドア、ステップを候補車ごとに確かめる順序を整理。',
    image: '/images/cars/noah/gen4-2022.webp',
    models: [
      { name: '7人乗り・8人乗りのシート確認', url: '/noah-voxy-90-used-check.html' },
    ],
  },
  'voxy-80-90-model-codes.html': {
    name: 'ヴォクシー80系・90系の型式一覧',
    title: `ヴォクシー80系・90系の型式｜ZRR・ZWR・MZRAと駆動方式 | ${SITE_NAME}`,
    description: 'トヨタ公式主要諸元を基に80系と90系の代表型式を動力・駆動方式別に整理。中古車の車検証、改良時期、装備を確認する順序も掲載。',
    image: '/images/cars/voxy/gen4-2022.webp',
    models: [
      { name: 'ヴォクシー80系ガソリン ZRR80・ZRR85', url: '/voxy-80-90-model-codes.html#zrr80' },
      { name: 'ヴォクシー80系ハイブリッド ZWR80', url: '/voxy-80-90-model-codes.html#zwr80' },
      { name: 'ヴォクシー90系ガソリン MZRA90・MZRA95', url: '/voxy-80-90-model-codes.html#mzra90' },
      { name: 'ヴォクシー90系ハイブリッド ZWR90・ZWR95', url: '/voxy-80-90-model-codes.html#zwr90' },
    ],
  },
  'freed-model-code-years.html': {
    name: 'フリードの型式・年式一覧',
    title: `フリードの型式一覧｜GB3・GB5・GT1からGT8まで | ${SITE_NAME}`,
    description: 'Honda公式主要諸元に基づき、フリード初代GB3／GP3、2代目GB5〜GB8、3代目GT1〜GT8の動力・駆動方式と中古車の確認順を整理。',
    image: '/images/cars/freed/gen3-2024.webp',
    models: [
      { name: 'フリード初代 GB3・GB4・GP3', url: '/freed-model-code-years.html#gb3' },
      { name: 'フリード2代目 GB5〜GB8', url: '/freed-model-code-years.html#gb5' },
      { name: 'フリード3代目 GT1〜GT8', url: '/freed-model-code-years.html#gt1' },
    ],
  },
  'n-box-model-code-years.html': {
    name: 'N-BOXの型式・年式一覧',
    title: `N-BOXの型式・年式一覧｜JF1・JF3・JF5と駆動方式 | ${SITE_NAME}`,
    description: 'N-BOX初代から3代目のJF1〜JF6をHonda年式別主要諸元で照合。FF・4WDと発売時期、型式だけで分からない改良・グレードの確認順を整理。',
    image: '/images/cars/n-box/gen3-2023.webp',
    models: [
      { name: 'N-BOX初代 JF1・JF2', url: '/n-box-model-code-years.html#jf1' },
      { name: 'N-BOX 2代目 JF3・JF4', url: '/n-box-model-code-years.html#jf3' },
      { name: 'N-BOX 3代目 JF5・JF6', url: '/n-box-model-code-years.html#jf5' },
    ],
  },
  'sienta-10-model-codes.html': {
    name: 'シエンタ10系の型式と駆動方式',
    title: `シエンタ10系 MXPC10G・MXPL10G・MXPL15Gの違い | ${SITE_NAME}`,
    description: '3代目シエンタ2022年発売時の型式をトヨタ公式主要諸元表で比較。ガソリン・ハイブリッド・E-Four、5人／7人乗り、中古車の確認順を整理。',
    image: '/images/cars/sienta/gen3-2022.webp',
    models: [
      { name: 'シエンタ ガソリン2WD MXPC10G', url: '/sienta-10-model-codes.html#mxpc10g' },
      { name: 'シエンタ ハイブリッド2WD MXPL10G', url: '/sienta-10-model-codes.html#mxpl10g' },
      { name: 'シエンタ ハイブリッドE-Four MXPL15G', url: '/sienta-10-model-codes.html#mxpl15g' },
    ],
  },
  'noah-60-vs-70.html': {
    name: 'ノア60系・70系の違い',
    title: `ノア60系と70系の違い｜型式・年式・中古車の確認順 | ${SITE_NAME}`,
    description: 'ノア初代60系と2代目70系を公式資料と既存画像で比較。AZRとZRRの型式、2004年・2010年の改良、中古車購入時の確認順を解説。',
    image: null,
    models: [
      { name: 'トヨタ ノア60系', url: '/noah-60-vs-70.html#noah60' },
      { name: 'トヨタ ノア70系', url: '/noah-60-vs-70.html#noah70' },
    ],
  },
  'spacia-model-code-years.html': {
    name: 'スペーシアの型式・年式一覧',
    title: `スペーシアの型式・年式一覧｜MK32S・MK42S・MK53S・MK94S | ${SITE_NAME}`,
    description: 'スペーシアの型式を発売時期と世代で整理。MK32SとMK42Sは初代、MK53Sは2代目、MK94Sは3代目。MK54Sのターボ仕様と中古車の確認順も解説。',
    image: '/images/cars/spacia/gen3-2023.webp',
    models: [
      { name: 'スズキ スペーシア MK32S', url: '/spacia-model-code-years.html#mk32s' },
      { name: 'スズキ スペーシア MK42S', url: '/spacia-model-code-years.html#mk42s' },
      { name: 'スズキ スペーシア MK53S', url: '/spacia-model-code-years.html#mk53s' },
      { name: 'スズキ スペーシア MK94S', url: '/spacia-model-code-years.html#mk94s' },
    ],
  },
  'e-sky-2026-spacia-mk94s-family-choice.html': { name: 'e SKYとスペーシア｜軽EVとスライドドア', title: 'e SKYとスペーシアの違い｜車高・後席・充電を比較 | CarVista', description: '2026年e SKY XとスペーシアHYBRID Xを同じ軽幅で比較。車高160mm差、後席ドア、充電と給油、駐車場の条件を公式資料で確認。', image: '/images/cars/e-sky/e-sky-2026-studio-v1.webp', models: [{ name: 'スズキ e SKY X', url: '/cars/e-sky.html' }, { name: 'スペーシア HYBRID X', url: '/cars/spacia.html' }] },
  'insight-ze1-ze2-seats-hybrid-used.html': { name: 'インサイトZE1とZE2｜2人・5人乗り', title: '初代インサイトZE1と2代目ZE2｜定員・型式・中古車比較 | CarVista', description: '1999年ZE1 5MT 2人と2009年ZE2 G 5人の公式諸元を比較。全長450mm差、IMA、10・15/JC08測定条件と購入時の確認を分ける。', image: '/favicon.ico', models: [{ name: 'インサイトZE1', url: '/cars/insight.html' }, { name: 'インサイトZE2', url: '/cars/insight.html' }] },
  'serena-c28-epower-2wd-e4orce-seven-eight.html': { name: 'セレナC28 2WDとe-4ORCE｜7人・8人', title: 'セレナC28 e-POWER 2WDとe-4ORCE｜7人・8人の違い | CarVista', description: '2024年追加e-4ORCE X 4WD 7人とe-POWER X 2WD 8人の条件を日産発表で区別。駆動・席数・燃料と購入個体の年式を確認。', image: '/images/cars/serena/gen6-2022.webp', models: [{ name: 'セレナe-POWER 2WD', url: '/cars/serena.html' }, { name: 'セレナe-4ORCE 4WD', url: '/cars/serena.html' }] },
  'cx5-km-2026-g-2wd-4wd-cost-parking.html': { name: 'CX-5 2026 GのFFと4WD｜駐車と費用', title: '2026年CX-5 Gの2WD・4WD｜駐車寸法と燃料費 | CarVista', description: '2026年5月版マツダ公式諸元表のGでFFと4WDを固定。全幅1860mm、70kg差、WLTC15.2対14.2km/Lと燃料費・駐車条件を確認。', image: '/favicon.ico', models: [{ name: 'CX-5 2026 G FF', url: '/cars/cx-5.html' }, { name: 'CX-5 2026 G 4WD', url: '/cars/cx-5.html' }] },
  'n-one-jg3-rs-cvt-6mt-safety-used.html': { name: 'N-ONE JG3 RSのCVT・6MTと安全機能', title: 'N-ONE JG3 RS CVTと6MT｜安全装備と中古車選び | CarVista', description: '2025年10月終了モデルRSのCVT/6MTを比較。Honda公式の重量、WLTC、誤発進抑制と渋滞追従の注記を2020年発売仕様と分ける。', image: '/favicon.ico', models: [{ name: 'N-ONE RS CVT', url: '/cars/n-one.html' }, { name: 'N-ONE RS 6MT', url: '/cars/n-one.html' }] },
  'cx5-km-2026-s-vs-g-liftgate-family.html': { name: 'CX-5 2026 SとGの荷室装備', title: '2026年CX-5 SとG｜電動リフトゲートと荷室 | CarVista', description: '2026年5月新型CX-5のS/Gを2WDで比較。同寸法・同WLTCながら電動リフトゲート、シート、重量が異なる。', image: '/favicon.ico', models: [{ name: 'CX-5 S 2WD', url: '/cars/cx-5.html' }, { name: 'CX-5 G 2WD', url: '/cars/cx-5.html' }] },
  'n-one-2025-rs-vs-premium-tourer-gear.html': { name: 'N-ONE 2025 RSとPremium Tourer', title: '2025年N-ONE RSとPremium Tourer｜6MTとCVT | CarVista', description: '2025年11月改良後のFFターボ2グレード。RS6MTとPremium Tourer CVTの価格104,500円差、内外装と年式境界を公式資料で確認。', image: '/favicon.ico', models: [{ name: 'N-ONE RS 6MT', url: '/cars/n-one.html' }, { name: 'N-ONE Premium Tourer CVT', url: '/cars/n-one.html' }] },
  'spacia-gear-2024-xz-vs-turbo-fuel-cost.html': { name: 'スペーシアギア XZとターボ', title: '2024年スペーシア ギア XZとターボ｜価格と燃費 | CarVista', description: '2024年発売のHYBRID XZ 2WDとXZターボ2WD。車両本体84,700円差、WLTC23.9対21.9km/Lと試乗・見積り条件を比較。', image: '/favicon.ico', models: [{ name: 'ギア HYBRID XZ 2WD', url: '/cars/spacia.html' }, { name: 'ギア HYBRID XZターボ 2WD', url: '/cars/spacia.html' }] },
  'roomy-tank-thor-justy.html': {
    name: 'ROOMY・TANK・THOR・JUSTY 4兄弟の違い',
    title: `ルーミー・タンク・トール・ジャスティの違い｜型式と見分け方 | ${SITE_NAME}`,
    description: 'ROOMY、TANK、THOR、JUSTYの兄弟関係と型式の違い、標準／カスタム、2020年改良、中古車での確認順を公式資料で解説します。',
    image: '/images/cars/roomy/top-card-front-right-v2.png',
    models: [
      { name: 'TOYOTA ROOMY', url: '/roomy-tank-thor-justy.html#roomy' },
      { name: 'TOYOTA TANK', url: '/roomy-tank-thor-justy.html#tank' },
      { name: 'DAIHATSU THOR', url: '/roomy-tank-thor-justy.html#thor' },
      { name: 'SUBARU JUSTY', url: '/roomy-tank-thor-justy.html#justy' },
    ],
  },
}

const TRUST_PAGES = {
  'editorial-policy.html': { title: `制作方針・免責事項 — ${SITE_NAME}`, description: `${SITE_NAME}が参考にしている情報源、自動車メーカーとの関係、画像の制作方針についてまとめています。` },
  'about.html': { title: `CarVistaについて — 運営・編集方針`, description: 'CarVistaの目的、編集で大切にしていること、比較画像の考え方を紹介します。' },
  'privacy.html': { title: `プライバシーポリシー — ${SITE_NAME}`, description: 'CarVistaのアクセス解析、広告Cookie、外部リンクに関する取り扱いを掲載しています。' },
  'contact.html': { title: `お問い合わせ — ${SITE_NAME}`, description: 'CarVistaの記事訂正、画像、サイト不具合、その他のお問い合わせ窓口です。' },
}

function buildTrustPageTags(filename) {
  const page = TRUST_PAGES[filename]
  const url = `${SITE_ORIGIN}/${filename}`
  const title = page.title
  const description = page.description
  const image = `${SITE_ORIGIN}/favicon.png`
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    description,
    url,
    isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: `${SITE_ORIGIN}/` },
  }
  const meta = (attrs) => ({ tag: 'meta', attrs, injectTo: 'head' })
  return [
    { tag: 'title', children: title, injectTo: 'head' },
    meta({ name: 'description', content: description }),
    { tag: 'link', attrs: { rel: 'canonical', href: url }, injectTo: 'head' },
    meta({ property: 'og:type', content: 'website' }),
    meta({ property: 'og:site_name', content: SITE_NAME }),
    meta({ property: 'og:title', content: title }),
    meta({ property: 'og:description', content: description }),
    meta({ property: 'og:url', content: url }),
    meta({ property: 'og:image', content: image }),
    meta({ name: 'twitter:card', content: 'summary' }),
    meta({ name: 'twitter:title', content: title }),
    meta({ name: 'twitter:description', content: description }),
    meta({ name: 'twitter:image', content: image }),
    { tag: 'script', attrs: { type: 'application/ld+json' }, children: JSON.stringify(jsonLd), injectTo: 'head' },
  ]
}

function buildEditorialGuideTags(filename) {
  const guide = EDITORIAL_GUIDES[filename]
  const url = `${SITE_ORIGIN}/${filename}`
  const image = `${SITE_ORIGIN}${guide.image || '/favicon.png'}`
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: guide.name,
    description: guide.description,
    url,
    image,
    author: { '@type': 'Organization', name: SITE_NAME, url: `${SITE_ORIGIN}/about.html` },
    publisher: { '@type': 'Organization', name: SITE_NAME, url: `${SITE_ORIGIN}/` },
    mainEntity: {
      '@type': 'ItemList',
      name: `${guide.name}の対象車`,
      itemListElement: guide.models.map((model, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        item: { '@type': 'Car', name: model.name, url: `${SITE_ORIGIN}${model.url}` },
      })),
    },
  }
  const breadcrumbJsonLd = buildComparisonBreadcrumbJsonLd(guide, url)
  const meta = (attrs) => ({ tag: 'meta', attrs, injectTo: 'head' })
  return [
    { tag: 'title', children: guide.title, injectTo: 'head' },
    meta({ name: 'description', content: guide.description }),
    { tag: 'link', attrs: { rel: 'canonical', href: url }, injectTo: 'head' },
    meta({ property: 'og:type', content: 'article' }),
    meta({ property: 'og:site_name', content: SITE_NAME }),
    meta({ property: 'og:title', content: guide.title }),
    meta({ property: 'og:description', content: guide.description }),
    meta({ property: 'og:url', content: url }),
    meta({ property: 'og:image', content: image }),
    meta({ name: 'twitter:card', content: 'summary_large_image' }),
    meta({ name: 'twitter:title', content: guide.title }),
    meta({ name: 'twitter:description', content: guide.description }),
    meta({ name: 'twitter:image', content: image }),
    { tag: 'script', attrs: { type: 'application/ld+json' }, children: JSON.stringify(jsonLd), injectTo: 'head' },
    { tag: 'script', attrs: { type: 'application/ld+json' }, children: JSON.stringify(breadcrumbJsonLd), injectTo: 'head' },
  ]
}

function buildComparisonJsonLd(comparison, url) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: comparison.name,
    description: comparison.description,
    url,
    image: `${SITE_ORIGIN}${comparison.image}`,
    isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: `${SITE_ORIGIN}/` },
    mainEntity: {
      '@type': 'ItemList',
      name: `${comparison.name}の比較対象`,
      itemListElement: comparison.models.map((model, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        item: { '@type': 'Car', name: model.name, url: `${SITE_ORIGIN}${model.url}` },
      })),
    },
  }
}

function buildComparisonBreadcrumbJsonLd(comparison, url) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: SITE_NAME, item: `${SITE_ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: comparison.name, item: url },
    ],
  }
}

function buildComparisonTags(filename) {
  const comparison = COMPARISON_PAGES[filename]
  const url = `${SITE_ORIGIN}/${filename}`
  const jsonLd = buildComparisonJsonLd(comparison, url)
  const breadcrumbJsonLd = buildComparisonBreadcrumbJsonLd(comparison, url)
  const meta = (attrs) => ({ tag: 'meta', attrs, injectTo: 'head' })
  return [
    { tag: 'title', children: comparison.title, injectTo: 'head' },
    meta({ name: 'description', content: comparison.description }),
    { tag: 'link', attrs: { rel: 'canonical', href: url }, injectTo: 'head' },
    meta({ property: 'og:type', content: 'website' }),
    meta({ property: 'og:site_name', content: SITE_NAME }),
    meta({ property: 'og:title', content: comparison.title }),
    meta({ property: 'og:description', content: comparison.description }),
    meta({ property: 'og:url', content: url }),
    meta({ property: 'og:image', content: `${SITE_ORIGIN}${comparison.image}` }),
    meta({ property: 'og:image:width', content: '1200' }),
    meta({ property: 'og:image:height', content: '630' }),
    meta({ name: 'twitter:card', content: 'summary_large_image' }),
    meta({ name: 'twitter:title', content: comparison.title }),
    meta({ name: 'twitter:description', content: comparison.description }),
    meta({ name: 'twitter:image', content: `${SITE_ORIGIN}${comparison.image}` }),
    { tag: 'script', attrs: { type: 'application/ld+json' }, children: JSON.stringify(jsonLd), injectTo: 'head' },
    { tag: 'script', attrs: { type: 'application/ld+json' }, children: JSON.stringify(breadcrumbJsonLd), injectTo: 'head' },
  ]
}

// Every vehicle page's <head> is just charset/viewport/theme-color in
// the HTML source -- title, description, canonical, OGP, Twitter card,
// and JSON-LD are all injected here from that vehicle's src/cars/<slug>.js
// (its `seo` field, plus heroImage/generations it already has for the
// page itself). index.html gets the same treatment via buildHomeTags,
// aggregating every vehicle instead of describing just one. Runs in
// both `vite` (dev) and `vite build`, so dev and production always
// show the same tags.
// Entry modules must be inserted before Vite processes HTML. The later SEO
// pass owns only the inert placement and disclosure, not a raw source URL.
function managedReferralEntryPlugin() {
  return {
    name: 'carvista-managed-referral-entry',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const filename = ctx.filename.split(/[\\/]/).pop()
        if (!EDITORIAL_GUIDES[filename]) return html
        const pagePath = '/' + filename
        if (!vehicleDecisionHtml(undefined, { pagePath }) && !managedAffiliatePlaceholder(pagePath, { pageKind: 'guide' })) return html
        if (!html.includes('</body>') || html.includes('/src/purchase-referral.js')) throw new Error('Unexpected managed entry: ' + filename)
        return html.replace('</body>', '<script type="module" src="/src/purchase-referral.js"></script></body>')
      },
    },
  }
}

function seoInjectPlugin() {
  return {
    name: 'car-evolution-seo-inject',
    async transformIndexHtml(html, ctx) {
      // The retained favicon.ico bytes have an invalid ICO directory entry.
      // Keep the approved binary untouched and direct every built page to the
      // separately approved PNG until a replacement image is reviewed.
      html = html.replaceAll('/favicon.ico', '/favicon.png')
      const filename = ctx.filename.split(/[\\/]/).pop()
      const mobileNavigation = `<header class="mobile-site-header" data-mobile-site-header aria-hidden="true"><a class="mobile-site-logo" href="/" aria-label="CarVista ホームへ">CarVista</a><a class="mobile-home-link" href="/" aria-label="ホームへ"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m3 11 9-8 9 8v9a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/></svg><span>ホーム</span></a></header><button class="mobile-scroll-top" type="button" data-scroll-top aria-label="ページ先頭へ" aria-hidden="true"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m6 10 6-6 6 6M12 4v16"/></svg></button>`
      if (!html.includes('data-mobile-site-header')) html = html.replace('</body>', `${mobileNavigation}</body>`)
      // Retain inert ownership metadata; do not load advertising JavaScript.
      const withAdSenseVerification = (tags) => [
        ...tags.map(tag => typeof tag.attrs?.content === 'string' && tag.attrs.content.endsWith('/favicon.ico')
          ? { ...tag, attrs: { ...tag.attrs, content: `${SITE_ORIGIN}/favicon.png` } }
          : tag),
        {
          tag: 'style',
          children: mobileNavigationCss,
          injectTo: 'head',
        },
        {
          tag: 'style',
          children: designSystemCss,
          injectTo: 'head',
        },
        {
          tag: 'script',
          children: mobileNavigationJs,
          injectTo: 'head',
        },
        {
          tag: 'meta',
          attrs: {
            name: 'google-adsense-account',
            content: 'ca-pub-7907331904833321',
          },
          injectTo: 'head',
        },
      ]

      if (filename === 'index.html') {
        const cars = await loadAllCars()
        return { html: html
          .replace('<p class="all-cars-count" id="all-cars-count"></p>', `<p class="all-cars-count" id="all-cars-count">全${homeCatalog(cars).length}車種 ›</p>`)
          .replace('<div class="maker-groups" id="maker-groups"></div>', `<div class="maker-groups" id="maker-groups">${homeCarsHtml(cars, roadmap)}</div>`)
          .replace('<div class="model-directory" id="model-directory"></div>', `<div class="model-directory" id="model-directory">${modelDirectoryHtml(cars)}</div>`)
          .replace('<div id="auto-comparison-links"></div>', `<div id="auto-comparison-links">${homeComparisonLinksHtml()}</div>`), tags: withAdSenseVerification(buildHomeTags(cars)) }
      }

      if (TRUST_PAGES[filename]) {
        return { html, tags: withAdSenseVerification(buildTrustPageTags(filename)) }
      }

      if (EDITORIAL_GUIDES[filename]) {
        const pagePath = `/${filename}`
        const decision = vehicleDecisionHtml(undefined, { pagePath }) || managedAffiliatePlaceholder(pagePath, { pageKind: 'guide' })
        if (decision) {
          if (!html.includes('</main>') || html.includes('data-referral="usedCarSearch"') || html.includes('data-managed-affiliate-root')) throw new Error(`Unexpected purchase placement in ${filename}`)
          html = affiliatePageNotice(html.replace('</main>', `${decision}</main>`))
        }
        return { html, tags: withAdSenseVerification(buildEditorialGuideTags(filename)) }
      }

      if (COMPARISON_PAGES[filename]) {
        const comparisonDataPath = resolve(root, 'src/data/comparisons', filename.replace(/\.html$/, '.js'))
        const comparisonData = existsSync(comparisonDataPath)
          ? (await import(`${pathToFileURL(comparisonDataPath).href}?t=${Date.now()}`)).default
          : null
        const cars = comparisonData ? [] : await loadAllCars()
        let body = comparisonData ? generationComparisonHtml(comparisonData) : standaloneEntryHtml(filename, cars)
        if (!body) body = genericComparisonHtml(genericComparisonData(filename, cars))
        if (!body) throw new Error(`Static rendering is required for published comparison page: ${filename}`)
        // Published comparison HTML is prerendered, so its runtime renderer
        // deliberately skips the markup insertion. Add the approved creative
        // during build for the small, explicit valuation allowlist instead.
        const decision = vehicleDecisionHtml(undefined, { pagePath: `/${filename}` })
        if (decision) {
          const marker = '<a class="comparison-more"'
          if (!body.includes(marker) || body.includes('data-vehicle-intent="valuation"')) throw new Error(`Unexpected referral placement in ${filename}`)
          body = body.replace(marker, `${decision}${marker}`)
        }
        const rendered = injectStaticFallback(decision ? affiliatePageNotice(html) : html, body)
        const preserveReferral = ['voxy-80-zenki-kouki.html', 'tanto-la600s-vs-la650s.html'].includes(filename)
        return {
          html: comparisonData || preserveReferral
            ? rendered.replace(/<main id="([^"]+)">/, '<main id="$1" data-prerendered="true">') : rendered,
          tags: withAdSenseVerification(buildComparisonTags(filename)),
        }
      }

      const slug = filename.replace(/\.html$/, '')
      const dataPath = resolve(root, 'src/cars', `${slug}.js`)
      if (!existsSync(dataPath)) return html

      // cache-bust so `vite` (dev) picks up edits to the data file on reload
      const mod = await import(`${pathToFileURL(dataPath).href}?t=${Date.now()}`)
      const car = mod.default
      const path = `/cars/${slug}.html`
      const url = `${SITE_ORIGIN}${path}`
      const image = `${SITE_ORIGIN}${car.heroImage || '/favicon.png'}`
      const jsonLd = buildJsonLd(car.brand, car.vehicleName, car.generations)
      const breadcrumbJsonLd = buildBreadcrumbJsonLd(car, slug)

      const meta = (attrs) => ({ tag: 'meta', attrs, injectTo: 'head' })
      const tags = [
        { tag: 'title', children: car.seo.title, injectTo: 'head' },
        meta({ name: 'description', content: car.seo.description }),
        { tag: 'link', attrs: { rel: 'canonical', href: url }, injectTo: 'head' },
        // Hero is this page's LCP element (see car-page.js's renderHero,
        // which also sets fetchPriority='high' on the <img> itself once
        // JS runs) -- this preload hint lets the browser start the
        // request as soon as it parses <head>, before it even reaches
        // the <img> tag in <body>.
        ...(car.heroImage ? [{ tag: 'link', attrs: { rel: 'preload', as: 'image', href: car.heroImage, fetchpriority: 'high' }, injectTo: 'head' }] : []),
        meta({ property: 'og:type', content: 'website' }),
        meta({ property: 'og:site_name', content: SITE_NAME }),
        meta({ property: 'og:title', content: car.seo.title }),
        meta({ property: 'og:description', content: car.seo.description }),
        meta({ property: 'og:url', content: url }),
        meta({ property: 'og:image', content: image }),
        meta({ name: 'twitter:card', content: car.heroImage ? 'summary_large_image' : 'summary' }),
        meta({ name: 'twitter:title', content: car.seo.title }),
        meta({ name: 'twitter:description', content: car.seo.description }),
        meta({ name: 'twitter:image', content: image }),
        { tag: 'script', attrs: { type: 'application/ld+json' }, children: JSON.stringify(jsonLd), injectTo: 'head' },
        { tag: 'script', attrs: { type: 'application/ld+json' }, children: JSON.stringify(breadcrumbJsonLd), injectTo: 'head' },
      ]
      return {
        html: condenseVehiclePolicy(vehicleDecisionHtml(undefined, {pagePath:path}) ? affiliatePageNotice(html) : html).replace(/<img[^>]*id="hero-image"[^>]*>/, tag => car.heroImage ? tag.replace(/\s*\/?>$/, ` src="${escapeHtml(car.heroImage)}" />`) : tag).replace('<h1 id="hero-title"></h1>', `<h1 id="hero-title">${escapeHtml(car.vehicleName)}</h1>`).replace(/<\/header>/, `</header>${buildStaticVehicleFallback(car, slug, relatedCars[slug] ? await loadAllCars() : [])}`),
        tags: withAdSenseVerification(tags),
      }
    },
  }
}

// Generates dist/sitemap.xml from the same car-discovery mechanism as
// everything else in this file (loadAllCars) -- adding a vehicle never
// requires touching this plugin, same "single source of truth" pattern
// as discoverEntries()/buildHomeJsonLd() above. Build-only (Rollup's
// generateBundle hook): sitemap.xml is a production/crawler concern,
// not something `vite` (dev) needs to serve.
function sitemapPlugin() {
  return {
    name: 'car-evolution-sitemap',
    async generateBundle() {
      const cars = await loadAllCars()
      const staticUrls = [
        `${SITE_ORIGIN}/`,
        ...Object.keys(TRUST_PAGES).map((filename) => `${SITE_ORIGIN}/${filename}`),
        ...Object.keys(EDITORIAL_GUIDES).map((filename) => `${SITE_ORIGIN}/${filename}`),
        ...Object.keys(COMPARISON_PAGES).map((filename) => `${SITE_ORIGIN}/${filename}`),
      ]
      const carUrls = cars.map((car) => `${SITE_ORIGIN}/cars/${car.slug}.html`)
      const redirected = new Set(redirects.map(item => `${SITE_ORIGIN}${item.source}`))
      const urls = [...new Set([...staticUrls, ...carUrls])].filter(url => !redirected.has(url))
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
        .map((url) => `  <url><loc>${url}</loc></url>`)
        .join('\n')}\n</urlset>\n`
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: xml })
    },
  }
}

export default defineConfig({
  appType: 'mpa',
  plugins: [ninjaParserPlugin(root), managedReferralEntryPlugin(), seoInjectPlugin(), uxRenewalPlugin(root), vehicleHeroPresentationPlugin(root), { name: 'carvista-monograph-style', transformIndexHtml: { order: 'post', handler(html) { return html.replace(/>CARVISTA<\//g, '>CarVista</').replace(/<link\b(?=[^>]*data-cv-critical-font)(?=[^>]*ZenKakuGothicNew)[^>]*>/gi, '').replace('</head>', '<link rel="stylesheet" href="/carvista-monograph.css"></head>').replace('</body>', '<script src="/carvista-review-polish.js" defer></script></body>') } } }, sitemapPlugin()],
  build: {
    modulePreload: {
      // TOP's large, below-the-fold discovery graph otherwise competes
      // with the hero for the first connection. The module graph itself
      // remains intact and loads when the entry script executes.
      resolveDependencies: (_filename, deps, { hostId, hostType }) =>
        hostType === 'html' && /(^|\/)index\.html$/.test(hostId) ? [] : deps,
    },
    rollupOptions: {
      input: discoverEntries(),
    },
  },
})
