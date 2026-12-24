const {start}=require('./browser-server.cjs'),fs=require('fs'),assert=require('assert/strict');
const path=process.argv[2]||'.representative-preview/journey-release-review',out=process.argv[3]||'.representative-preview/journey-evidence';fs.mkdirSync(out,{recursive:true});
(async()=>{const s=await start(path);let r=[];try{for(let w of [390,1440]){let c=await s.context(w),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));try{
 await p.goto(s.origin+'/choose-two-vehicles.html',{waitUntil:'domcontentloaded'});await p.waitForSelector('.cv14-try-example');await p.locator('.cv14-try-example').click();await p.waitForSelector('.cv14-comparison-stages[data-step="2"]');
 const originUrl=p.url(),originKeys=await p.locator('[data-list-remove]').evaluateAll(es=>es.map(e=>e.dataset.listRemove));assert.equal(originKeys.length,2);
 // User switches from historical exterior comparison to ownership costing.
 await p.locator('[data-compare-mode="purchase"]').click();const a=p.locator('.cv14-buy-recovery');await a.waitFor({state:'visible'});
 await p.screenshot({path:out+'/recovery-'+w+'.png'});
 const [demo]=await Promise.all([c.waitForEvent('page'),a.click()]);demo.on('pageerror',e=>errors.push(e.message));await demo.waitForSelector('.cv14-comparison-stages[data-step="3"]');assert(await demo.locator('.cv14-demo-notice').isVisible());assert.equal(await demo.locator('[data-planning-form] [name=purchaseYen0]').inputValue(),'');
 await demo.locator('.cv14-demo-fill').click();await demo.waitForSelector('[data-planning-result] table',{state:'attached'});await demo.waitForFunction(()=>document.querySelector('[data-planning-result]').innerText.includes('2,960,170'));let t=await demo.locator('[data-planning-result]').innerText();assert.match(t,/体験用タブの結果/);assert.match(t,/2,960,170/);assert.match(t,/3,060,170/);
 await demo.locator('[data-planning-result]').scrollIntoViewIfNeeded();await demo.screenshot({path:out+'/demo-result-'+w+'.png'});
 assert.deepEqual(await p.locator('[data-list-remove]').evaluateAll(es=>es.map(e=>e.dataset.listRemove)),originKeys);assert.equal(p.url(),originUrl);
 assert.equal(await demo.evaluate(()=>document.documentElement.scrollWidth),w);assert.deepEqual(errors,[]);
 r.push({w,pass:true,originKeys,afterKeys:await p.locator('[data-list-remove]').evaluateAll(es=>es.map(e=>e.dataset.listRemove)),result:t});
 await demo.close();
}catch(e){console.error(w,e.message);r.push({w,pass:false,error:e.message,errors});await p.screenshot({path:out+'/fail-'+w+'.png'}).catch(()=>{})}finally{await c.close()}}}finally{fs.writeFileSync(out+'/recovery.json',JSON.stringify(r,null,2));console.log(r.map(x=>({w:x.w,pass:x.pass,error:x.error})));await s.close()}})()
