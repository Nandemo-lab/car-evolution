const {start}=require('./browser-server.cjs'), fs=require('fs'),assert=require('assert/strict');
const root=process.argv[2]||'.representative-preview/journey-final', out=process.argv[3]||'.representative-preview/journey-evidence';
fs.mkdirSync(out,{recursive:true});
const url='/choose-two-vehicles.html';
const names=['purchaseYen','downPaymentYen','taxYen','insuranceYen','maintenanceYen','resale5Yen'];
const vals=[[3000000,3000000,40000,50000,30000,1000000],[3200000,3200000,40000,50000,30000,1100000]];
async function fill(p){let f=p.locator('[data-planning-form]');assert(await f.isVisible());for(let i=0;i<2;i++){let d=p.locator('.cv-own-candidate').nth(i);if(await d.getAttribute('open')===null)await d.locator(':scope > summary').click();for(let j=0;j<names.length;j++)await f.locator('[name="'+names[j]+i+'"]').fill(String(vals[i][j]));}await f.locator('button[type=submit]').click();await p.waitForSelector('[data-planning-result] table',{state:'attached'});return await p.locator('[data-planning-result] table').evaluateAll(a=>a.map(t=>t.textContent.replace(/\s+/g,' ').trim()))}
(async()=>{let s=await start(root), results=[];try{
for(let [w,scenario] of [[390,'search'],[390,'example'],[1440,'example'],[360,'unavailable']]){
let c=await s.context(w),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(10000);
try{
 await p.goto(s.origin+url,{waitUntil:'domcontentloaded'});await p.waitForSelector('.cv14-steps');
 await p.locator('[data-compare-mode="purchase"]').click();
 let finder=p.locator('details.comparison-notebook[data-candidate-mode="purchase"]');await finder.waitFor({state:'visible'});
 let f=p.locator('[name=vehicleQuery]'),rec={};
 if(scenario==='example'){
   await p.locator('.cv14-buy-example').click();await p.waitForSelector('.cv14-comparison-stages[data-step="3"]');
 } else {
   await f.fill('VOXY');
   let list=p.locator('[data-verified-candidates]'),rows=list.locator('li[data-cost-available]');
   await rows.first().waitFor();rec.initial=await rows.count();assert.equal(rec.initial,12);
   assert.equal(await list.locator('li[data-cost-unavailable]').count(),0);
   rec.summary=await list.locator('.cv-catalog-count').innerText();assert.match(rec.summary,/105件/);
   await p.screenshot({path:out+'/search-'+w+'.png'});
   if(scenario==='unavailable'){
      await list.locator('[data-toggle-unavailable]').click();
      // Availability details should be reachable without searching through all results.
      const old=list.locator('[data-cost-unavailable]');
      if(!await old.count()){
        for(let i=0;i<12&&!await old.count();i++){const more=list.locator('[data-show-more-verified]');if(!await more.count())break;await more.click()}
      }
      assert(await old.count()>0);assert(await old.first().locator('[data-verified-add]').isDisabled());assert(await old.first().locator('.cv-catalog-eligibility').innerText().then(x=>x.includes('対象外')));
      await old.first().locator('details summary').click();await old.first().locator('[data-verified-side="0"]').click();await p.waitForSelector('.cv14-comparison-stages[data-mode="visual"]');
      rec.outsideAndVisual=true;
   }else{
      await rows.first().locator('[data-verified-add]').click();await f.fill('NOAH');
      await rows.first().waitFor();await rows.first().locator('[data-verified-add]').click();
      assert.equal(await p.locator('[data-candidate-list] > ol > li').count(),2);
      assert.equal(await p.locator('.cv14-step').nth(2).isDisabled(),false);
      await p.locator('.cv14-cost-next').click();await p.waitForSelector('.cv14-comparison-stages[data-step="3"]');
   }
 }
 if(scenario!=='unavailable'){
  rec.calculation=await fill(p);assert(rec.calculation.length>0);
  await p.locator('[data-planning-result]').scrollIntoViewIfNeeded();await p.screenshot({path:out+'/result-'+scenario+'-'+w+'.png'});
  let edit=p.locator('.cv14-revise');if(await edit.count()&&await edit.isVisible())await edit.click();
  await p.locator('[data-planning-form] [name="distanceKm"]').fill('15000');
  await p.locator('[data-planning-form] button[type=submit]').click();
  await p.waitForSelector('[data-planning-result] table',{state:'attached'});
  rec.recalculated=await p.locator('[data-planning-result] table').evaluateAll(a=>a.map(t=>t.textContent.replace(/\s+/g,' ').trim()));assert.notDeepEqual(rec.calculation,rec.recalculated);
  let cost=p.locator('.cv14-cost-panel');assert(await cost.isVisible());
 }
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w);assert.deepEqual(errors,[]);results.push({w,scenario,pass:true,...rec});
}catch(e){results.push({w,scenario,pass:false,error:String(e),errors});await p.screenshot({path:out+'/failure-'+scenario+'-'+w+'.png'}).catch(()=>{});console.error(w,scenario,String(e))}finally{await c.close()}
}
}finally{fs.writeFileSync(out+'/journeys.json',JSON.stringify(results,null,2));console.log(results.map(x=>({w:x.w,scenario:x.scenario,pass:x.pass,error:x.error})));await s.close()}})()
