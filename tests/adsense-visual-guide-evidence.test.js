import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { visualChangeGuides } from '../src/data/visual-change-guides.js'
const checks = [
  ['alphard-20-2008-vs-2011-face', ['answer','decision'], ['11月1日','11月21日','2.4L＋E-Four','パノラミックビューモニター','後期なら全車装着とは考えません']],
  ['aqua-nhp10-2011-vs-2014-face', ['photoCheck','decision'], ['20mm増したのは最低地上高','車両全高の増加量を示す数値ではありません','2014年改良G','JC08値37.0km/L']]
]
for (const [slug, fields, markers] of checks) test(slug+' preserves official evidence and specific buyer decisions', () => {
  const guide = visualChangeGuides.find(x => x.slug === slug)
  assert.ok(guide)
  const html = readFileSync(new URL('../'+slug+'.html',import.meta.url),'utf8')
  for (const field of fields) assert.ok(html.includes('<p>'+guide[field]+'</p>'),field)
  for (const marker of markers) assert.ok(html.includes(marker),marker)
  for (const [,url] of guide.sources) assert.ok(html.includes(url),url)
})
