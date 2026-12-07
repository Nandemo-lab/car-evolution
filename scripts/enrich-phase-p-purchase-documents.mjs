import { readFile, writeFile } from 'node:fs/promises'
import { purchaseDocumentChoices } from '../src/data/phase-p-purchase-document-choices.js'

const check = process.argv.includes('--check')
const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char])
if (Object.keys(purchaseDocumentChoices).length !== 6) throw Error('Six distinct existing guides required')
for (const [slug, item] of Object.entries(purchaseDocumentChoices)) {
  if (!item.example.startsWith('仮定：') || item.rows.length !== 3 || !item.source.startsWith('https://')) throw Error(`${slug}: source or decision missing`)
  const section = `<section data-phase-p-purchase-document="${escape(slug)}"><h2>${escape(item.title)}</h2><p>${escape(item.example)}</p><div class="table-scroll"><table><thead><tr><th scope="col">段階</th><th scope="col">書面と現車で確認すること</th></tr></thead><tbody>${item.rows.map(([stage, action]) => `<tr><th scope="row">${escape(stage)}</th><td>${escape(action)}</td></tr>`).join('')}</tbody></table></div><p>この金額は判断の例であり、個体価格や修理費を推定したものではありません。<a href="${escape(item.href)}">条件を自分の候補に引き継ぐ</a>。<a href="${escape(item.source)}" rel="noopener noreferrer">${escape(item.label)}</a>と実際の契約書を区別して確認してください。</p></section>\n`
  const file = new URL(`../${slug}.html`, import.meta.url)
  const before = await readFile(file, 'utf8')
  if (!before.includes('<footer') || !before.includes('<main')) throw Error(`${slug}: original guide missing`)
  const marker = /<section data-phase-p-purchase-document="[^"]+">[\s\S]*?<\/section>\n?/
  const after = marker.test(before) ? before.replace(marker, section) : before.replace(/<footer\b/, `${section}<footer`)
  if (check && before !== after) throw Error(`${slug}: stale section`)
  if (!check && before !== after) await writeFile(file, after)
}
console.log(`Six existing purchase-document decisions ${check ? 'checked' : 'updated'}`)
