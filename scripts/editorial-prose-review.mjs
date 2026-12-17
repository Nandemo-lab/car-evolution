// Offline editorial review signals only. Complements audit-content-value's
// whole-document gate: repeated boilerplate and specification tables cannot
// by themselves make decision prose look substantial. No fetch, deploy,
// index/noindex change or AdSense eligibility verdict is performed.
import { readFileSync } from 'node:fs'
import { resolve, sep } from 'node:path'
import { pathToFileURL } from 'node:url'

const RULES = Object.freeze({
  sparseUniqueChars: 220, commonBlockMinChars: 20,
  commonBlockMinPages: 5, commonBlockFraction: 0.015,
  shingles: 8, maxFingerprintChars: 6000, sketchSize: 128,
  maxPostingPages: 32, maxCandidatesPerPage: 12, minSketchVotes: 6,
  minPairGrams: 150, minJaccard: 0.72, minContainment: 0.85,
  exampleLimit: 5,
})
const voidTags = new Set('area base br col embed hr img input link meta param source track wbr'.split(' '))
const proseTags = new Set(['p', 'li', 'dd', 'blockquote'])
const ignoredTags = new Set('nav footer aside script style template noscript table form button select textarea figcaption pre code'.split(' '))
const utilityPaths = new Set([
  '/', '/index.html', '/404.html', '/about.html', '/contact.html',
  '/editorial-policy.html', '/privacy.html', '/terms.html', '/sitemap.html',
  '/site-map.html', '/search.html', '/choose-two-vehicles.html',
  '/compare.html', '/compare-specs.html', '/car-list.html',
])
const boilerplateToken = /(?:^|[-_])(?:affiliate|ads?|advertisement|sponsored|cta|sources?|references?|related|share|footer|navigation|next-links|actions|breadcrumb)(?:$|[-_])/i
function attribute(tag, key) {
  const pattern = new RegExp('(?:\\s)' + key + '\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\'|([^\\s>]+))', 'i')
  const found = tag.match(pattern)
  return found ? (found[1] ?? found[2] ?? found[3]) : ''
}
function decode(text) {
  return text.replace(/&(?:#x([0-9a-f]+)|#([0-9]+)|([a-z]+));/gi, (all, hex, dec, named) => {
    if (named) return ({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' '})[named.toLowerCase()] ?? all
    const n = Number.parseInt(hex ?? dec, hex ? 16 : 10)
    return n > 0 && n <= 0x10ffff && !(n >= 0xd800 && n <= 0xdfff) ? String.fromCodePoint(n) : ' '
  })
}
const normalized = s => decode(s).normalize('NFKC').toLowerCase().replace(/[\p{Z}\s、。！？「」『』（）(),.!?]/gu, '')
const countChars = s => [...s].length

// Balanced tag stack over generated static HTML: skip nested template sections,
// not just the first matching closing div. This is deliberately not a browser
// or a generic untrusted-HTML sanitizer; excerpts never leave the report.
export function extractEditorialProse(html) {
  let mainPresent = false, tableCells = 0, controls = 0
  const stack = [], blocks = []
  function finish(frame) {
    if (!frame?.block) return
    const text = normalized(frame.block.all)
    const nonLinkChars = countChars(normalized(frame.block.nonLink))
    // Link-only navigation/source labels are not substantive prose. Retain
    // ordinary sentences containing supporting links.
    if (countChars(text) >= 12 && nonLinkChars >= 8) blocks.push(text)
  }
  const markup = String(html).replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '')
  for (const match of markup.matchAll(/<!--[\s\S]*?-->|<(?:"[^"]*"|'[^']*'|[^'">])*>|[^<]+|</g)) {
    const token = match[0]
    if (token.startsWith('<!--')) continue
    if (token.startsWith('<')) {
      const closing = token.match(/^<\/\s*([a-z][\w:-]*)/i)
      if (closing) {
        const at = stack.map(frame => frame.tag).lastIndexOf(closing[1].toLowerCase())
        if (at >= 0) while (stack.length > at) finish(stack.pop())
        continue
      }
      const opening = token.match(/^<\s*([a-z][\w:-]*)/i)
      if (!opening) continue
      const tag = opening[1].toLowerCase(), parent = stack.at(-1)
      if (tag === 'main') mainPresent = true
      const inMain = tag === 'main' || Boolean(parent?.inMain)
      const classes = attribute(token, 'class').split(/\s+/)
      const id = attribute(token, 'id')
      const role = attribute(token, 'role').toLowerCase()
      const ownSkip = ignoredTags.has(tag) ||
        ['navigation','contentinfo','complementary','banner'].includes(role) ||
        attribute(token,'aria-hidden').toLowerCase() === 'true' ||
        /\s(?:hidden|inert)(?=\s|=|\/?>)/i.test(token) ||
        [...classes,id].some(s => boilerplateToken.test(s)) ||
        (tag === 'header' && !classes.some(s => /(?:^|[-_])hero(?:$|[-_])/.test(s)))
      // Counters provide context for reviewers of a sparse prose flag: they
      // are not themselves evidence of unique decision prose.
      if (inMain && !parent?.skip && tag === 'table') tableCells++
      if (inMain && !parent?.skip && ['form','input','select'].includes(tag)) controls++
      const skip = Boolean(parent?.skip) || ownSkip
      const answerSpan = tag === 'span' && parent?.answer
      const frame = {
        tag, inMain, skip, link:tag === 'a' || Boolean(parent?.link),
        answer:classes.includes('lc-answer') || classes.includes('guide-answer'),
        block:inMain && !skip && (proseTags.has(tag) || answerSpan) ? {all:'',nonLink:''} : null,
      }
      if (!voidTags.has(tag) && !/\/\s*>$/.test(token)) stack.push(frame)
      continue
    }
    const current = stack.at(-1)
    if (!current?.inMain || current.skip) continue
    const owner = [...stack].reverse().find(frame => frame.block)
    if (!owner) continue
    owner.block.all += token
    if (!current.link) owner.block.nonLink += token
  }
  while (stack.length) finish(stack.pop())
  return { mainPresent, blocks, tableCount: tableCells, controlSections:controls }
}

function hashGram(s) {
  let h = 0x811c9dc5
  for (let i=0;i<s.length;i++) h = Math.imul(h ^ s.charCodeAt(i),0x01000193)
  return h >>> 0
}
function fingerprints(blocks) {
  const grams = new Set()
  let remaining = RULES.maxFingerprintChars
  for (const block of blocks) {
    if (remaining <= 0) break
    const chunk = block.slice(0, remaining)
    for (let i=0;i+RULES.shingles<=chunk.length;i++) grams.add(hashGram(chunk.slice(i,i+RULES.shingles)))
    remaining -= chunk.length
  }
  return grams
}
function overlap(a,b) {
  const smaller = a.size < b.size ? a : b, larger = smaller === a ? b : a
  let common = 0
  for (const gram of smaller) if (larger.has(gram)) common++
  return { jaccard:common / Math.max(1,a.size+b.size-common), containment:common / Math.max(1,smaller.size) }
}
function reviewGroup(p) { return p.startsWith('/cars/') ? 'model-hub' : 'article' }
function isSitemapPath(p) { return p === '/' || /^\/(?:[a-z0-9-]+\/)*[a-z0-9-]+\.html$/.test(p) }
function addExample(bag, key, example) {
  const rows = bag[key] ??= []
  if (rows.length < RULES.exampleLimit) rows.push(example)
}

export function editorialProseReport(rows) {
  const pages = [], seen = new Set(), excluded = []
  for (const row of rows) {
    if (!isSitemapPath(row.path) || seen.has(row.path)) throw new Error('Unexpected or duplicate sitemap path')
    seen.add(row.path)
    if (utilityPaths.has(row.path)) { excluded.push(row.path); continue }
    const extracted = extractEditorialProse(row.html)
    const distinct = [...new Set(extracted.blocks)]
    pages.push({path:row.path, group:reviewGroup(row.path), extracted, distinct})
  }
  pages.sort((a,b)=>a.path.localeCompare(b.path,'en'))
  const rendered = pages.filter(p=>p.extracted.mainPresent).length
  const sharedAt = Math.max(RULES.commonBlockMinPages,Math.ceil(rendered * RULES.commonBlockFraction))
  const occurrences = new Map()
  for (const p of pages) for (const block of p.distinct) {
    if (countChars(block) < RULES.commonBlockMinChars) continue
    occurrences.set(block,(occurrences.get(block)??0)+1)
  }
  const reusable = new Set([...occurrences].filter(([,n])=>n>=sharedAt).map(([s])=>s))
  const postings = new Map(), flags = pages.map(()=>new Set())
  let truncatedPages = 0
  for (let i=0;i<pages.length;i++) {
    const page = pages[i]
    const unique = page.distinct.filter(s=>!reusable.has(s))
    page.proseChars = page.distinct.reduce((sum,s)=>sum+countChars(s),0)
    page.uniqueProseChars = unique.reduce((sum,s)=>sum+countChars(s),0)
    page.boilerplateChars = page.proseChars-page.uniqueProseChars
    if (!page.extracted.mainPresent) flags[i].add('rendered-main-missing')
    else if (page.uniqueProseChars < RULES.sparseUniqueChars) flags[i].add('sparse-unique-prose')
    if (page.boilerplateChars>=RULES.sparseUniqueChars && page.boilerplateChars>=page.proseChars*0.5)
      flags[i].add('repeated-prose-dominates')
    if (unique.reduce((n,s)=>n+s.length,0)>RULES.maxFingerprintChars) truncatedPages++
    page.grams = fingerprints(unique)
    page.sketch = [...page.grams].sort((a,b)=>a-b).slice(0,RULES.sketchSize)
    if (page.grams.size<RULES.minPairGrams) continue
    for(const gram of page.sketch) {
      const owners=postings.get(gram)??[]
      owners.push(i); postings.set(gram,owners)
    }
  }
  // Capped inverted sketches nominate a small number of plausible pairs.
  // High-frequency postings are deliberately discarded rather than building
  // an all-pages pair matrix; candidate coverage is approximate.
  let skippedCommonPostings = 0, comparedPairs = 0, overlappingPairs = 0
  for(const owners of postings.values()) if(owners.length>RULES.maxPostingPages) skippedCommonPostings++
  const checked = new Set(), overlapExamples=[]
  for(let i=0;i<pages.length;i++) {
    const page=pages[i], votes=new Map()
    if(page.grams.size<RULES.minPairGrams) continue
    for(const gram of page.sketch) {
      const owners=postings.get(gram)
      if(!owners||owners.length>RULES.maxPostingPages) continue
      for(const j of owners) if(j!==i) votes.set(j,(votes.get(j)??0)+1)
    }
    for(const [j] of [...votes].filter(([,n])=>n>=RULES.minSketchVotes)
      .sort((a,b)=>b[1]-a[1]||a[0]-b[0]).slice(0,RULES.maxCandidatesPerPage)) {
      const key=Math.min(i,j)+':'+Math.max(i,j)
      if(checked.has(key)) continue
      checked.add(key); comparedPairs++
      const score=overlap(page.grams,pages[j].grams)
      if(score.jaccard<RULES.minJaccard||score.containment<RULES.minContainment) continue
      flags[i].add('near-overlap-decision-prose');flags[j].add('near-overlap-decision-prose');overlappingPairs++
      if(overlapExamples.length<RULES.exampleLimit) overlapExamples.push({
        paths:[page.path,pages[j].path].sort(),
        jaccard:Number(score.jaccard.toFixed(3)),containment:Number(score.containment.toFixed(3))
      })
    }
  }
  const groups={}, signals={}, examples={}
  for(let i=0;i<pages.length;i++) {
    const p=pages[i], group=groups[p.group]??={pages:0,flagged:0,signals:{}}
    group.pages++
    if(flags[i].size) group.flagged++
    for(const flag of flags[i]) {
      group.signals[flag]=(group.signals[flag]??0)+1
      signals[flag]=(signals[flag]??0)+1
      addExample(examples,flag,{path:p.path,group:p.group,uniqueProseChars:p.uniqueProseChars,
        removedCommonProseChars:p.boilerplateChars,tableCount:p.extracted.tableCount,controlSections:p.extracted.controlSections})
    }
  }
  return {basis:'offline-editorial-review-signals-only', limitations:[
    'Flags prompt manual review; tables and calculators can be independently useful. A sparse or similar result is not an AdSense decision.',
    'Common exact prose blocks are removed corpus-wide; shared official facts, legitimate model variants and source cautions may still merit review, not removal.',
    'Candidate overlap is approximate, with capped postings, sketches and text; absence of flags is not proof of originality or completeness.',
  ],rules:{...RULES,commonBlockPageThreshold:sharedAt},sitemapUrls:seen.size,
    reviewedPages:pages.length,excludedUtilityPages:excluded.length,renderedPages:rendered,
    commonExactBlocks:reusable.size,truncatedFingerprintPages:truncatedPages,
    skippedCommonPostings,comparedPairs,overlappingPairs,flaggedPages:flags.filter(f=>f.size).length,
    groups,signals,examples,overlapExamples,
    publicationPerformed:false,indexingPerformed:false,outboundRequests:0}
}

export function reviewBuiltSitemap(root) {
  const base=resolve(root)
  const sitemap=readFileSync(resolve(base,'sitemap.xml'),'utf8')
  const paths=[]
  for(const match of sitemap.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)) {
    const url=new URL(match[1])
    if(url.origin!=='https://carvista.jp'||url.search||url.hash||url.username||url.password||!isSitemapPath(url.pathname))
      throw new Error('Unexpected sitemap location')
    paths.push(url.pathname)
  }
  if(!paths.length) throw new Error('No sitemap locations')
  return editorialProseReport(paths.map(p=>{
    if(utilityPaths.has(p)) return {path:p,html:''}
    const file=resolve(base,'.'+p)
    if(!file.startsWith(base+sep)) throw new Error('Unexpected location')
    return {path:p,html:readFileSync(file,'utf8')}
  }))
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  console.log(JSON.stringify(reviewBuiltSitemap(process.argv[2]??'dist'),null,2))
