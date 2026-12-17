import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { phaseTNboxCx5Buyers } from '../src/data/phase-t-nbox-cx5-buyers.js'

const root = resolve(fileURLToPath(new URL('../', import.meta.url)))
const check = process.argv.includes('--check')
const selected = process.argv.find(arg => arg.startsWith('--slug='))?.slice('--slug='.length)
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const paragraph = value => `<p>${escape(value)}</p>`
const figure = (url, label) => `<figure class="guide-visual"><img src="${escape(url)}" alt="${escape(label)}" loading="lazy" decoding="async"><figcaption>${escape(label)}</figcaption></figure>`

for (const guide of phaseTNboxCx5Buyers.filter(item => !selected || item.slug === selected)) {
  const html = `<!doctype html><html lang="ja"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0b0c0e"><link rel="icon" href="/favicon.ico"></head><body><main class="sibling-guide sienta-code-guide"><nav class="guide-nav" aria-label="サイト内の移動"><a href="/">CarVista</a><a href="/cars/${guide.car}.html">車種と世代</a></nav><header class="guide-hero"><h1>${escape(guide.title)}</h1>${paragraph(guide.lead)}</header><section class="guide-answer"><h2>先に結論</h2>${paragraph(guide.answer)}</section><section><h2>年式とグレードを固定した公表値</h2><div class="table-scroll"><table><tbody>${guide.facts.map(([name,value]) => `<tr><th scope="row">${escape(name)}</th><td>${escape(value)}</td></tr>`).join('')}</tbody></table></div><p>公表値は指定年式とグレードの代表値です。別の販売個体へ転記せず、車検証と注文書で条件を固定してください。</p></section><section><h2>画像の範囲</h2>${figure(guide.image, guide.imageLabel)}${guide.secondImage ? figure(guide.secondImage, guide.secondImageLabel) : ''}</section><section><h2>中古車と装備の確認</h2>${paragraph(guide.inspection)}</section><section><h2>家族と現車で確かめる</h2>${paragraph(guide.fieldCheck)}</section><section><h2>費用を分けて決める</h2>${paragraph(guide.decision)}<ol class="steps"><li>年式、グレード、駆動とメーカーオプションを注文書で確定する。</li><li>車庫、後席、整備、保証を現車と書面で照合する。</li><li>購入時、保有中、売却時の費用を混ぜずに比較する。</li></ol></section>${guide.decisionExample ? `<section data-quote-example><h2>${escape(guide.decisionExample.heading)}</h2>${paragraph(guide.decisionExample.intro)}<div class="table-scroll"><table><tbody>${guide.decisionExample.rows.map(([label, value]) => `<tr><th scope="row">${escape(label)}</th><td>${escape(value)}</td></tr>`).join('')}</tbody></table></div>${paragraph(guide.decisionExample.conclusion)}</section>` : ''}<section><h2>世代比較と計算</h2><div class="guide-actions"><a href="/cars/${guide.car}.html">歴代モデルを見る</a><a href="${escape(guide.next)}">${escape(guide.action)}</a></div></section><section><h2>メーカー公式資料</h2><ul class="sources">${guide.sources.map(([label,url]) => `<li><a href="${escape(url)}" rel="noopener noreferrer">${escape(label)}</a></li>`).join('')}</ul><p>${escape(guide.updatedAt || '2026年12月8日')}更新。メーカーの発表時点の対象列を照合し、中古販売個体の仕様と状態は現車と書類で確認してください。</p></section><footer class="guide-footer"><a href="/about.html">運営情報</a><a href="/editorial-policy.html">画像・編集方針</a><a href="/contact.html">訂正依頼</a></footer></main><script type="module" src="/src/decision-guide.js"></script></body></html>`
  const path = resolve(root, `${guide.slug}.html`)
  if (check) {
    if (await readFile(path, 'utf8') !== html) throw new Error(`Generated guide differs: ${guide.slug}`)
  } else await writeFile(path, html)
}
if (selected && !phaseTNboxCx5Buyers.some(item => item.slug === selected)) throw new Error(`Unknown slug: ${selected}`)
