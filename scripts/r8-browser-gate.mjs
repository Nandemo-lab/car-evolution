/**
 * Real Chromium on isolated loopback only. R8 design evidence, not a design score.
 * Run from candidate repository: node scripts/r8-browser-gate.mjs --origin
 * http://127.0.0.1:4174 --source . --output /tmp/design-evidence
 * Optional --baseline-origin http://127.0.0.1:4175 for 390/1440 paired evidence.
 * External requests are aborted; no partner/ad clicks and no deploy operation.
 */
import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { performance } from 'node:perf_hooks';

const args=Object.fromEntries(Array.from({length:Math.floor((process.argv.length-2)/2)},(_,i)=>[process.argv[2+i*2],process.argv[3+i*2]]));
const source=path.resolve(args['--source']||'.');
const output=path.resolve(args['--output']||'design-evidence');
const guardOrigin=value=>{const u=new URL(value); if(u.protocol!=='http:'||!['127.0.0.1','localhost','[::1]'].includes(u.hostname)||u.pathname!=='/'||u.username||u.password||u.search||u.hash)throw new Error('QA accepts only an isolated loopback HTTP origin');return u.origin};
const origin=guardOrigin(args['--origin']||'http://127.0.0.1:4174');
const baseline=args['--baseline-origin']?guardOrigin(args['--baseline-origin']):null;
const manifest=JSON.parse(await fs.readFile(path.join(source,'docs/operations/ux-20261222-public-paths.json'),'utf8'));
if(!Array.isArray(manifest)||manifest.length!==1018||new Set(manifest).size!==1018)throw Error('Frozen public manifest is not the expected 1018 unique paths');
const cars=manifest.filter(p=>/^\/cars\/[a-z0-9-]+\.html$/.test(p)).sort();
if(cars.length!==43)throw Error('Expected exactly 43 vehicle pages, found '+cars.length);
const keyPaths=['/','/choose-two-vehicles.html','/voxy90-serena-c28-family-compare.html','/car-loan-three-five-ten-year-ownership.html','/alphard-30-vs-40.html','/prius-50-vs-60.html','/parking-clearance.html','/used-car-estimate-compare.html'];
if(keyPaths.some(p=>!manifest.includes(p)))throw Error('Missing required key page in frozen manifest');
const interactiveCars=new Set(['voxy','serena','n-box','legacy','alphard','prius'].map(s=>'/cars/'+s+'.html'));
const widths=[360,375,390,430,1440];
const tasks=widths.flatMap(width=>[...cars,...keyPaths].map(route=>({phase:'candidate',width,route,origin})));
if(baseline) tasks.push(...[390,1440].flatMap(width=>[...cars,...keyPaths].map(route=>({phase:'baseline',width,route,origin:baseline}))));
const result={schema:1,scope:'isolated real Chromium; external requests blocked; locale ja-JP; not a physical device, not public CDN, not field CWV, not design rating',startedAt:new Date().toISOString(),widths,carPages:cars.length,frozenPublicPaths:manifest.length,baselineIncluded:!!baseline,expectedCases:tasks.length,completedCases:0,cases:[],failedCases:0};
await fs.mkdir(output,{recursive:true});
const slug=(route)=>route==='/'?'home':route.slice(1).replaceAll('/','_').replace(/\.html$/,'');
const jpy=n=>Math.round(n).toLocaleString('ja-JP')+'円';
const example={price:3500000,down:500000,months:60,ordinaryRate:3,balloonRate:4,balloon:1200000,ordinaryFees:0,balloonFees:0,salePrice:1500000,returnSettlement:0};
const {compareBalloonLoan}=await import(pathToFileURL(path.join(source,'src/balloon-loan-compare.js')).href);
const calc=compareBalloonLoan(example);
const values=[calc.principal,calc.ordinary.regularPayment,calc.ordinary.finalPayment,calc.ordinary.interest,calc.ordinary.outflow,calc.ordinary.netAfterSale,calc.balloon.regularPayment,calc.balloon.finalPayment,calc.balloon.interest,calc.balloon.outflowIfBought,calc.balloon.netIfBoughtAndSold,calc.balloon.outflowIfReturned,calc.balloon.returnSettlement,calc.paymentDifference];
const isCandidate=t=>t.phase==='candidate';
const pairedWidth=t=>[390,1440].includes(t.width);
const validText=t=>typeof t==='string'&&t.trim().length>0;
const waitPaint=async page=>page.evaluate(()=>Promise.race([document.fonts.ready.then(()=>true),new Promise(resolve=>setTimeout(()=>resolve(false),4000))]));
async function audit(browser,t){
 const start=performance.now(), r={phase:t.phase,route:t.route,width:t.width,checks:{},unverified:{},metrics:{},screenshots:[],pageErrors:[],localRequestErrors:[],externalBlocked:0,errors:[]};
 const set=(n,v)=>{r.checks[n]=v===true};
 const skip=(n,m)=>{r.unverified[n]=m};
 const record=async(n,fn)=>{try{const val=await fn();set(n,val);}catch(e){set(n,false);r.errors.push(n+': '+String(e).slice(0,450));}};
 const ctx=await browser.newContext({viewport:{width:t.width,height:t.width===1440?900:844},deviceScaleFactor:1,isMobile:t.width!==1440,hasTouch:t.width!==1440,locale:'ja-JP',reducedMotion:'reduce',serviceWorkers:'block'});
 await ctx.route('**/*',req=>{const target=new URL(req.request().url()); if(target.origin===t.origin||target.protocol==='data:'||target.protocol==='blob:')return req.continue();r.externalBlocked++;return req.abort('blockedbyclient')});
 const page=await ctx.newPage();
 page.setDefaultTimeout(6000);
 page.setDefaultNavigationTimeout(15000);
 page.on('pageerror',e=>r.pageErrors.push(String(e).slice(0,500)));
 page.on('response',response=>{const u=new URL(response.url());if(u.origin===t.origin&&response.status()>=400)r.localRequestErrors.push({status:response.status(),url:u.pathname})});
 page.on('requestfailed',req=>{const u=new URL(req.url());if(u.origin===t.origin&&!String(req.failure()?.errorText).includes('ERR_ABORTED'))r.localRequestErrors.push({error:req.failure()?.errorText,url:u.pathname})});
 await page.addInitScript(()=>{
   window.__cvQA={lcp:[],cls:0};
   try{new PerformanceObserver(entries=>{for(const e of entries.getEntries())window.__cvQA.lcp.push({startTime:e.startTime,size:e.size,url:e.url||null})}).observe({type:'largest-contentful-paint',buffered:true});}catch{}
   try{new PerformanceObserver(entries=>{for(const e of entries.getEntries())if(!e.hadRecentInput)window.__cvQA.cls+=e.value}).observe({type:'layout-shift',buffered:true});}catch{}
 });
 const screenshot=async(name,locator=null)=>{
   const rel=t.phase+'/'+t.width+'/'+slug(t.route)+'-'+name+'.jpg';
   const dest=path.join(output,rel);await fs.mkdir(path.dirname(dest),{recursive:true});
   try{
     if(locator)await locator.screenshot({path:dest,type:'jpeg',quality:82,timeout:8000,animations:'disabled'});
     else await page.screenshot({path:dest,type:'jpeg',quality:82,timeout:8000,animations:'disabled'});
     r.screenshots.push(rel);
   }catch(e){r.errors.push('screenshot '+name+': '+String(e).slice(0,350));set('evidence:'+name,false);}
 };
 const activate=async locator=>{if(t.width===1440)await locator.click();else await locator.tap()};
 const snapAt=async(selector,name)=>{const loc=page.locator(selector).first();if(await loc.isVisible()) {await loc.scrollIntoViewIfNeeded();await screenshot(name);}};
 const measure=async()=>page.evaluate(()=>({
   width:innerWidth,documentWidth:document.documentElement.scrollWidth,
   horizontalOverflows:[...document.querySelectorAll('main *')].filter(e=>{const b=e.getBoundingClientRect(),s=getComputedStyle(e);return b.width>0&&b.height>0&&(b.right>innerWidth+2||b.left< -2)&&s.position!=='fixed'&&!e.closest('[hidden],.table-scroll,.timeline-options,.maker-filter,.heritage')}).slice(0,12).map(e=>({tag:e.tagName,class:e.className?.toString().slice(0,90)})),
   nav:(()=>{const n=performance.getEntriesByType('navigation')[0];return n?{ttfb:n.responseStart,dcl:n.domContentLoadedEventEnd,load:n.loadEventEnd,duration:n.duration,transferSize:n.transferSize}:null})(),
   lcp:window.__cvQA?.lcp?.at(-1)||null,cls:window.__cvQA?.cls??null,resources:performance.getEntriesByType('resource').length,resourceTransfer:performance.getEntriesByType('resource').reduce((s,e)=>s+e.transferSize,0),
 }));
 try{
   const res=await page.goto(t.origin+t.route,{waitUntil:'load'});
   set('document200',res?.status()===200);set('noRedirectAway',new URL(page.url()).origin===t.origin&&new URL(page.url()).pathname===t.route);
   await page.locator('h1').first().waitFor({state:'visible'}).catch(()=>{});
   set('fontsReady',await waitPaint(page));
   const vehicle=cars.includes(t.route);
   if(vehicle) {
     await page.waitForFunction(()=>document.querySelector('#hero-title')?.textContent.trim()&&document.querySelector('#detail-title')?.textContent.trim(),{},{timeout:8000});
     await page.locator('#hero-image').scrollIntoViewIfNeeded().catch(()=>{});
     // The dedicated hero is the visual subject. A missing hero is not a pass.
     await record('heroImageLoaded',()=>page.waitForFunction(()=>{const im=document.querySelector('#hero-image');return im?.complete&&im.naturalWidth>0&&!im.hidden},{},{timeout:8000}).then(()=>true));
     r.metrics.hero=await page.locator('#hero-image').evaluate(im=>{const b=im.getBoundingClientRect(),p=im.parentElement.getBoundingClientRect(),s=getComputedStyle(im);return{src:im.currentSrc||im.src,natural:[im.naturalWidth,im.naturalHeight],rect:{x:b.x,y:b.y,w:b.width,h:b.height},parent:{x:p.x,y:p.y,w:p.width,h:p.height},fit:s.objectFit,frame:!!im.closest('[data-cv-hero-frame]')}});
   } else if(t.route==='/'&&await page.locator('.home-hero-image').count()){
     await record('heroImageLoaded',()=>page.waitForFunction(()=>{const im=document.querySelector('.home-hero-image');return im?.complete&&im.naturalWidth>0},{},{timeout:8000}).then(()=>true));
   }
   set('visibleHeading',await page.locator('h1').first().isVisible()&&validText(await page.locator('h1').first().innerText()));
   await page.evaluate(()=>scrollTo(0,0));
   await page.waitForTimeout(180);
   r.metrics.firstView=await measure();
   set('initialViewportWidth',r.metrics.firstView.width===t.width);
   set('initialNoHorizontalOverflow',r.metrics.firstView.documentWidth<=t.width+1);
   await screenshot('first-view');
   if(t.phase==='baseline'){
     if(vehicle&&pairedWidth(t))await snapAt('#detail','detail');
     if(!vehicle&&t.route!=='/')await snapAt('main section:first-of-type','content');
     if(t.route==='/voxy90-serena-c28-family-compare.html')await snapAt('figure.guide-visual','pair');
     if(t.route==='/car-loan-three-five-ten-year-ownership.html')await snapAt('[data-balloon-loan-form]','loan-form');
     if(t.route==='/choose-two-vehicles.html')await snapAt('#custom-compare','compare-form');
   } else if(vehicle){
     const detail=page.locator('#detail');
     set('detailVisible',await detail.isVisible()&&validText(await page.locator('#detail-title').innerText()));
     if(pairedWidth(t)||interactiveCars.has(t.route)){
       await detail.scrollIntoViewIfNeeded();
       const image=page.locator('#detail-image');
       if(await image.getAttribute('src')){
          await record('detailImageLoaded',()=>page.waitForFunction(()=>{const im=document.querySelector('#detail-image');return im?.complete&&im.naturalWidth>0},{},{timeout:8000}).then(()=>true));
          if(interactiveCars.has(t.route)&&t.width!==1440){
             const overlay=page.locator('.detail-callouts');
             set('mobileCalloutsHidden',await overlay.evaluate(e=>getComputedStyle(e).display==='none'));
             const dots=await page.locator('#detail-dots .annotation-dot').evaluateAll(els=>els.map(e=>{const b=e.getBoundingClientRect();return{x:b.x,y:b.y,w:b.width,h:b.height,number:e.dataset.cvPoint||null}}));
             const list=await page.locator('.cv-numbered-annotations li').count();
             set('annotationCountPreserved',dots.length===list&&dots.every(x=>x.number!==null));
             const overlaps=(a,b)=>Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)>1&&Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)>1;
             set('annotationDotsDoNotOverlap',dots.every((a,i)=>dots.slice(i+1).every(b=>!overlaps(a,b))));
             r.metrics.annotationDots=dots;
          }
       }else skip('detailImageLoaded','Selected generation intentionally has no src; inspect exact disclosure/official data separately');
       if(pairedWidth(t)){await screenshot('detail');await snapAt('.generation-quick-facts','annotation-list');}
     }
     if(interactiveCars.has(t.route)){
       const buttons=page.locator('.timeline-item');
       if(await buttons.count()>1){
          await record('timelineSwitch',async()=>{
             const previous=(await page.locator('#detail-title').innerText()).trim();
             const target=page.locator('.timeline-item:not([aria-current="true"]):not([disabled])').first();
             const index=await target.getAttribute('data-gen');
             await activate(target);
             await page.waitForFunction(({index,previous})=>{const sel=document.querySelector('.timeline-item[aria-current="true"]');return sel?.dataset.gen===index&&sel.getAttribute('aria-pressed')==='true'&&document.querySelector('#detail-title')?.textContent.trim()!==previous},{index,previous},{timeout:5000});
             await page.locator('#detail').scrollIntoViewIfNeeded();await screenshot('selected-generation');
             return true;
          });
       }else skip('timelineSwitch','Single-generation vehicle, not applicable');
       const stage=page.locator('#compare-stage');
       const toggle=page.locator('#compare-pair-toggle');
       if(await toggle.isVisible()){
         await record('generationPickerOpens',async()=>{await activate(toggle);const opened=await toggle.getAttribute('aria-expanded')==='true';await screenshot('generation-picker');await activate(toggle);return opened&&await toggle.getAttribute('aria-expanded')==='false';});
       }else skip('generationPickerOpens','No generation slider for this vehicle');
       if(await stage.isVisible()){
         await stage.scrollIntoViewIfNeeded();
         await record('sliderPairImagesLoaded',()=>page.waitForFunction(()=>['#compare-base-image','#compare-overlay-image'].every(s=>{const i=document.querySelector(s);return i?.complete&&i.naturalWidth>0}),{},{timeout:8000}).then(()=>true));
         await record('sliderKeyboardHomeEndArrows',async()=>{
           await stage.focus();await stage.press('Home');const h=await stage.getAttribute('aria-valuenow');await stage.press('End');const e=await stage.getAttribute('aria-valuenow');await stage.press('ArrowLeft');const l=await stage.getAttribute('aria-valuenow');await stage.press('ArrowDown');const d=await stage.getAttribute('aria-valuenow');await stage.press('ArrowRight');const rr=await stage.getAttribute('aria-valuenow');await stage.press('ArrowUp');return h==='0'&&e==='100'&&l==='95'&&d==='90'&&rr==='95'&&await stage.getAttribute('aria-valuenow')==='100';
         });
         await record('sliderPointer',async()=>{
           const b=await stage.boundingBox(),x=b.x+b.width*.35,y=b.y+b.height*.55;
           if(t.width===1440){await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(b.x+b.width*.7,y,{steps:8});await page.mouse.up();return Math.abs(+await stage.getAttribute('aria-valuenow')-70)<5;}
           // Actual Chromium touch sequence via CDP; pointer events remain native.
           const cdp=await ctx.newCDPSession(page);try{
             await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
             for(let i=1;i<=6;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+b.width*.35*i/6,y}]});
             await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
             return Math.abs(+await stage.getAttribute('aria-valuenow')-70)<7;
           }finally{await cdp.detach();}
         });
         await screenshot('slider');
       }else skip('sliderPointer','This default pair has no supported image or vehicle has only one generation; no simulated success');
     }
   }else if(t.route==='/voxy90-serena-c28-family-compare.html'){
      const group=page.locator('.cv-r5-pair'),figs=group.locator('figure.guide-visual');
      await record('editorialPairLayout',async()=>{
        if(await figs.count()!==2)return false;
        for(const im of await figs.locator('img').all()){await im.scrollIntoViewIfNeeded();await im.evaluate(e=>e.decode());}
        const bounds=await figs.evaluateAll(es=>es.map(e=>{const b=e.getBoundingClientRect(),im=e.querySelector('img');return{x:b.x,y:b.y,w:b.width,h:b.height,loaded:im.complete&&im.naturalWidth>0};}));
        r.metrics.pair=bounds;
        await group.scrollIntoViewIfNeeded();await screenshot('pair');
        return bounds.every(b=>b.loaded)&& (t.width===1440?Math.abs(bounds[0].y-bounds[1].y)<=3&&bounds[1].x>=bounds[0].x+bounds[0].w-1:bounds[1].y>bounds[0].y+bounds[0].h-1);
      });
      await record('editorialNavTargets',()=>page.locator('.cv-r5-nav a').evaluateAll(es=>es.length>=4&&es.every(e=>e.getBoundingClientRect().height>=44)));
   }else if(t.route==='/car-loan-three-five-ten-year-ownership.html'){
      const form=page.locator('[data-balloon-loan-form]'), out=page.locator('[data-balloon-loan-result]');
      await record('loanJumpLink',async()=>{const link=page.locator('.cv-r5-jump[href="#loan-balloon-compare"]');await activate(link);return await page.locator('#loan-balloon-compare').isVisible()});
      await record('loanGroupsAndFields',async()=>(await form.locator('fieldset').count())===3&&(await form.locator('input').count())===10);
      await record('loanInputTapTargets',()=>form.locator('input').evaluateAll(es=>es.length===10&&es.every(e=>e.getBoundingClientRect().height>=44)));
      await record('loanExampleAndCalculation',async()=>{
         await activate(form.locator('.cv-loan-example'));
         const populated=(await form.locator('[name=price]').inputValue())==='3500000';
         await form.scrollIntoViewIfNeeded();await screenshot('loan-form');
         await activate(form.locator('button[type=submit]'));
         const txt=await out.innerText();r.metrics.loanResult=txt;
         await out.scrollIntoViewIfNeeded();await screenshot('loan-result');
         return populated&&await out.locator('.cv-loan-card').count()===2&&values.every(v=>txt.includes(jpy(v)))&&txt.includes('税金、保険、整備費などは別途')&&txt.includes('残価保証や再ローン');
      });
      await record('loanInvalidRejected',async()=>{await form.locator('[name=balloon]').fill('3000000');await activate(form.locator('button[type=submit]'));return (await out.innerText()).includes('残価は借入元金より小さくしてください')});
   }else if(t.route==='/choose-two-vehicles.html'){
      await record('compareHubSelectAndCompare',async()=>{
         const editor=page.locator('#cv-compare-editor'),form=page.locator('#custom-compare'),out=page.locator('#custom-compare-result');
         if(await editor.count()&&!(await editor.getAttribute('open')!==null))await activate(editor.locator('summary').first());
         for(const [side,model] of [['left','voxy'],['right','noah']]){
            await form.locator('[name='+side+'Car]').selectOption(model);
            const gen=form.locator('[name='+side+'Generation]');
            const available=await gen.locator('option').evaluateAll(es=>es.filter(o=>o.value!=='').map(o=>o.value));
            if(!available.length)throw Error('No selectable generation for '+model);
            await gen.selectOption(available.at(-1));
         }
         await form.scrollIntoViewIfNeeded();await screenshot('compare-form');
         await activate(form.locator('button[type=submit]').first());
         await out.locator('.cv-result-vehicles figure').first().waitFor();
         const cards=await out.locator('.cv-result-vehicles figure').count();
         const quick=await out.locator('.cv-ux-quick-diff li').count();
         const valueGeometry=await out.locator('.cv-ux-quick-diff li').evaluateAll(rows=>rows.map(row=>{
           const cells=[row.querySelector('.cv-diff-label'),...row.querySelectorAll('.cv-diff-pair > span'),row.querySelector('strong')];
           const box=row.getBoundingClientRect();
           return {rowWidth:box.width,cells:cells.map(el=>{const b=el.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height,text:el.textContent,scrollWidth:el.scrollWidth,clientWidth:el.clientWidth,left:box.left,right:box.right}})}
         }));
         const noOverlap=(a,b)=>Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)<=1||Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)<=1;
         r.metrics.comparisonValueGeometry=valueGeometry;
         set('comparisonValueGeometry',valueGeometry.length===4&&valueGeometry.every(row=>row.cells.length===4&&row.cells.every((cell,i)=>cell.w>=30&&cell.x>=cell.left-1&&cell.x+cell.w<=cell.right+1&&cell.scrollWidth<=cell.clientWidth+1&&row.cells.slice(i+1).every(other=>noOverlap(cell,other)))&&row.cells[1].w>=54&&row.cells[2].w>=54));
         await out.scrollIntoViewIfNeeded();await screenshot('compare-result');
         return cards===2&&quick===4&&new URL(page.url()).search.length>0;
      });
      await record('compareHubPurchaseNavigation',async()=>{
        const out=page.locator('#custom-compare-result');
        await activate(out.locator('[data-jump-ownership]'));
        const panel=page.locator('#buyer-planning');
        await panel.scrollIntoViewIfNeeded();await screenshot('purchase-planning');
        return panel.isVisible();
      });
   }else if(t.route==='/'){
      if(await page.locator('#year-finder').count())await snapAt('#year-finder','year-finder');
      if(await page.locator('#maker-filter').count())await snapAt('#maker-filter','maker-filter');
   }else {
      await snapAt('main section:first-of-type','article-content');
   }
   r.metrics.final=await measure();
   set('finalNoHorizontalOverflow',r.metrics.final.documentWidth<=t.width+1);
 }catch(e){r.errors.push('case: '+String(e).slice(0,800));set('caseCompleted',false);if(!r.screenshots.length)await screenshot('error-view');}
 finally{
   set('noPageErrors',r.pageErrors.length===0);set('noLocalRequestErrors',r.localRequestErrors.length===0);set('screenshotCaptured',r.screenshots.length>0);
   r.durationMs=Math.round(performance.now()-start);
   r.pass=Object.values(r.checks).every(Boolean)&&r.errors.length===0;
   await ctx.close().catch(()=>{});
 }
 return r;
}
let browser;
let workerFailure=null;
try{
 browser=await chromium.launch({headless:true,args:['--disable-dev-shm-usage']});
 result.chromiumVersion=browser.version();
 let current=0;
 const run=async()=>{while(current<tasks.length){const t=tasks[current++];let r;try{r=await audit(browser,t)}catch(e){r={phase:t.phase,route:t.route,width:t.width,pass:false,checks:{caseCompleted:false},errors:[String(e).slice(0,800)]}}result.cases.push(r);result.completedCases++;if(!r.pass)result.failedCases++;console.log(JSON.stringify({phase:r.phase,route:r.route,width:r.width,pass:r.pass,failed:Object.keys(r.checks||{}).filter(k=>!r.checks[k]),unverified:Object.keys(r.unverified||{})}));}};
 await Promise.all(Array.from({length:3},run));
}catch(e){workerFailure=String(e);console.error(e)}
finally{
 if(browser)await browser.close();
 result.finishedAt=new Date().toISOString();
 result.workerFailure=workerFailure;
 result.cases.sort((a,b)=>a.phase.localeCompare(b.phase)||a.width-b.width||a.route.localeCompare(b.route));
 result.unverifiedChecks=result.cases.reduce((n,c)=>n+Object.keys(c.unverified||{}).length,0);
 result.technicalChecksPassed=result.completedCases===result.expectedCases&&result.failedCases===0&&!workerFailure;
 result.allChecksVerified=result.unverifiedChecks===0;
 result.passed=result.technicalChecksPassed&&result.allChecksVerified;
 // A passed technical gate never means independent judges scored 90.
 const timings=result.cases.filter(c=>c.metrics?.firstView?.lcp?.startTime!=null).map(c=>({phase:c.phase,route:c.route,width:c.width,lcpMs:c.metrics.firstView.lcp.startTime,cls:c.metrics.firstView.cls,documentTransfer:c.metrics.firstView.nav?.transferSize,resourceTransfer:c.metrics.firstView.resourceTransfer}));
 result.localTimings=timings;
 await fs.writeFile(path.join(output,'browser-report.json'),JSON.stringify(result,null,2)+'\n');
 console.log(JSON.stringify({summary:true,expected:result.expectedCases,completed:result.completedCases,failures:result.failedCases,unverifiedChecks:result.unverifiedChecks,technicalChecksPassed:result.technicalChecksPassed,allChecksVerified:result.allChecksVerified,passed:result.passed}));
 if(!result.passed)process.exitCode=1;
}
