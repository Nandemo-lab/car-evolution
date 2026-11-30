import { writeFileSync } from 'node:fs'
import { powertrainGuides } from '../src/data/powertrain-guides.js'

const htmlEscape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const link = ({ url, label }) => `<a href="${htmlEscape(url)}">${htmlEscape(label)}</a>`

for (const guide of powertrainGuides) {
  if (!/^[a-z0-9-]+$/.test(guide.slug) || guide.rows.length < 4 || guide.sources.length < 1) throw new Error(`Invalid article: ${guide.slug}`)
  const table = guide.rows.map(([label, left, right]) => `<tr><th scope="row">${htmlEscape(label)}</th><td>${htmlEscape(left)}</td><td>${htmlEscape(right)}</td></tr>`).join('')
  const html = `<!doctype html>
<html lang="ja"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0b0c0e"><link rel="icon" href="/favicon.ico"></head>
<body><main class="sibling-guide sienta-code-guide" data-guide-id="${htmlEscape(guide.slug)}"><nav class="guide-nav" aria-label="サイト内の移動">${link({ url: '/', label: 'CarVista' })} ${link({ url: '/choose-two-vehicles.html', label: '2台を比較' })}</nav>
<header class="guide-hero"><h1>${htmlEscape(guide.title)}</h1><p>${htmlEscape(guide.intro)}</p></header>
<section class="guide-answer"><h2>先に結論</h2><p>${htmlEscape(guide.answer)}</p></section>
<section><h2>同じ車種でも比較条件を固定する</h2><figure class="guide-visual"><img src="${htmlEscape(guide.image)}" width="1600" height="900" loading="lazy" decoding="async" alt="${htmlEscape(guide.imageAlt)}"><figcaption>既存の比較用制作画像です。対象の年式・型式・グレード・動力方式、装備、寸法を証明する写真ではありません。</figcaption></figure><p>${htmlEscape(guide.caution)}</p><p>外観の灯火・エンブレム・ホイールはメーカーの該当年次・グレードの公式写真と購入車両を並べて照合してください。制作画像の見かけの寸法比は実測値と異なります。</p></section>
<section><h2>公式資料で条件を分ける</h2><div class="table-scroll"><table><thead><tr><th scope="col">確認項目</th><th scope="col">${htmlEscape(guide.left)}</th><th scope="col">${htmlEscape(guide.right)}</th></tr></thead><tbody>${table}</tbody></table></div><p>表内の数値は記載した発売期・型式・グレードに限ります。空欄の仕様を推測せず、年次と駆動方式の異なる車両へ流用しないでください。</p></section>
<section><h2>購入前に判断する条件</h2><p>${htmlEscape(guide.decision)}</p></section>
<section><h2>販売車で同じように試す</h2><p>${htmlEscape(guide.action)}</p></section>
<section><h2>次に見るページ</h2><div class="guide-actions">${guide.models.map(model => link({ url: model.url, label: `${model.name}の歴代を見る` })).join('')}${guide.related.map(link).join('')}${link({ url: '/used-car-estimate-compare.html', label: '諸費用込みの見積もりを比較' })}</div></section>
<section><h2>メーカー公式資料</h2><ul class="sources">${guide.sources.map(source => `<li>${link(source)}</li>`).join('')}</ul><p>発売資料と個別諸元は掲載時点を示す資料です。中古車や後年の改良車は車検証と対象年次のメーカー資料で確認してください。</p></section>
<footer class="guide-footer">${link({ url: '/about.html', label: '運営情報' })}${link({ url: '/editorial-policy.html', label: '画像・編集方針' })}${link({ url: '/contact.html', label: '訂正依頼' })}</footer></main><script type="module" src="/src/decision-guide.js"></script></body></html>
`
  writeFileSync(new URL(`../${guide.slug}.html`, import.meta.url), html)
}
console.log(`Rendered ${powertrainGuides.length} grade-specific powertrain guides`)
