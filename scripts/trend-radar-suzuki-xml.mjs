import { dateJst, parseDate, officialUrl, dateFromUrl } from './trend-radar-evidence.mjs';

export const SUZUKI_RELEASE_XML = 'https://www.suzuki.co.jp/release/release.xml';
const BASE='https://www.suzuki.co.jp/release/';
const escape=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const clean=s=>s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/<[^>]+>/g,' ').replace(/&(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-f]+);/gi,m=>{
  const named={'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&apos;':"'"};
  if(named[m])return named[m];
  const n=m.startsWith('&#x')?parseInt(m.slice(3,-1),16):Number(m.slice(2,-1));
  return Number.isInteger(n)&&n>0&&n<=0x10ffff?String.fromCodePoint(n):m;
}).replace(/\s+/g,' ').trim();
const count=(s,re)=>[...s.matchAll(re)].length;
function requiredField(block,tag){
  const m=[...block.matchAll(new RegExp(`<${tag}>([\\s\\S]*?)<\\/${tag}>`,'g'))];
  if(m.length!==1||!clean(m[0][1]))throw Error(`Suzuki XML missing/duplicate ${tag}`);
  return m[0][1];
}
const fiscalYear=day=>Number(day.slice(0,4))-(day.slice(5,10)<'04-01'?1:0);

// The official release page consumes exactly this feed, grouped April–March.
// Validate the dated window and complete groups before producing any candidates.
// Never infer a successful scan from a homepage or a truncated XML response.
export function parseSuzukiReleaseXml(xml, now, lookbackDays){
  if(typeof xml!=='string'||xml.length>5_000_000||!Number.isInteger(lookbackDays)||lookbackDays<1||lookbackDays>366)throw Error('Suzuki XML invalid input');
  const doc=xml.replace(/^\uFEFF/,'').replace(/<!--[\s\S]*?-->/g,'').trim();
  if(!/^(?:<\?xml[^?]*\?>\s*)?<release>\s*[\s\S]*<\/release>$/.test(doc)||/<!DOCTYPE|<!ENTITY/i.test(doc))throw Error('Suzuki XML invalid document');
  const groups=[...doc.matchAll(/<year\s+id="ad(\d{4})"\s*>([\s\S]*?)<\/year>/g)];
  if(!groups.length||groups.length!==count(doc,/<year\b/g)||groups.length!==count(doc,/<\/year>/g)||new Set(groups.map(g=>g[1])).size!==groups.length)throw Error('Suzuki XML invalid fiscal archive');
  const today=dateJst(now),cutoff=dateJst(new Date(now.getTime()-lookbackDays*86400000));
  const first=fiscalYear(cutoff),last=fiscalYear(today);
  const selected=groups.filter(g=>Number(g[1])>=first&&Number(g[1])<=last);
  if(selected.length!==last-first+1)throw Error('Suzuki XML fiscal year missing');
  const records=[],fiscalYears=[];let oldest=today,newest=cutoff;
  for(const [,year,body] of selected){
    if(clean(requiredField(body,'h1'))!==`${year}年4月～`)throw Error('Suzuki XML fiscal heading mismatch');
    const items=[...body.matchAll(/<item\s+class="(car|motor|marine|corporate)"\s*>([\s\S]*?)<\/item>/g)];
    if(!items.length||items.length!==count(body,/<item\b/g)||items.length!==count(body,/<\/item>/g)||items.length!==count(body,/<link>/g)||items.length!==count(body,/<date>/g)||items.length!==count(body,/<ttl>/g))throw Error('Suzuki XML incomplete fiscal items');
    let previous='9999-12-31';const urls=new Set();
    for(const [,category,item] of items){
      const rawDate=clean(requiredField(item,'date'));
      const date=parseDate(rawDate),day=date&&dateJst(date);
      if(!/^20\d{2}年\d{1,2}月\d{1,2}日$/.test(rawDate)||!day||fiscalYear(day)!==Number(year)||day>previous||day>today)throw Error('Suzuki XML invalid fiscal date/order');
      previous=day; if(day<oldest)oldest=day;if(day>newest)newest=day;
      const title=clean(requiredField(item,'ttl')),rawLink=clean(requiredField(item,'link'));
      // Older archive links may point to legacy external material. All current
      // window entries must be classified; relevant car/corporate links must
      // be on the official release origin and match their dated record.
      if(day<cutoff)continue;
      const url=officialUrl(rawLink,BASE);
      if(!url||!new URL(url).pathname.startsWith('/release/')){
        if(category==='motor'||category==='marine')continue;
        throw Error('Suzuki XML current car/corporate link outside release archive');
      }
      const urlDate=dateFromUrl(url);
      if(!urlDate||dateJst(urlDate)!==day)throw Error('Suzuki XML current link/date mismatch');
      if(urls.has(url))throw Error('Suzuki XML duplicate current release link');
      urls.add(url);records.push({url,title,day,category});
    }
    fiscalYears.push({year:Number(year),items:items.length});
  }
  if(oldest>cutoff)throw Error('Suzuki XML lookback not proven');
  // All recent categories are accounted for; feed title and official link are
  // passed to existing model/announcement rules without changing their scope.
  const html=records.map(r=>`<a href="${escape(r.url)}">${escape(r.title)}</a>`).join('\n');
  if(!records.length)throw Error('Suzuki XML no dated links in window; manual coverage review');
  return {html,coverage:{complete:true,method:'official-frontend-xml',source:SUZUKI_RELEASE_XML,oldest,newest,cutoff,fiscalYears,archiveYears:groups.length,archiveItems:count(doc,/<item\b/g),recentLinks:records.length}};
}
