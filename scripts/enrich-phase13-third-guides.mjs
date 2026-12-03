import { readFile, writeFile } from 'node:fs/promises'

// Each addition resolves a concrete ambiguity in a pre-existing guide. The
// referenced comparison has two manufacturer catalog columns, with its own
// model-year/drive condition. Re-running this source script is idempotent.
const additions = {
  'serena-c28-gas-vs-epower-choice.html': ['8人乗りのXだけで型式を比べる', 'C28のX・FF・8人乗りは、2022年11月ガソリンが5BA-C28で全高1870mm、2023年4月e-POWERが6AA-GC28で同じ全高1870mmです。後者の発電用1.4L＋駆動モーターはシリーズ式で、ガソリン車のCVTではありません。発表時WLTCはガソリンX 13.4、e-POWER X 20.6km/L。試験値をそのまま実燃費や保有費の差にしないでください。8人で三列目を使う日の荷室を現車で揃えて検討します。', 'serena-c28-2023-x-epower-eight-vs-2022-gas'],
  'serena-c28-seats-check.html': ['4WD選択で定員も変わる例', '2024年秋のC28 X・4WDで比較すると、ガソリンXは8人・全高1895mm、e-4ORCE Xは7人・1885mmです。双方は最小回転半径5.7mですが、e-4ORCEの7人という条件をガソリンXの8人へ補うことはできません。親族8人の移動が実際に必要なら車検証定員と三列目の荷物を先に確認してください。', 'serena-c28-2024-x-awd-gas-vs-e4orce-seats'],
  'serena-c28-epower-2wd-e4orce-seven-eight.html': ['Xの4WDではガソリンとe-4ORCEを混同しない', '「4WDセレナ」でも2024年ガソリンX・8人は5BA-NC28でWLTC 11.6km/L、e-4ORCE X・7人は6AA-SNC28で17.0km/Lです。前者は2.0LガソリンCVT、後者は1.4L発電用エンジンと前後モーターによるシリーズ式。駆動方式に加えて定員、発売月、動力と保証を揃えた見積を取ってください。', 'serena-c28-2024-x-awd-gas-vs-e4orce-seats'],
  'serena-c27-vs-c28.html': ['C28のXにも二種類の動力', '外観でC27/C28を識別した後も、C28の2022年X・ガソリンFF・8人と2023年X・e-POWER FF・8人を同一機構とは見なしません。全長4690mm・全幅1695mm・全高1870mmは共通でも型式は5BA-C28/6AA-GC28。e-POWERはシリーズ式のモーター駆動です。中古車は車検証と発表年次を確認し、Xの公表WLTC 13.4/20.6km/Lを他グレードに転用しません。', 'serena-c28-2023-x-epower-eight-vs-2022-gas'],
  'kicks-p16-x-vs-g-grade.html': ['FF同士でも公表燃費が違う', '2026年6月P16のXシンプルパッケージ・FFとG・FFはともに6AA-P16、4365×1800×1615mm、5人ですが、公式諸元では1430/1480kg、WLTC 25.7/23.4km/Lです。Gはメーカーオプションなしの列です。車両の装備差を「燃費が良い方」という一項目に還元せず、必要な装備の費用と駐車幅を一緒に確認してください。', 'kicks-p16-2026-x-simple-vs-g-ff-fuel'],
  'kicks-p16-rock-creek-vs-x.html': ['Xシンプルの4WD比較は別条件', '2026年Xシンプルパッケージ同士ではFFが全高1615mm・1430kg・WLTC 25.7km/L、e-4ORCEが1610mm・1550kg・21.5km/Lです。ROCK CREEKの外装や装備をこのXの二列へ転用せず、必要な駆動と1800mm車幅に合う駐車条件を先に決めてください。', 'kicks-p16-2026-x-simple-ff-e4orce-parking'],
  'kicks-p15-vs-p16-exterior.html': ['P16の駆動は車高から推測しない', '新型P16の2026年XシンプルパッケージではFF全高1615mm、e-4ORCE全高1610mmで、4WDの方が公表値で5mm低い組み合わせがあります。世代識別の外観写真から駆動方式を断定せず、P16/SNP16の車検証型式と正式グレード、装着用品を確認します。旧型P15の車庫適合も新型数値で置き換えません。', 'kicks-p16-2026-x-simple-ff-e4orce-parking'],
  'spacia-mk53s-used-check.html': ['カスタムXSのターボ有無を確認', '2017年カスタムXSは同じ2WD・CVTでも、ターボ機種記号ZTXB-Jは900kg・JC08 25.6km/L、自然吸気ZSXB-Jは890kg・28.2km/Lです。双方の全高1785mm、回転半径4.6mは共通。外装部品や型式DAA-MK53Sだけでターボ判定せず、機種記号と過給系統の点検・オイル交換履歴を確認します。', 'spacia-mk53-2017-custom-xs-turbo-vs-xs-fuel'],
  'spacia-mk53s-vs-mk94s.html': ['MK53Sの同じカスタムでも旋回値が違う', '2017年12月のカスタムGS・2WDは最小回転半径4.4m、XS・2WDは4.6m。両車3395×1475×1785mm、JC08 28.2km/Lです。新旧の外観比較で「同じMK53Sの小回り」を一律に扱わず、GS/XSとホイール変更の有無を現車で確認してください。', 'spacia-mk53-2017-custom-gs-vs-xs-turn'],
  'spacia-model-code-years.html': ['MK53S型式だけではターボを特定できない', '2017年12月カスタムXSの2WD・CVTでは、ZSXB-Jが自然吸気890kg・JC08 28.2km/L、ZTXB-Jがターボ900kg・25.6km/Lです。どちらもDAA-MK53Sであるため、型式検索で候補を絞った後に機種記号と正式グレードを販売記録で確認してください。', 'spacia-mk53-2017-custom-xs-turbo-vs-xs-fuel'],
  'hustler-mr92-2020-hybrid-g-vs-x.html': ['Xのターボ有無を同年FFで判断', '2020年1月のHYBRID X・FFにはMR92Sの自然吸気820kg・WLTC 25.0km/LとMR52SのXターボ830kg・22.6km/Lがあります。G/Xの装備差とは別に、登坂と高速合流の頻度、ターボ点検履歴、購入総額を揃えて比較してください。マイルド方式をEVや外部充電と混同しません。', 'hustler-mr92-2020-x-turbo-vs-x-ff'],
  'hustler-mr92-2024-vs-2026-parking-safety.html': ['2020年Xはターボで燃費条件が分かれる', '年次改良の安全装備を比較する際、2020年のXというグレード名だけで燃費を代表させないでください。同年FF・4人乗りでも自然吸気MR92SはWLTC 25.0km/L、XターボMR52Sは22.6km/Lです。後年の安全装備差は対象年式の装備表で確認し、動力・駆動も同時に固定します。', 'hustler-mr92-2020-x-turbo-vs-x-ff'],
  'hustler-mr52-tough-wild-vs-hybrid-x.html': ['2020年Xターボは別型式', '2020年1月のHYBRID Xターボ・FFは4AA-MR52S・830kg・WLTC 22.6km/L、自然吸気X・FFは5AA-MR92S・820kg・25.0km/L。後年のタフワイルドと並べるなら、外観名称だけで同じ動力だとせず型式・ターボの有無、計測年次と費用を揃えます。', 'hustler-mr92-2020-x-turbo-vs-x-ff'],
}

for (const [file, [title, body, slug]] of Object.entries(additions)) {
  const target = new URL(`../${file}`, import.meta.url)
  let html = await readFile(target, 'utf8')
  const marker = `data-phase13-third="${slug}"`
  if (html.includes(marker)) continue
  if (!html.includes('<footer')) continue // SPA shell: update its component separately
  html = html.replace(/<footer\b/, `<section ${marker}><h2>${title}</h2><p>${body}</p><p><a href="/${slug}.html">公式諸元で二仕様を比較する</a></p></section>\n<footer`)
  await writeFile(target, html)
}
console.log(`${Object.keys(additions).length - 2} pre-existing buyer guides enriched; two SPA shells skipped`)
