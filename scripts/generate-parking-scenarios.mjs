import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { parkingScenarios } from '../src/data/parking-scenarios.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { cars } from '../src/data/practical-guides.js'

const root = fileURLToPath(new URL('../', import.meta.url))
const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const car = key => ({ 'corolla-cross': cars.corollacross, alphard: { name: 'アルファード（2023年発売型）', url: '/cars/alphard.html', image: '/images/cars/alphard/gen4-2023.webp' }, roomy: { name: 'ルーミー（後年仕様の制作画像）', url: '/cars/roomy.html', image: '/images/cars/roomy/top-card-front-right-v2.png' }, ...cars }[key])
const data = key => {
  const [slug, index] = key.split(':')
  const spec = availableComparisonSpecs(slug, Number(index)).find(item => item.id === 'representative')
  if (!spec?.source?.startsWith('https://toyota.jp/') || !car(slug)) throw new Error(`Unverified scenario car ${key}`)
  return { slug, spec, car: car(slug) }
}
const relatedName = path => {
  const html = readFileSync(new URL(path.slice(1), `file://${root}`), 'utf8')
  return html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1].replace(/<[^>]*>/g, '').trim() ?? path
}
const img = item => item.car.image ? `<figure class="guide-visual"><img src="${esc(item.car.image)}" alt="${esc(item.car.name)}を題材にした制作比較画像" loading="lazy" decoding="async" width="1600" height="900"><figcaption>外観を考える入口となる制作画像です。実車の年式、仕様、寸法比の証拠には使用できません。</figcaption></figure>` : `<p>${esc(item.car.name)}の制作画像は公式カタログとの外観照合で不一致が確認されたため掲載を停止しました。メーカー資料と現車で外観を確認してください。</p>`
for (const item of parkingScenarios) {
  if (item.vehicles.length !== 2) throw new Error(item.slug)
  const [a,b] = item.vehicles.map(data)
  const val = spec => spec[item.dimension]
  if (![a.spec,b.spec].every(spec => Number.isFinite(val(spec)))) throw new Error(`No exact dimensions: ${item.slug}`)
  const clearance = spec => `${val(spec) < item.limit ? '上限を下回る' : val(spec) === item.limit ? '上限と一致する' : '上限を超える'}（差${Math.abs(item.limit - val(spec))}${item.dimension === 'turningRadius' ? 'm' : item.dimension === 'weight' ? 'kg' : 'mm'}）`
  const unit = item.dimension === 'weight' ? 'kg' : 'mm'
  const query = new URLSearchParams({ left: item.vehicles[0], leftGrade: a.spec.id, right: item.vehicles[1], rightGrade: b.spec.id })
  const html = `<!doctype html><html lang="ja"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0b0c0e"><link rel="icon" href="/favicon.ico"></head><body><main class="sibling-guide sienta-code-guide" data-guide-id="${esc(item.slug)}"><nav class="guide-nav" aria-label="サイト内の移動"><a href="/">CarVista</a></nav>
<header class="guide-hero"><h1>${esc(item.title)}</h1><p>${esc(item.description)}</p></header>
<section class="guide-answer"><h2>この制限でまず確かめること</h2><p>${esc(item.intro)}</p></section>
<section><h2>二台の外観を並べる</h2><div class="sibling-grid">${img(a)}${img(b)}</div><p>写真の表示倍率は実車の寸法を表しません。公式資料にある同じ条件の数値と、実際に購入する車両の資料を分けて確認します。</p></section>
<section><h2>年式・型式・グレードを固定した数値</h2><div class="table-scroll"><table><caption>トヨタ公式中古車カタログの車両本体値と、仮定した制限${item.limit}${unit}</caption><thead><tr><th scope="col">確認項目</th><th scope="col">${esc(a.car.name)}</th><th scope="col">${esc(b.car.name)}</th></tr></thead><tbody><tr><th scope="row">対象仕様</th><td>${esc(a.spec.grade)}<br>${esc(a.spec.code)}</td><td>${esc(b.spec.grade)}<br>${esc(b.spec.code)}</td></tr><tr><th scope="row">${esc(item.label)}</th><td>${val(a.spec)}${unit}</td><td>${val(b.spec)}${unit}</td></tr><tr><th scope="row">仮定した制限との差</th><td>${clearance(a.spec)}</td><td>${clearance(b.spec)}</td></tr><tr><th scope="row">全長×全幅×全高</th><td>${a.spec.length}×${a.spec.width}×${a.spec.height}mm</td><td>${b.spec.length}×${b.spec.width}×${b.spec.height}mm</td></tr><tr><th scope="row">車両重量／乗車定員</th><td>${a.spec.weight}kg／${a.spec.seats}人</td><td>${b.spec.weight}kg／${b.spec.seats}人</td></tr></tbody></table></div><p>車両寸法はミラー、ドアの開閉幅や通行・乗降の余地を保証しません。荷物、後付用品、設備の重量・入口・登録条件を管理者と販売店に確認してください。</p></section>
<section><h2>家族の用途と制限を分けて判断</h2><p>${esc(item.decision)}</p></section>
<section><h2>購入前に現地で試す順番</h2><p>${esc(item.exercise)}</p></section>
<section><h2>次の確認に進む</h2><div class="guide-actions"><a href="${a.car.url}">${esc(a.car.name)}の世代</a><a href="${b.car.url}">${esc(b.car.name)}の世代</a><a href="/choose-two-vehicles.html?${esc(query)}">表の2仕様を比較画面で開く</a><a href="/parking-clearance.html">駐車枠と車両の寸法差</a></div><p>このページで使った年式・グレードを引き継ぎます。別の仕様を選ぶ場合は比較画面の対象を変更し、駐車場の制限も再確認してください。</p><p>関連する判断：${item.related.map(path => `<a href="${esc(path)}">${esc(relatedName(path))}</a>`).join(' ／ ')}</p></section>
<section><h2>メーカー公式資料</h2><ul class="sources"><li><a href="${esc(a.spec.source)}" rel="noopener noreferrer">${esc(a.spec.grade)}のトヨタ公式諸元</a></li><li><a href="${esc(b.spec.source)}" rel="noopener noreferrer">${esc(b.spec.grade)}のトヨタ公式諸元</a></li></ul><p>制限値は検討用の仮定です。実際の設備・購入車の適合は管理者の規約と販売車両の書類で確かめてください。</p></section>
<footer class="guide-footer"><a href="/about.html">運営情報</a><a href="/editorial-policy.html">画像・編集方針</a><a href="/contact.html">訂正依頼</a></footer></main><script type="module" src="/src/decision-guide.js"></script></body></html>\n`
  writeFileSync(`${root}${item.slug}.html`, html)
}
console.log(`Generated ${parkingScenarios.length} parking scenarios`)
