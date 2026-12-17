// Offline only: reconcile a single manually exported Search Console examples CSV
// with the verified release inventory. A sampled export is not a coverage count.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
const ORIGIN='https://carvista.jp'
const PRIORITY={
  'not-found':'Check HTTP status and intended canonical; restore only published URLs.',
  'soft-404':'Inspect useful content and actual response; never return 200 for missing content.',
  'duplicate':'Inspect Google-selected and declared canonical; compare duplicate intent.',
  'crawled-not-indexed':'Evaluate query intent, distinctive value, sourcing and internal links.',
  'discovered-not-indexed':'Inspect discoverability, canonical links and server availability.',
  'redirect':'Verify intended redirect destination; do not request indexing of aliases.',
  'noindex':'Check intended indexability and response directives.',
  'other':'Inspect the precise Search Console reason and representative URL individually.',
}
export function parseCsv(input){
  const text=input.replace(/^\uFEFF/,'')
  let rows=[],row=[],cell='',quoted=false,closed=false
  const flush=()=>{row.push(cell);cell='';closed=false}
  for(let i=0;i<text.length;i++){
    const ch=text[i]
    if(quoted){
      if(ch==='"' && text[i+1]==='"'){cell+='"';i++}
      else if(ch==='"'){quoted=false;closed=true}
      else cell+=ch
      continue
    }
    if(ch==='"'){assert(!cell&&!closed,'Malformed CSV quote');quoted=true;continue}
    if(ch===','){flush();continue}
    if(ch==='\r'||ch==='\n'){if(ch==='\r'&&text[i+1]==='\n')i++;flush();if(row.some(Boolean))rows.push(row);row=[];continue}
    assert(!closed,'Malformed CSV after quote');cell+=ch
  }
  assert(!quoted,'Unclosed CSV quote')
  if(cell||row.length){flush();if(row.some(Boolean))rows.push(row)}
  assert(rows.length>0,'CSV is empty')
  const count=rows[0].length
  assert(rows.every(r=>r.length===count),'Inconsistent CSV column count')
  return rows
}
function canonicalPath(value){
  const url=new URL(value)
  assert(url.origin===ORIGIN&&!url.search&&!url.hash&&!url.username&&!url.password,'Invalid inventory URL')
  return url.pathname
}
export function inventory(xml,deferred,aliases=[]){
  const published=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([,href])=>canonicalPath(href))
  assert(published.length&&new Set(published).size===published.length,'Empty or duplicate sitemap')
  const known=(rows)=>new Set(rows.map(path=>{assert(typeof path==='string'&&path.startsWith('/')&&!path.startsWith('//'),'Invalid inventory path');assert.equal(canonicalPath(ORIGIN+path),path);return path}))
  const result={published:known(published),held:known(deferred),aliases:known(aliases)}
  assert(result.held.size===deferred.length&&result.aliases.size===aliases.length,'Duplicate paths')
  for(const path of result.held)assert(!result.published.has(path)&&!result.aliases.has(path),'Inventory overlap')
  for(const path of result.aliases)assert(!result.published.has(path),'Alias in sitemap')
  return result
}
export function triage(csv,inv,reason){
  assert(Object.hasOwn(PRIORITY,reason),'Unknown reason; use other if unsure')
  const [header,...rows]=parseCsv(csv)
  const col=header.findIndex(x=>x.trim().toLowerCase()==='url')
  assert(col>=0,'No URL column; export example URLs, not chart totals')
  const groups={published:[],held:[],aliases:[],unlisted:[],variant:[],external:[],invalid:[]}
  const seen=new Set()
  let duplicateRows=0
  for(const row of rows){
    const input=row[col].trim()
    if(seen.has(input)){duplicateRows++;continue}
    seen.add(input)
    let u
    try{u=new URL(input)}catch{groups.invalid.push(input);continue}
    if(u.origin!==ORIGIN||u.username||u.password){groups.external.push(u.origin);continue}
    if(u.search||u.hash){groups.variant.push(u.pathname);continue}
    const key=inv.published.has(u.pathname)?'published':inv.held.has(u.pathname)?'held':inv.aliases.has(u.pathname)?'aliases':'unlisted'
    groups[key].push(u.pathname)
  }
  return {
    reason,coverageCountKnown:false,exampleRows:rows.length,duplicates:duplicateRows,
    inventory:{published:inv.published.size,held:inv.held.size,aliases:inv.aliases.size},
    groups:Object.fromEntries(Object.entries(groups).map(([k,rows])=>[k,{count:rows.length,examples:k==='invalid'?[]:rows.slice(0,10)}])),
    nextAction:PRIORITY[reason],
    note:'Sampled export only; no live HTTP, Google index-status or indexing requests performed. Held paths and aliases are not indexing targets.',
  }
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===resolve(process.argv[1])){
  const [csv,sitemap,selection,reason,aliasReport]=process.argv.slice(2)
  assert(csv&&sitemap&&selection&&reason,'Usage: node scripts/gsc-indexing-triage.mjs examples.csv verified-sitemap.xml selection.json REASON [verified-alias-report.json]')
  const readJson=path=>JSON.parse(readFileSync(path,'utf8'))
  const aliases=aliasReport?readJson(aliasReport).sources:[]
  const inv=inventory(readFileSync(sitemap,'utf8'),readJson(selection).deferred,aliases)
  console.log(JSON.stringify(triage(readFileSync(csv,'utf8'),inv,reason),null,2))
}
