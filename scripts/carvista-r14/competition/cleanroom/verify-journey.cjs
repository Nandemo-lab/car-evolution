const {start}=require('../journey/browser-server.cjs'),assert=require('assert/strict');
(async()=>{const s=await start(process.argv[2]);try{
 for(const w of [360,390,430,1440]){
  const c=await s.context(w),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  for(const name of ['n-box','voxy']){
   await p.goto(s.origin+'/cars/'+name+'.html');await p.waitForSelector('[data-cv-clean-ready]');
   const legend=p.locator('.cv-annotation-legend'),dots=p.locator('.detail-dots .annotation-dot');
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w);
   if(w<700){assert(await legend.isVisible());assert.equal(await dots.count(),await legend.locator('li').count());assert.equal(await p.locator('.detail-callouts').isVisible(),false)}
   await p.locator('.timeline-item').first().click();await p.waitForFunction(()=>document.querySelector('.timeline-item').getAttribute('aria-pressed')==='true');await p.waitForTimeout(400);
   assert.equal(await dots.count(),await legend.locator('li').count());
   await p.locator('.cv-view-modes button').nth(1).click();assert(await p.locator('.cv-vehicle-pair').isVisible());assert(await p.locator('#compare-stage').isHidden());
   assert.equal(await p.locator('.cv-vehicle-pair img').count(),2);await p.locator('.cv-view-modes button').first().click();assert(await p.locator('#compare-stage').isVisible());
  }
  await p.goto(s.origin+'/voxy90-serena-c28-family-compare.html');
  await p.locator('.cv-article-prefill').click();await p.waitForSelector('.cv-result-vehicles');
  assert(await p.locator('[data-cp-empty-example=visual]').isHidden());
  const result=await p.locator('#custom-compare-result').boundingBox(),editor=await p.locator('#cv-compare-editor').boundingBox();
  assert(result.y<editor.y,'selected comparison result must precede editor');
  assert.match(await p.locator('.cv-result-vehicles').innerText(),/VOXY[\s\S]*SERENA/);
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w);assert.deepEqual(errors,[]);
  console.log(w,'journey checks successful');await c.close();
 }
}finally{await s.close()}})().catch(e=>{console.error(e);process.exit(1)})
