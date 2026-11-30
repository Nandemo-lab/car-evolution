import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { selectionContinuations } from '../src/data/selection-continuations.js'

const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
for (const [slug, item] of Object.entries(selectionContinuations)) {
  const file = new URL(`../${slug}.html`, import.meta.url)
  let html = readFileSync(file, 'utf8')
  if (!/<a href="https:\/\//.test(html)) throw new Error(`${slug}: official source missing`)
  const marker = `data-selection-continuation="${slug}"`
  if (html.includes(marker)) continue
  if (!html.includes('<footer class="guide-footer">')) throw new Error(`${slug}: footer missing`)
  const links = item.links.map(([href, label]) => {
    if (!/^\/[a-z0-9-]+\.html$/.test(href) || !existsSync(new URL(`..${href}`, import.meta.url))) throw new Error(`${slug}: invalid next step ${href}`)
    return `<a href="${escape(href)}">${escape(label)}</a>`
  }).join(' ／ ')
  const section = `<section ${marker}><h2>${escape(item.heading)}</h2><p>${escape(item.body)}</p><p>${links}</p></section>`
  html = html.replace('<footer class="guide-footer">', `${section}\n<footer class="guide-footer">`)
  writeFileSync(file, html)
}
console.log(`${Object.keys(selectionContinuations).length} practical comparison paths checked`)
