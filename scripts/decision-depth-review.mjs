// Editorial triage only: offline, read-only, no advertising or index changes.
// Use built HTML, not raw SPA shells. Flags are prompts for manual review,
// not a quality score or a determination of AdSense eligibility.
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { pathsFromSitemap, reviewIntent } from '../src/affiliate-planning.js'

const plain = html => html.replace(/<[^>]*>/g,' ').replace(/&(?:nbsp|amp|quot|lt|gt);/g,' ').replace(/\s+/g,' ').trim()
function editorialBody(html) {
  const main=html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1]
  if (!main) return null
  return main.replace(/<(script|style|nav|header|footer|aside)\b[^>]*>[\s\S]*?<\/\1>/gi,'')
    .replace(/<!--[\s\S]*?-->/g,'')
}
const evidencePatterns={
  decision:/(比較|選ぶ|判断|優先|分け|候補|条件)/,
  verify:/(現車|見積書|契約書|車検証|装備票|整備記録|明細|採寸|実測|診断|適合表|取扱説明書|支払日|販売店)/,
  limits:/(異な|保証し|確定|仮定|対象外|条件によ|限り|適用|個体|年式|装備)/,
}
const independentInsurance=/^(?:[a-z0-9-]+\.)*sonpo\.or\.jp$/i
export function reviewDecisionDepth(html, pagePath) {
  const intent=reviewIntent(pagePath)
  if (!intent) return null
  const body=editorialBody(html)
  if (body===null) return {category:intent.category,flags:['rendered-main-missing'],sourceCount:0}
  const value=plain(body)
  const sources=new Set()
  for(const m of body.matchAll(/<a\b[^>]*\bhref=["'](https?:\/\/[^"']+)["'][^>]*>/gi)) {
    try {
      const u=new URL(m[1].replace(/&amp;/g,'&'))
      if(u.hostname==='carvista.jp'||/(?:^|\.)(?:a8\.net|x\.com|twitter\.com|facebook\.com|instagram\.com|youtube\.com|youtu\.be)$/.test(u.hostname)) continue
      if(/\b(?:affiliate|sponsored)\b/i.test(m[0])||/(?:^|[?&])(?:a8mat|tag|affiliate_id)=/i.test(u.search)) continue
      sources.add(u.hostname)
    } catch {}
  }
  const flags=[]
  for(const [k,re] of Object.entries(evidencePatterns)) if(!re.test(value)) flags.push('review-'+k)
  if(!sources.size) flags.push('review-source-link')
  if(intent.category==='insurance'&&![...sources].some(s=>independentInsurance.test(s))) flags.push('review-insurance-reference')
  return {category:intent.category,flags,sourceCount:sources.size}
}
export function decisionDepthReport(rows) {
  const groups={}
  for(const {path:pagePath,html} of rows) {
    const r=reviewDecisionDepth(html,pagePath)
    if(!r) continue
    const group=groups[r.category]??={pages:0,flagged:0,signals:{},examples:[]}
    group.pages++
    if(r.flags.length) {
      group.flagged++
      for(const flag of r.flags) group.signals[flag]=(group.signals[flag]??0)+1
      if(group.examples.length<5) group.examples.push({path:pagePath,flags:r.flags})
    }
  }
  return {basis:'editorial-review-signals-only',groups,publicationPerformed:false,indexingPerformed:false,outboundRequests:0}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href) {
  const root=path.resolve(process.argv[2]??'dist')
  const urls=pathsFromSitemap(fs.readFileSync(path.join(root,'sitemap.xml'),'utf8'))
  const rows=urls.filter(p=>reviewIntent(p)).map(p=>{
    const file=path.resolve(root,'.'+p)
    if(!file.startsWith(root+path.sep)) throw new Error('Unexpected path')
    return {path:p,html:fs.readFileSync(file,'utf8')}
  })
  console.log(JSON.stringify({...decisionDepthReport(rows),sitemapUrls:urls.length,reviewedCandidates:rows.length},null,2))
}
