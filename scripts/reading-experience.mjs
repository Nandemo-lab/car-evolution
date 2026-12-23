import {readFileSync} from 'node:fs';
import {relative} from 'node:path';
import {applyDesignPolish} from './design-polish-r5.mjs';
const here=(file)=>readFileSync(new URL(file,import.meta.url),'utf8');
const publicPaths=new Set(JSON.parse(here('../docs/operations/ux-20261222-public-paths.json')));
const protectedPaths=new Set(JSON.parse(here('../docs/operations/ux-20261222/locked-preview-manifest.json')).map(x=>x.path));
const custom=new Set(['choose-two-vehicles','compare-voxy-noah','nbox-jf5-delicamini-ba-daytrip','nbox-jf5-spacia-mk94-family-cargo','vezel-rv-cx5-kf-stroller-cargo','wagonrsmile-none-jg3-door-choice','prius60-harrier80-commute-space','noah90-sienta10-efour-seven-garage-family','cx5-kf-2020-proactive-vs-black-tone','kicks-p16-rock-creek-vs-x','cx5-kf-gas-vs-diesel-2020','cx5-kf-field-journey-vs-sports-appearance','harrier80-corollacross-family-boarding','elgrand-e53-2026-x-vs-g-e4orce-family','alphard-10-2005-mx-l-side-lift-drive-access'].map(s=>'/'+s+'.html'));
const css=`
main[data-cv-reading] .cv-reading-block{margin-block:10px 15px}
main[data-cv-reading] .cv-reading-block>p{margin:0 0 .72em;line-height:1.78;max-width:70ch}
main[data-cv-reading] .cv-reading-block>p:last-child{margin-bottom:0}
main[data-cv-reading] .cv-reading-answer .cv-reading-block>p:first-child{font-size:clamp(17px,1.8vw,21px);font-weight:700;line-height:1.55;color:#f3f6fb}
main[data-cv-reading] .cv-reading-answer .cv-reading-block>p+ p{padding-top:10px;border-top:1px solid #31455e}
main[data-cv-reading] .cv-reading-number{font-weight:700;color:#d9ff52;font-variant-numeric:tabular-nums;letter-spacing:-.015em}
main[data-cv-reading] .cv-reading-answer .cv-reading-number{font-size:1.12em}
main[data-cv-reading] table.cv-reading-table th{vertical-align:top;line-height:1.55}
main[data-cv-reading] table.cv-reading-table td{vertical-align:top;line-height:1.65;overflow-wrap:anywhere}
main[data-cv-reading] table.cv-reading-two tbody tr> :first-child{font-weight:700;color:#ecf4fa}
@media(max-width:699px){main[data-cv-reading] table.cv-reading-table th,main[data-cv-reading] table.cv-reading-table td{padding:10px 8px}main[data-cv-reading] table.cv-reading-two tbody tr> :first-child{width:36%}}
`;
const homeCss=`
#home.home-roadbook .cv-home-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px;max-width:1120px;margin:0 auto 12px;padding-inline:var(--d-pad);position:relative}
#home.home-roadbook .cv-home-actions a{display:flex;align-items:center;justify-content:space-between;gap:8px;text-decoration:none;min-height:48px;padding:9px 12px;border:1px solid #536781;border-radius:4px;font-size:14px;font-weight:700;color:#eff5fa;background:#15253a}
#home.home-roadbook .cv-home-actions a:first-child{background:#d9ff52;color:#101d29;border-color:#d9ff52}
#home.home-roadbook .cv-home-actions a:focus-visible{outline:2px solid #d9ff52;outline-offset:3px}
#home.home-roadbook #model-results:not(:empty){max-height:min(44vh,400px);overflow:auto;overscroll-behavior:contain;scrollbar-width:thin}
#home.home-roadbook #model-results [role=option]{min-height:48px}
@media(max-width:699px){#home.home-roadbook .home-hero{grid-template-rows:49px auto auto;gap:0}#home.home-roadbook .home-hero picture{width:100%;aspect-ratio:16/9;min-height:0;height:auto}#home.home-roadbook .home-hero-image{width:100%;height:100%;object-fit:contain;object-position:center;background:#091321}#home.home-roadbook .cv-home-actions{padding-inline:var(--d-pad);margin-top:8px;margin-bottom:12px}#home.home-roadbook .cv-home-actions a{padding:8px;font-size:13px;line-height:1.45}}
@media(min-width:700px){#home.home-roadbook .home-discovery{align-items:start}#home.home-roadbook .cv-home-actions{grid-template-columns:repeat(2,minmax(0,220px));justify-content:start;margin-top:12px;margin-bottom:18px}}
`;
const voidTags=new Set('area base br col embed hr img input link meta param source track wbr'.split(' '));
function parse(s){const root={tag:'#root',children:[],start:0,close:s.length,end:s.length},stack=[root];const re=/<!--[\s\S]*?-->|<![^>]*>|<\/?[A-Za-z][\w:-]*(?:"[^"]*"|'[^']*'|[^'">])*?>/g;for(let m;(m=re.exec(s));){const raw=m[0];if(raw.startsWith('<!'))continue;const tag=/^<\/?([\w:-]+)/.exec(raw)[1].toLowerCase();if(raw.startsWith('</')){const n=stack.pop();if(!n||n.tag!==tag)return null;n.close=m.index;n.end=re.lastIndex;continue}const n={tag,raw,start:m.index,contentStart:re.lastIndex,close:re.lastIndex,end:re.lastIndex,children:[]};stack.at(-1).children.push(n);if(voidTags.has(tag)||/\/\s*>$/.test(raw))continue;if(['script','style','textarea','title'].includes(tag)){const end=new RegExp('</'+tag+'\\s*>','ig');end.lastIndex=re.lastIndex;const close=end.exec(s);if(!close)return null;n.close=close.index;n.end=end.lastIndex;re.lastIndex=end.lastIndex;continue}stack.push(n)}return stack.length===1?root:null}
const cls=(n,c)=>(n.raw?.match(/\bclass="([^"]*)"/)?.[1]||'').split(/\s+/).includes(c);
const blocked=(n)=>['form','details','script','style','textarea','nav','footer','header','button','label','pre','table'].includes(n.tag)||/\b(?:data-(?:referral|offer|partner|placement|slot|managed-affiliate|affiliate-page-disclosure)|class="[^\"]*(?:offer-compare|affiliate|advertis|source-link|source-note))/.test(n.raw||'');
const num=/\b\d{1,3}(?:,\d{3})+(?:\.\d+)?(?:円|万円|mm|kg|km\/L|km\/l|L|%|％)|\b\d+(?:\.\d+)?\s?(?:万円|円|mm|kg|km\/L|km\/l|km|m|L|リットル|%|％)(?![A-Za-z0-9])/g;
const highlight=s=>s.replace(num,x=>'<strong class="cv-reading-number">'+x+'</strong>');
const textlen=s=>s.replace(/&(?:#x?[\da-f]+|\w+);/gi,'X').length;
function quarters(raw){const pieces=raw.match(/[^。]*。|[^。]+$/g)||[];if(pieces.length<2)return [raw];const parts=[];let group='';for(const p of pieces){if(group&&textlen(group+p)>140){parts.push(group);group=''}group+=p}if(group)parts.push(group);return parts.join('')===raw?parts:[raw]}
function addStyle(s,style,id){return s.replace('</head>',`<style ${id}>${style}</style></head>`)}
export function applyReadingExperience(html,path){
 path=path==='/index.html'?'/':path;
 if(!publicPaths.has(path)||protectedPaths.has(path)||custom.has(path)||['/editorial-policy.html','/privacy.html','/about.html','/contact.html'].includes(path)||html.includes('data-cv-reading'))return {html,report:{status:'preserved'}};
 if(path==='/'){
  const c=/<a class="roadbook-hero-cta" href="#home-evolution">[\s\S]*?<\/a>/.exec(html);if(!c)return {html,report:{status:'home-structure-mismatch'}};
  html=html.replace(c[0],'').replace('</header>',`</header><div class="cv-home-actions" aria-label="クルマを探す"><a href="#home-evolution">VOXYの進化を見る <span aria-hidden="true">↓</span></a><a href="#all-cars">車種から探す <span aria-hidden="true">›</span></a></div>`);
  return {html:addStyle(html,homeCss,'data-cv-reading-home'),report:{status:'home',changes:2}};
 }
 if(path.startsWith('/cars/')||!/<main\b[^>]*data-cv-ux="(?:guide|cost|calculator|comparison)"/.test(html))return {html,report:{status:'other'}};
 const m=/<main\b[^>]*>[\s\S]*?<\/main>/.exec(html);if(!m)return {html,report:{status:'missing-main'}};
 const raw=m[0],t=parse(raw);if(!t)return {html,report:{status:'parse-not-safe'}};
 const edits=[],report={status:'no-safe-target',split:0,answerParagraphs:0,numbers:0,tables:0,maxBefore:0,maxAfter:0};
 let target=false;
 function visit(n,answer=false,skip=false){
  const isAnswer=cls(n,'guide-answer')||cls(n,'lc-answer');const active=answer||isAnswer;
  if(skip||blocked(n))return;
  if(n.tag==='p'&&/^<p\s*>$/.test(n.raw)){
   const original=raw.slice(n.contentStart,n.close);
   // Links and small inline emphasis are indivisible spans. Split only text
   // outside their tags, so each exact anchor and its original text survives.
   const safeInline=c=>['a','strong','em','b','i','small','span','code','sup','sub'].includes(c.tag)&&!/(?:\bid|\bdata-[\w-]+|\bon[a-z]+)\s*=/i.test(c.raw)&&c.children.every(safeInline);
   if(n.children.every(safeInline)){
    const pieces=[];let cursor=n.contentStart,part='';
    const appendText=text=>{for(const chunk of text.match(/[^。]*。|[^。]+$/g)||[]){part+=chunk;if(chunk.endsWith('。')){pieces.push(part);part=''}}};
    for(const child of n.children){appendText(raw.slice(cursor,child.start));part+=raw.slice(child.start,child.end);cursor=child.end}appendText(raw.slice(cursor,n.close));if(part)pieces.push(part);
    const length=textlen(original.replace(/<[^>]*>/g,''));report.maxBefore=Math.max(report.maxBefore,length);
    if(length>180&&pieces.join('')===original){target=true;const parts=[];let group='';for(const piece of pieces){if(group&&textlen((group+piece).replace(/<[^>]*>/g,''))>140){parts.push(group);group=''}group+=piece}if(group)parts.push(group);
     // In a paragraph containing links, leave all inline HTML and labels exact.
     // Numeric emphasis is reserved for entirely plain text paragraphs.
     const hits=active&&!n.children.length?[...original.matchAll(num)].length:0;
     if(parts.length>1||hits){const markup='<div class="cv-reading-block">'+parts.map(p=>'<p>'+(hits?highlight(p):p)+'</p>').join('')+'</div>';edits.push({start:n.start,end:n.end,value:markup});report.split+=Number(parts.length>1);report.answerParagraphs+=Number(active);report.numbers+=hits;}
    }
   }
  }
  if(isAnswer)edits.push({start:n.start,end:n.contentStart,value:n.raw.replace(/class="/,'class="cv-reading-answer '),isLabel:true});
  for(const c of n.children)visit(c,active,false);
 }
 visit(t);
 if(!target||!edits.some(e=>!e.isLabel))return {html,report};
 // Improve existing tables without copying, renaming, or recalculating any data.
 // Do not alter forms, advertising sections, interactive tables or tables with spans.
 function tables(n,skip=false){if(skip||(['form','details','nav','footer','script','style'].includes(n.tag))||/data-(?:affiliate|managed-affiliate|offer|referral|placement|slot)/.test(n.raw||''))return;
  if(n.tag==='table'){
   const body=raw.slice(n.start,n.end);if(/<(?:input|button|form|select|script)\b|\b(?:rowspan|colspan|id|data-[\w-]+)=/i.test(body))return;
   const rows=[];const collect=x=>{if(x.tag==='tr')rows.push(x.children.filter(c=>['td','th'].includes(c.tag)).length);else x.children.forEach(collect)};collect(n);if(rows.length<2||!rows.every(x=>x===rows[0])||![2,3].includes(rows[0]))return;
   const extra='cv-reading-table'+(rows[0]===2?' cv-reading-two':'');const tagged=/class="/.test(n.raw)?n.raw.replace('class="','class="'+extra+' '):n.raw.replace(/>$/,' class="'+extra+'">');edits.push({start:n.start,end:n.contentStart,value:tagged});report.tables++;return;
  }n.children.forEach(c=>tables(c,false));
 }tables(t);
 let out=raw;for(const edit of edits.sort((a,b)=>b.start-a.start))out=out.slice(0,edit.start)+edit.value+out.slice(edit.end);
 out=out.replace('<main','<main data-cv-reading');
 report.status='reflowed';
 return {html:addStyle(html.slice(0,m.index)+out+html.slice(m.index+raw.length),css,'data-cv-reading-style'),report};
}
// Put related content before the footer. Only move the footer within its
// current parent; never cross a form, advertisement, script or unknown node.
export function repairFooterOrder(html,path){
 path=path==='/index.html'?'/':path;
 if(!publicPaths.has(path)||protectedPaths.has(path)||html.includes('data-cv-footer-order'))return {html,changed:false};
 const m=/<main\b[^>]*>[\s\S]*?<\/main>/.exec(html);if(!m)return {html,changed:false};
 const raw=m[0],t=parse(raw),main=t?.children.find(n=>n.tag==='main');if(!main)return {html,changed:false};
 const ix=main.children.findIndex(n=>n.tag==='footer');if(ix<0)return {html,changed:false};
 const footer=main.children[ix],tail=[];
 for(const n of main.children.slice(ix+1)){if(n.tag!=='section'||/\bdata-(?:affiliate|managed-affiliate|offer|referral|placement|slot)\b|<(?:script|form|iframe)\b/i.test(raw.slice(n.start,n.end)))break;tail.push(n)}
 if(!tail.length)return {html,changed:false};
 const last=tail.at(-1);let between=raw.slice(footer.end,last.end);
 const kind=main.raw.match(/data-cv-ux="([^"]+)"/)?.[1];
 const className=kind==='comparison'?'lc-section':kind==='guide'||kind==='cost'?'cv-tail-guide':'cv-tail-related';
 for(const n of [...tail].reverse()){
  if(cls(n,className))continue;
  const tag=/class="/.test(n.raw)?n.raw.replace('class="','class="'+className+' '):n.raw.replace(/>$/,' class="'+className+'">');
  const off=n.start-footer.end;between=between.slice(0,off)+tag+between.slice(off+n.raw.length)
 }
 const rearranged=raw.slice(0,footer.start)+between+'\n'+raw.slice(footer.start,footer.end)+raw.slice(last.end);
 const fixCss='.cv-tail-guide,.cv-tail-related{margin:24px auto;padding:16px clamp(12px,3vw,24px);max-width:960px;border-top:1px solid #536781;line-height:1.65}.cv-tail-guide :is(h2,h3),.cv-tail-related :is(h2,h3){margin:0 0 10px;font-size:clamp(18px,2vw,23px)}.cv-tail-guide ul,.cv-tail-related ul{padding-inline-start:1.2em}.cv-tail-guide a,.cv-tail-related a{overflow-wrap:anywhere}';
 return {html:addStyle(html.slice(0,m.index)+rearranged+html.slice(m.index+raw.length),fixCss,'data-cv-footer-order'),changed:true,sections:tail.length};
}
export function readingExperiencePlugin(root){return {name:'carvista-reading-experience',transformIndexHtml:{order:'post',handler(html,ctx){if(!ctx.filename)return html;const route='/'+relative(root,ctx.filename).replaceAll('\\','/');return applyDesignPolish(applyReadingExperience(repairFooterOrder(html,route).html,route).html,route).html}}}}
