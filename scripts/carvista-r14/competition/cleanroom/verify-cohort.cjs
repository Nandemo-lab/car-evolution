const {start}=require('../journey/browser-server.cjs'),assert=require('assert/strict');
(async()=>{let s=await start(process.argv[2]);try{for(const w of [390,1440]){
 const c=await s.context(w),p=await c.newPage();
 for(const model of ['voxy','n-box']){
  await p.goto(s.origin+'/cars/'+model+'.html');await p.waitForSelector('[data-cv-clean-ready]');
  if(model==='voxy'){
   const dot=p.locator('#detail-dots .annotation-dot');assert.equal(await dot.first().evaluate(e=>e.style.left),'39.4%');assert.equal(await dot.nth(1).evaluate(e=>e.style.top),'54.1%');
  }
  await p.locator('.timeline-item').first().click();await p.waitForTimeout(550);
  const link=p.locator('[data-generation-candidates]');await link.waitFor({state:'visible'});assert.match(await link.innerText(),/費用試算の可否も確認/);
  await link.click();await p.waitForSelector('[data-verified-candidates] li');
  const rows=await p.locator('[data-verified-candidates] li').allTextContents();assert(rows.length>0);assert(rows.every(row=>row.includes(model==='voxy'?'VOXY 60系':'N-BOX JF1/JF2型')));
  const summary=await p.locator('.cv-catalog-count').innerText();
  if(model==='voxy'){assert.match(summary,/0件/);assert(rows.every(row=>row.includes('試算対象外')));assert(await p.locator('.cp-no-match').isVisible())}
  else assert.match(summary,/42件/);
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w);
 }
 await p.goto(s.origin+'/voxy90-serena-c28-family-compare.html');await p.locator('.cv-article-prefill').click();await p.waitForSelector('.cv-result-vehicles');
 await p.locator('[data-compare-mode=purchase]').click();await p.waitForSelector('[data-candidate-list] .cv-confirmed-car-photo img');assert.equal(await p.locator('[data-candidate-list] .cv-confirmed-car-photo img').count(),2);
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w);console.log(w,'cohort and shortlist photos passed');await c.close();
 }}finally{await s.close()}})().catch(e=>{console.error(e);process.exit(1)})
