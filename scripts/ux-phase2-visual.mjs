/** CarVista phase2 visual enhancements. Pure + fail-closed; no network or mutations.
 * applyPhase2Visual(fullHTML, manifestEntry, { includeLocked: false }) -> {html, applied, reason, kind}.
 * Locked SEO entries are never applied unless explicitly requested for an isolated preview.
 * CSS is exported separately; original content, links, tables and source labels are unmodified.
 */
export const PHASE2_VISUAL_CSS = `
.cv-phase2-visual{margin:12px 0 20px;padding:0;min-width:0;border:0;color:inherit;}
.cv-phase2-visual-title{display:block;font-size:1rem;font-weight:700;margin:0 0 10px;line-height:1.5;}
.cv-phase2-visual-list{display:grid;grid-template-columns:1fr;gap:10px;list-style:none!important;padding:0!important;margin:0!important;}
.cv-phase2-visual-list>li{padding:0!important;margin:0!important;min-width:0;}
.cv-phase2-visual-line{display:flex;align-items:baseline;justify-content:space-between;gap:8px;min-width:0;line-height:1.5;}
.cv-phase2-visual-label{overflow-wrap:anywhere;min-width:0;}
.cv-phase2-visual-value{font-size:1.04rem;font-weight:700;font-variant-numeric:tabular-nums;overflow-wrap:anywhere;text-align:right;flex-shrink:0;max-width:51%;}
.cv-phase2-visual-matrix .cv-phase2-visual-line{display:block;}
.cv-phase2-visual-matrix .cv-phase2-visual-value{display:block;text-align:left;max-width:none;margin-top:2px;font-size:1rem;}
.cv-phase2-visual-track,.cv-phase2-table-track{display:block;height:7px;max-width:100%;width:100%;background:rgba(145,145,145,.24);margin-top:3px;border-radius:2px;overflow:hidden;}
.cv-phase2-visual-fill,.cv-phase2-table-fill{display:block;background:#a5a9b2;width:var(--cv-phase2-pct);height:100%;border-radius:2px;}
.cv-phase2-visual-note{font-size:.84rem;line-height:1.55;margin-top:9px;overflow-wrap:anywhere;color:inherit;opacity:.92;}
.cv-phase2-table-track{height:5px;max-width:160px;margin:4px 0 0;}
@media(max-width:340px){.cv-phase2-visual-line{gap:5px}.cv-phase2-visual-value{font-size:1rem;max-width:50%}.cv-phase2-visual-list{gap:8px}}
@media(forced-colors:active){.cv-phase2-visual-fill,.cv-phase2-table-fill{background:CanvasText}.cv-phase2-visual-track,.cv-phase2-table-track{border:1px solid CanvasText}}
`;
const entities={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',yen:'¥',times:'×',middot:'·',ndash:'–',mdash:'—',hellip:'…',rsquo:'’',lsquo:'‘',rdquo:'”',ldquo:'“'};
const decode=s=>s.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi,(whole,t)=>{
  if(t[0]==='#'){const n=t[1]?.toLowerCase()==='x'?parseInt(t.slice(2),16):parseInt(t.slice(1),10);return Number.isFinite(n)&&n>=0&&n<=0x10ffff?String.fromCodePoint(n):whole;}
  return entities[t.toLowerCase()]??whole;
});
const plain=s=>decode(s.replace(/<!--[\s\S]*?-->/g,'').replace(/<(?:script|style)\b[^>]*>[\s\S]*?<\/(?:script|style)\s*>/gi,'').replace(/<[^>]*>/g,'')).replace(/\s+/g,' ').trim();
const clean=s=>String(s).replace(/\s+/g,' ').trim();
const esc=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const sourceLinks=html=>[...html.matchAll(/<a\b[^>]*\bhref\s*=\s*(["'])(.*?)\1[^>]*>([\s\S]*?)<\/a\s*>/gi)].map(m=>({url:decode(m[2]),label:plain(m[3])}));
function validSources(html,sources){if(!Array.isArray(sources)||!sources.length)return false;const found=sourceLinks(html);return sources.every(src=>found.some(a=>a.url===src.url&&a.label===clean(src.label)));}
const percent=(v,max)=>Math.round(v/max*1000)/10;
const displayValue=s=>{
 const q=String(s).replace(/[,\s]/g,'').replace(/^約/,'');
 let m=q.match(/^(\d+)万(\d*)円$/);if(m)return Number(m[1])*10000+Number(m[2]||0);
 m=q.match(/^(\d+(?:\.\d+)?)(?:円|mm|kg|km\/L|m|kWh|kW|日|人|時間|L)$/i);return m?Number(m[1]):NaN;
};
const numMentioned=(s,v)=>new RegExp(`(?<![\\d.])${String(v).replace(/\./g,'\\.')}(?![\\d.])`).test(s.replaceAll(',',''));
function safeFigure(entry,lead){
 const c=entry.candidate,rows=c.rows; if(!Array.isArray(rows)||rows.length<2||rows.length>6||!c.title||!c.note)return null;
 if(rows.some(r=>!r.label||!r.display||String(r.label).length>96||String(r.display).length>130))return null;
 const isBar=c.kind==='bar';
 if(isBar){
   const proof=[lead,...(entry.additionalProof??[])].join(' ');
   if(rows.some(r=>!Number.isFinite(r.value)||r.value<=0||displayValue(r.display)!==r.value||(!proof.includes(String(r.display))&&!numMentioned(proof,r.value))))return null;
   if(new Set(rows.map(r=>r.value)).size<2)return null;
 }
 const max=isBar?Math.max(...rows.map(r=>r.value)):1;
 const items=rows.map(r=>`<li><div class="cv-phase2-visual-line"><span class="cv-phase2-visual-label">${esc(r.label)}</span><span class="cv-phase2-visual-value">${esc(r.display)}</span></div>${isBar?`<span class="cv-phase2-visual-track" aria-hidden="true"><span class="cv-phase2-visual-fill" style="--cv-phase2-pct:${percent(r.value,max)}%"></span></span>`:''}</li>`).join('');
 // Exact official link stays in existing source section. Caption does not add tracking or external requests.
 const first=entry.sources[0].label,src=first.length<=75?`出典：${first}${entry.sources.length>1?' ほか（ページ内公式資料）':'（ページ内公式資料）'}`:'出典：ページ内公式資料';
 return `<figure class="cv-phase2-visual${isBar?'':' cv-phase2-visual-matrix'}" data-cv-phase2-visual="${c.kind}" aria-label="${esc(c.title)}"><strong class="cv-phase2-visual-title">${esc(c.title)}</strong><ul class="cv-phase2-visual-list">${items}</ul><figcaption class="cv-phase2-visual-note">${esc(c.note)} ${esc(src)}</figcaption></figure>`;
}
const cellsOf=row=>[...row.matchAll(/<(th|td)\b[^>]*>([\s\S]*?)<\/\1\s*>/gi)];
const arrEq=(a,b)=>a.length===b.length&&a.every((v,j)=>v===b[j]);
function upgradeTables(main,candidate){
 const tables=[...main.matchAll(/<table\b[^>]*>[\s\S]*?<\/table\s*>/gi)];let out=main;
 const group=new Map();for(const row of candidate.rows){if(!group.has(row.tableIndex))group.set(row.tableIndex,[]);group.get(row.tableIndex).push(row);}
 const changes=[];
 for(const [idx,targets] of group){const table=tables[idx];if(!table)return null;const rows=[...table[0].matchAll(/<tr\b[^>]*>[\s\S]*?<\/tr\s*>/gi)];if(!rows.length)return null;
  const hdr=cellsOf(rows[0][0]).map(m=>plain(m[2]));const rchanges=[];
  for(const spec of targets){if(!arrEq(hdr,spec.header)||!rows[spec.rowIndex])return null;
   const row=rows[spec.rowIndex],cells=cellsOf(row[0]),cellTexts=cells.map(m=>plain(m[2]));if(!arrEq(cellTexts,spec.cells))return null;
   if(spec.values.length<2||spec.values.length>3||spec.values.some(r=>!Number.isFinite(r.value)||r.value<0||displayValue(r.display)!==r.value||cellTexts[r.columnIndex]!==r.display||hdr[r.columnIndex]!==r.label))return null;
   const max=Math.max(...spec.values.map(r=>r.value));if(!max||new Set(spec.values.map(r=>r.value)).size<2)return null;
   let rhtml=row[0];
   for(const v of [...spec.values].sort((a,b)=>b.columnIndex-a.columnIndex)){
    const cell=cells[v.columnIndex];if(!cell||cell[1].toLowerCase()!=='td')return null;
    const at=cell.index+cell[0].lastIndexOf('</');if(at<0)return null;
    const bar=`<span class="cv-phase2-table-track" data-cv-phase2-visual="table-bars" aria-hidden="true"><span class="cv-phase2-table-fill" style="--cv-phase2-pct:${percent(v.value,max)}%"></span></span>`;
    rhtml=rhtml.slice(0,at)+bar+rhtml.slice(at);
   }
   rchanges.push({at:row.index,len:row[0].length,value:rhtml});
  }
  let thtml=table[0];for(const x of rchanges.sort((a,b)=>b.at-a.at))thtml=thtml.slice(0,x.at)+x.value+thtml.slice(x.at+x.len);changes.push({at:table.index,len:table[0].length,value:thtml});
 }
 for(const x of changes.sort((a,b)=>b.at-a.at))out=out.slice(0,x.at)+x.value+out.slice(x.at+x.len);return out;
}
export function applyPhase2Visual(html,entry,{includeLocked=false}={}){
 const unchanged=reason=>({html,applied:false,reason,kind:entry?.candidate?.kind??null});
 if(typeof html!=='string'||!entry||!entry.candidate)return unchanged('no-candidate');
 if(entry.seoLock&&!includeLocked)return unchanged('seo-lock');
 if(!['ready-candidate','locked-candidate'].includes(entry.status))return unchanged('review-only');
 if(html.includes('data-cv-phase2-visual='))return unchanged('already-enhanced');
 const m=/<main\b[^>]*>[\s\S]*?<\/main\s*>/i.exec(html);if(!m)return unchanged('main-missing');
 if(!validSources(m[0],entry.sources))return unchanged('source-mismatch');
 const c=entry.candidate;let replaced;
 if(c.kind==='bar'||c.kind==='matrix'){
  const sections=[...m[0].matchAll(/<section\b[^>]*>[\s\S]*?<\/section\s*>/gi)];
  const s=sections.find(s=>/\bclass\s*=\s*(["'])[^"']*\bguide-answer\b[^"']*\1/i.test(s[0].slice(0,s[0].indexOf('>')+1)));
  if(!s||!entry.proof||!plain(s[0]).includes(clean(entry.proof)))return unchanged('conclusion-mismatch');
  const full=plain(m[0]);if((entry.additionalProof??[]).some(p=>!full.includes(clean(p))))return unchanged('additional-proof-mismatch');
  const figure=safeFigure(entry,entry.proof);if(!figure)return unchanged('data-validation-failed');
  const h2=/<\/h2\s*>/i.exec(s[0]);if(!h2)return unchanged('anchor-missing');
  const at=s.index+h2.index+h2[0].length;
  replaced=m[0].slice(0,at)+figure+m[0].slice(at);
 }else if(c.kind==='table-bars'){
  replaced=upgradeTables(m[0],c);if(replaced===null)return unchanged('table-mismatch');
 }else{return unchanged('review-only');}
 if(replaced===m[0])return unchanged('no-difference');
 return {html:html.slice(0,m.index)+replaced+html.slice(m.index+m[0].length),applied:true,reason:'applied',kind:c.kind};
}
export const transformPhase2Visual=applyPhase2Visual;
