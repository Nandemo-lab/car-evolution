const {chromium}=require('playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||'dist');
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.svg':'image/svg+xml','.json':'application/json'};
const srv=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost');let p=path.join(root,decodeURIComponent(u.pathname));if(fs.statSync(p).isDirectory())p=path.join(p,'index.html');res.writeHead(200,{'content-type':mime[path.extname(p)]||'application/octet-stream'});res.end(fs.readFileSync(p))}catch{res.writeHead(404);res.end()}});
const routes={
 '/cars/pajero.html':['2026年12月17日','3DA-LH3W'],
 '/cars/spacia.html':['161万2,600円','2027年1月18日'],
 '/cars/vezel.html':['343万9,700円','Honda S+ Shift'],
 '/spacia-mk53s-vs-mk94s.html':['161万2,600円','5万5,000円'],
 '/vezel-2024-vs-2026.html':['343万9,700円','39万500円'],
 '/choose-two-vehicles.html?leftCar=pajero&leftGeneration=4&rightCar=pajero&rightGeneration=4':[]
};
srv.listen(0,'127.0.0.1',async()=>{const origin='http://127.0.0.1:'+srv.address().port;let browser;const rows=[];try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 for(const width of [375,390,430,1440]){const page=await browser.newPage({viewport:{width,height:900}});await page.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
 for(const [route,terms] of Object.entries(routes)){let errs=[];const listen=e=>errs.push(String(e));page.on('pageerror',listen);const response=await page.goto(origin+route,{waitUntil:'load',timeout:25000});
 await page.evaluate(()=>document.fonts.ready);
 // Expand only the relevant factual disclosures to validate user-visible text.
 await page.evaluate(()=>{for(const d of document.querySelectorAll('main details'))d.open=true});
 const state=await page.evaluate((terms)=>({canonical:document.querySelector('link[rel=canonical]')?.href,overflow:document.documentElement.scrollWidth>innerWidth+1,missing:terms.filter(t=>!document.body.innerText.includes(t)),images:[...document.querySelectorAll('main img')].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.getAttribute('src'))}),terms);
 if(route.startsWith('/choose-two')){const sel=await page.evaluate(()=>Array.from(document.querySelectorAll('select')).map(s=>[...s.options].filter(x=>x.value.startsWith('mitsubishi-2026')&&x.value.includes('pajero')).map(x=>({id:x.value,title:x.textContent})) ).filter(a=>a.length));state.gradeCounts=sel.map(a=>a.length);state.old=sel.flat().filter(x=>x.title.includes('発売前')).length;state.gradeOk=sel.length>=2&&sel.every(a=>a.length===4)&&state.old===0; }
 rows.push({width,route,status:response.status(),...state,errors:errs});page.off('pageerror',listen);
 }await page.close();}
 }catch(e){console.error(e);process.exitCode=1}finally{if(browser)await browser.close();srv.close();fs.writeFileSync(process.argv[3]||'trend-editorial-browser-result.json',JSON.stringify(rows,null,2));let fail=rows.filter(x=>x.status!==200||x.overflow||x.missing.length||x.images.length||x.errors.length||x.gradeOk===false||x.canonical!=='https://carvista.jp'+x.route.split('?')[0]);console.log(JSON.stringify({checks:rows.length,failed:fail.length,details:fail.map(x=>({w:x.width,route:x.route,over:x.overflow,missing:x.missing,images:x.images.slice(0,3),errors:x.errors.slice(0,1),gradeCounts:x.gradeCounts,canonical:x.canonical}))}));if(fail.length||rows.length!==24)process.exitCode=1}});
