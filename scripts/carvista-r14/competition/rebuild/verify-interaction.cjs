const {start,serve}=require('../journey/browser-server.cjs'),fs=require('fs'),assert=require('node:assert/strict');
const root=process.argv[2],baseline=process.argv[3],out=process.argv[4];
if(!root||!baseline||!out)throw Error('usage: verify-interaction.cjs CORRECTED_STAGE ORIGINAL_OFFICIAL_JOURNEY EVIDENCE_DIR');
fs.mkdirSync(out,{recursive:true});
(async()=>{const s=await start(root),old=await serve(baseline),rows=[];
try{for(let w of [390,1440]){const c=await s.context(w);await c.unroute('**/*');await c.route('**/*',r=>[s.origin,old.origin].some(u=>r.request().url().startsWith(u+'/'))?r.continue():r.abort());
for(let slug of ['voxy','n-box']){const p=await c.newPage(),q=await c.newPage();let errors=[],rec={w,slug};p.on('pageerror',e=>errors.push(e.message));try{
await Promise.all([p.goto(s.origin+'/cars/'+slug+'.html',{waitUntil:'domcontentloaded'}),q.goto(old.origin+'/cars/'+slug+'.html',{waitUntil:'domcontentloaded'})]);
await p.waitForSelector('#car-page[data-cv-rebuild-ready]');await q.waitForSelector('.timeline-item');
const read=async page=>page.locator('#hero-image').evaluate(async e=>{await e.decode().catch(()=>{});const r=e.getBoundingClientRect(),f=e.closest('[data-cv-hero-frame]').getBoundingClientRect(),cs=getComputedStyle(e);return {src:e.getAttribute('src'),w:r.width,h:r.height,x:r.x,y:r.y,fit:cs.objectFit,pos:cs.objectPosition,transform:cs.transform,filter:cs.filter,frameW:f.width,frameH:f.height};});
let [a,b]=await Promise.all([read(p),read(q)]);rec.geometry=JSON.stringify(a)===JSON.stringify(b);rec.old=b;rec.new=a;
rec.thumb=await p.locator('.timeline-thumb').first().evaluate(e=>({w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height}));
const target=await p.locator('.timeline-item').first().locator('.timeline-model').innerText();
await p.evaluate(()=>{document.querySelector('.timeline-item').click();document.querySelector('.cv-rep-zoom').click()});
assert.equal(await p.locator('dialog[open]').count(),0,'Rapid switching must not open stale modal');
await p.waitForFunction(()=>document.querySelector('.timeline-item').getAttribute('aria-pressed')==='true' && !document.querySelector('.cv-rep-zoom').disabled);
assert.equal(await p.locator('#detail-title').innerText(),target);
await p.locator('.cv-rep-zoom').click();const dlg=p.locator('dialog[open]');assert(await dlg.isVisible());assert.match(await dlg.locator('h2').innerText(),new RegExp(target.replace(/[.*+?^$${}()|[\]\\]/g,'\\$&')));
const src=await p.locator('#detail-image').evaluate(i=>i.src);assert.equal(await dlg.locator('img').evaluate(i=>i.src),src);rec.modal=target;await p.screenshot({path:out+'/'+slug+'-modal-'+w+'.png'});await p.keyboard.press('Escape');
const link=p.locator('[data-generation-candidates]');await link.waitFor({state:'visible'});rec.contrast=await link.evaluate(e=>{const rgb=c=>c.match(/[\d.]+/g).slice(0,3).map(x=>Number(x)/255),l=c=>rgb(c).map(x=>x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4)).reduce((p,v,i)=>p+v*[.2126,.7152,.0722][i],0),s=getComputedStyle(e);return (Math.max(l(s.color),l(s.backgroundColor))+.05)/(Math.min(l(s.color),l(s.backgroundColor))+.05)});assert(rec.contrast>=4.5);
await p.locator('#compare').scrollIntoViewIfNeeded();
rec.splits=[];
for(const value of [0,100,50]){await p.locator('.cv-rep-split-actions button[data-split="'+value+'"]').click();await p.waitForFunction(v=>document.querySelector('#compare-stage').getAttribute('aria-valuenow')===String(v),value);if(value===0)await p.waitForTimeout(1700);assert.equal(await p.locator('#compare-stage').getAttribute('aria-valuenow'),String(value));rec.splits.push(value)}
assert.deepEqual(errors,[]);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w);
rec.pass=rec.geometry;await p.screenshot({path:out+'/'+slug+'-compare-'+w+'.png'});
}catch(e){rec.pass=false;rec.error=e.message}finally{rec.errors=errors;rows.push(rec);await p.close();await q.close()}}await c.close()}}finally{fs.writeFileSync(out+'/vehicle-check.json',JSON.stringify(rows,null,2));console.log(rows.map(r=>({w:r.w,slug:r.slug,pass:r.pass,geometry:r.geometry,thumb:r.thumb,contrast:r.contrast,modal:r.modal,splits:r.splits,error:r.error})));if(rows.length!==4||rows.some(r=>!r.pass))process.exitCode=1;old.server.close();await s.close()}})()
