import { readFileSync, writeFileSync } from 'node:fs'
import { familyPurchaseFollowup } from '../src/data/family-purchase-followup.js'

const esc = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])
for (const [slug, item] of Object.entries(familyPurchaseFollowup)) {
  const target = new URL(`../${slug}.html`, import.meta.url)
  let html = readFileSync(target, 'utf8')
  const marker = `data-family-followup="${esc(slug)}"`
  if (html.includes(marker)) continue
  const section = `<section ${marker}><h2>${esc(item.heading)}</h2><p>${esc(item.body)}</p><p><a href="${esc(item.href)}">${esc(item.label)}</a></p></section>`
  const anchor = '<footer class="guide-footer">'
  if (!html.includes(anchor)) throw new Error(`Missing footer: ${slug}`)
  html = html.replace(anchor, `${section}\n${anchor}`)
  writeFileSync(target, html)
}
console.log(`${Object.keys(familyPurchaseFollowup).length} existing family comparisons checked`)
