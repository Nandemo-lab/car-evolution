import { readFile, writeFile } from 'node:fs/promises'
import { familyFourWheelGuides } from '../src/data/phase-new-family-4wd-guides.js'

const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;',
})[char])

export function renderFamilyFourWheelGuide(item) {
  if (item.rows.length < 5 || item.sources.length < 2 || item.steps.length !== 3 || !item.caseTitle || !item.caseText) throw Error(`Incomplete guide: ${item.slug}`)
  const rows = item.rows.map(([label, left, right]) => `<tr><th scope="row">${escape(label)}</th><td>${escape(left)}</td><td>${escape(right)}</td></tr>`).join('')
  const sources = item.sources.map(([label, href]) => `<li><a href="${escape(href)}" rel="noopener noreferrer">${escape(label)}</a></li>`).join('')
  const related = item.related.map(([href, label]) => `<a href="${escape(href)}">${escape(label)}</a>`).join('')
  const scenario = item.fuelScenario ? `<section><h2>${escape(item.fuelScenario.title)}</h2><p>${escape(item.fuelScenario.intro)}</p><div class="table-scroll"><table><thead><tr><th scope="col">年間走行距離</th><th scope="col">5年の参考燃料代差（千円単位）</th></tr></thead><tbody>${item.fuelScenario.rows.map(([label,value])=>`<tr><th scope="row">${escape(label)}</th><td>${escape(value)}</td></tr>`).join('')}</tbody></table></div><p>${escape(item.fuelScenario.note)}</p></section>` : ''
  return `<!doctype html><html lang="ja"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0b0c0e"><link rel="icon" href="/favicon.ico"></head><body><main class="sibling-guide sienta-code-guide"><nav class="guide-nav" aria-label="サイト内の移動"><a href="/">CarVista</a><a href="/cars/${escape(item.car)}.html">歴代モデル</a></nav><header class="guide-hero"><h1>${escape(item.title)}</h1><p>${escape(item.intro)}</p></header><section class="guide-answer"><h2>先に結論</h2><p>${escape(item.answer)}</p></section><section><h2>公式の同年式・グレードで比べる</h2><p>照合済み制作画像はありません。年式とグレードを固定した公表値とメーカー個別諸元を照合します。外観や室内は購入候補の現車で確認してください。</p><div class="table-scroll"><table><thead><tr>${item.columns.map(column => `<th scope="col">${escape(column)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div><p>数値は発売時の指定仕様。駐車可否、実燃費、実際の荷室容量は保証しません。</p></section><section><h2>家族と現車で決める</h2><p>${escape(item.decision)}</p><ol class="steps">${item.steps.map(step => `<li>${escape(step)}</li>`).join('')}</ol></section>${scenario}<section><h2>${escape(item.caseTitle)}</h2><p>${escape(item.caseText)}</p></section><section><h2>メーカー公式資料</h2><ul class="sources">${sources}</ul><p>中古車の年式、定員、駆動方式、装備と車台番号は購入個体で確定してください。</p></section><section><h2>次の比較</h2><div class="guide-actions">${related}</div></section><footer class="guide-footer"><a href="/about.html">運営情報</a><a href="/editorial-policy.html">画像・編集方針</a><a href="/contact.html">訂正依頼</a></footer></main><script type="module" src="/src/decision-guide.js"></script></body></html>\n`
}

if (process.argv[1] && new URL(`file://${process.argv[1]}`).href === import.meta.url) {
  const check = process.argv.includes('--check')
  if (process.argv.length > (check ? 3 : 2)) throw Error('Use --check or no arguments')
  for (const item of familyFourWheelGuides) {
    const path = new URL(`../${item.slug}.html`, import.meta.url)
    const rendered = renderFamilyFourWheelGuide(item)
    if (check) {
      if (await readFile(path, 'utf8') !== rendered) throw Error(`Guide out of sync: ${item.slug}`)
    } else await writeFile(path, rendered)
  }
  console.log(`${check ? 'Checked' : 'Rendered'} ${familyFourWheelGuides.length} family 4WD guides`)
}
