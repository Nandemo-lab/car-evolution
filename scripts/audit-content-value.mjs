import { readFile, readdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

const dist = fileURLToPath(new URL('../dist/', import.meta.url))
const walk = async (dir, prefix = '') => {
  const names = []
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name
    if (entry.isDirectory()) names.push(...await walk(join(dir, entry.name), relative))
    else if (entry.name.endsWith('.html')) names.push(relative)
  }
  return names
}
const names = await walk(dist)
const trust = new Set(['about.html', 'contact.html', 'editorial-policy.html', 'privacy.html'])
// The 2023 Corolla Cross artwork failed a direct manufacturer-catalogue
// comparison. These four guides keep their sourced specifications and an
// explicit explanation while the mismatched file remains unpublished.
const withheldImageGuides = new Set([
  '/corolla-cross-2021-2023-safety.html',
  '/corolla-cross-2021-hybrid-s-ff-efour-family.html',
  '/corolla-cross-2021-s-hybrid-gas-fuel-cost.html',
  '/used-car-three-year-vs-ten-year-resale.html',
  '/noah-70-2007-vs-2010-face.html',
  '/noah-70-used-check.html',
])
// Old model years have no exterior-matched illustration. Only these exact
// articles may use an explicit manufacturer photo link in place of art.
const officialPhotoFallbackGuides = new Set([
  '/levorg-vm-2014-2017-eyesight-touring.html',
  '/cx5-ke-2012-2013-2015-scbs-safety.html',
  '/crv-rw-2018-gas-seven-vs-hybrid-five.html',
  '/cx5-ke-2012-vs-2015-front-face.html',
  '/forester-sj-2012-vs-2015-face.html',
  '/legacy-bp-2003-vs-2006-face.html',
  '/kicks-p15-2022-2wd-four-cargo-fuel.html',
  '/delica-d5-2019-p-vs-g-power-equipment.html',
  '/levorg-vm-2014-16gt-vs-20gt-cost.html',
  '/n-one-jg1-2015-lowdown-vs-standard.html',
  '/insight-ze1-ze2-seats-hybrid-used.html',
  '/cx5-km-2026-g-2wd-4wd-cost-parking.html',
  '/n-one-jg3-rs-cvt-6mt-safety-used.html',
  '/cx5-km-2026-s-vs-g-liftgate-family.html',
  '/n-one-2025-rs-vs-premium-tourer-gear.html',
  '/spacia-gear-2024-xz-vs-turbo-fuel-cost.html',
])
const sitemap = await readFile(join(dist, 'sitemap.xml'), 'utf8')
const published = new Set([...sitemap.matchAll(/<loc>https:\/\/carvista\.jp\/(.*?)<\/loc>/g)].map((match) => match[1] || 'index.html').map((name) => name || 'index.html'))
const strip = (html) => html
  .replace(/<script[\s\S]*?<\/script>/gi, ' ')
  .replace(/<style[\s\S]*?<\/style>/gi, ' ')
  .replace(/<header[\s\S]*?<\/header>/gi, ' ')
  .replace(/<footer[\s\S]*?<\/footer>/gi, ' ')
  .replace(/<nav[\s\S]*?<\/nav>/gi, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&[^;]+;/g, ' ')
  .replace(/\s+/g, ' ')
  .trim()
const grams = (text) => new Set([...Array(Math.max(0, text.length - 7))].map((_, i) => text.slice(i, i + 8)))
const similarity = (a, b) => {
  let shared = 0
  for (const value of a) if (b.has(value)) shared += 1
  return shared / Math.max(1, Math.min(a.size, b.size))
}

const pages = []
for (const name of names) {
  if (!published.has(name) || name === 'index.html' || trust.has(name)) continue
  const html = await readFile(join(dist, name), 'utf8')
  const main = html.match(/<main[\s\S]*?<\/main>/i)?.[0] || html
  const text = strip(main)
  const answer = strip(main.match(/<section\b[^>]*class="guide-answer"[^>]*>([\s\S]*?)<\/section>/i)?.[1] || '')
  pages.push({ url: `/${name}`, chars: text.length, h1: (html.match(/<h1\b/gi) || []).length, images: (main.match(/<img\b/gi) || []).length, sources: (main.match(/href="https?:\/\//gi) || []).length, cues: (main.match(/class="lc-image-cue"/g) || []).length, withheld: (main.includes('公式カタログとの外観照合で不一致が確認されたため掲載を停止しました') || main.includes('公式発売写真との外観照合で不一致が確認されたため掲載を停止しました')), officialPhotoFallback: main.includes('照合済み制作画像はありません') && /<a href="https:\/\/(?:www\.subaru\.co\.jp|newsroom\.mazda\.com|global\.honda|global\.nissannews\.com|www\.mitsubishi-motors\.com|www\.suzuki\.co\.jp)[^" ]*"[^>]*>メーカー公式発表の写真を確認<\/a>/.test(main), answer, text, grams: grams(text) })
}

for (const page of pages) {
  let nearest = { url: '', score: 0 }
  for (const other of pages) {
    if (page === other) continue
    const score = similarity(page.grams, other.grams)
    if (score > nearest.score) nearest = { url: other.url, score: Number(score.toFixed(3)) }
  }
  page.nearest = nearest
}

const answers = new Map()
for (const page of pages) {
  if (page.answer.length < 60) continue
  const group = answers.get(page.answer) || []
  group.push(page.url)
  answers.set(page.answer, group)
}
const duplicateAnswers = [...answers.values()].filter(group => group.length > 1)
const report = pages.map(({ text, grams: _, answer, ...page }) => page).sort((a, b) => a.chars - b.chars)
const failures = report.filter((page) => page.chars < 900 || page.h1 !== 1 || (page.images === 0 && !(withheldImageGuides.has(page.url) && page.withheld && page.sources >= 2) && !(officialPhotoFallbackGuides.has(page.url) && page.officialPhotoFallback && page.sources >= 2)) || page.sources === 0 || page.nearest.score > .82)
console.log(JSON.stringify({ audited: report.length, failures, duplicateAnswers, weakest: report.slice(0, 10) }, null, 2))
if (failures.length || duplicateAnswers.length) process.exitCode = 1
