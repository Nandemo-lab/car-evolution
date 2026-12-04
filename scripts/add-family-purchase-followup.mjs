import { readFileSync, writeFileSync } from 'node:fs'
import { familyPurchaseFollowup } from '../src/data/family-purchase-followup.js'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'
import { nissanGradeRegenerationSupplements } from '../src/data/nissan-grade-regeneration-supplements.js'

const esc = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])
for (const [slug, item] of Object.entries(familyPurchaseFollowup)) {
  const target = new URL(`../${slug}.html`, import.meta.url)
  let html = readFileSync(target, 'utf8')
  const marker = `data-family-followup="${esc(slug)}"`
  if (html.includes(marker)) continue
  const section = `<section ${marker}><h2>${esc(item.heading)}</h2><p>${esc(item.body)}</p><p><a href="${esc(item.href)}">${esc(item.label)}</a></p></section>`
  const isGradeGuide = gradeDecisionGuides.some(guide => guide.slug === slug)
  const nissanFooterSection = nissanGradeRegenerationSupplements[slug]
    ?.find(part => part.before === '<footer class="guide-footer">' && html.includes(part.html))?.html
  // The grade renderer places saved follow-ups before its own navigation
  // section. Match that order so a subsequent source regeneration is stable.
  const anchor = isGradeGuide && html.includes('<section data-phase38-navigation="buyer-intent">')
    ? '<section data-phase38-navigation="buyer-intent">'
    : isGradeGuide && nissanFooterSection
      ? nissanFooterSection
    : '<footer class="guide-footer">'
  if (!html.includes(anchor)) throw new Error(`Missing footer: ${slug}`)
  html = html.replace(anchor, `${section}${isGradeGuide ? '' : '\n'}${anchor}`)
  writeFileSync(target, html)
}
console.log(`${Object.keys(familyPurchaseFollowup).length} existing family comparisons checked`)
