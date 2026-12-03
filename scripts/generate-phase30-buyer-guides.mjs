import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { phase30Pages } from './phase30-page-source.mjs'
import { phase137BuyerDecisionSupplements } from '../src/data/phase137-buyer-decision-supplements.js'

const root = resolve(fileURLToPath(new URL('..', import.meta.url)))
const escape = (text) => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const args = process.argv.slice(2)
const selectedSlug = args.find(arg => arg.startsWith('--slug='))?.slice('--slug='.length)
const outputDir = args.find(arg => arg.startsWith('--output-dir='))?.slice('--output-dir='.length)
const checkOnly = args.includes('--check')
if (args.some(arg => arg !== '--check' && !arg.startsWith('--slug=') && !arg.startsWith('--output-dir=')) ||
    args.filter(arg => arg.startsWith('--slug=')).length > 1 || args.filter(arg => arg.startsWith('--output-dir=')).length > 1 ||
    args.includes('--slug=') || args.includes('--output-dir=') || ((outputDir || checkOnly) && !selectedSlug) ||
    (selectedSlug && !phase30Pages.some(page => page.slug === selectedSlug))) {
  throw Error('Use --slug=<existing-slug> [--check] [--output-dir=<directory>] for targeted rendering')
}
for (const page of phase30Pages.filter(page => !selectedSlug || page.slug === selectedSlug)) {
  const source = page.sources[0]
  const sections = page.sections.map(([heading, body]) => `<section><h2>${escape(heading)}</h2><p>${escape(body)}</p></section>`).join('')
  const links = page.links.map(([name, url]) => `<a href="${escape(url)}">${escape(name)}</a>`).join('')
  const sources = page.sources.map(([name, url]) => `<li><a href="${escape(url)}" rel="noopener noreferrer">${escape(name)}</a></li>`).join('')
  const html = `<!doctype html><html lang="ja"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0b0c0e"><link rel="icon" href="/favicon.ico"></head><body><main class="sibling-guide sienta-code-guide"><nav class="guide-nav" aria-label="サイト内の移動"><a href="/">CarVista</a><a href="/">車種を探す</a></nav><header class="guide-hero"><h1>${escape(page.title)}</h1><p>${escape(page.lead)}</p></header><section class="guide-answer"><h2>先に結論</h2><p>${escape(page.answer)}</p></section><section><h2>メーカー写真と対象車の確認</h2><p>照合済み制作画像はありません。<a href="${escape(source[1])}" rel="noopener noreferrer">メーカー公式発表の写真を確認</a>し、発表年次と商談車の車台番号・正式グレードを対応づけてください。公式写真の色・用品・オプションが現車の標準装備と同じとは限りません。</p></section>${sections}<section><h2>比較と次の確認</h2><div class="guide-actions">${links}</div><p>数値・装備はリンクした公式資料の発表時点の条件です。購入時の価格、在庫、適合、支援機能の作動条件を販売店の正式見積書と実車で再確認してください。</p></section><section><h2>メーカー公式資料</h2><ul class="sources">${sources}</ul></section>${phase137BuyerDecisionSupplements[page.slug] || ''}<footer class="guide-footer"><a href="/about.html">運営情報</a><a href="/editorial-policy.html">編集方針</a><a href="/contact.html">訂正依頼</a></footer></main><script type="module" src="/src/decision-guide.js"></script></body></html>`
  const target = resolve(outputDir || root, `${page.slug}.html`)
  if (checkOnly) {
    if (await readFile(target, 'utf8') !== html) throw Error(`Outdated buyer guide: ${page.slug}`)
  } else await writeFile(target, html)
}
console.log(`${checkOnly ? 'Checked' : 'Generated'} ${selectedSlug ? 1 : phase30Pages.length} source-backed buyer guides`)
