// Quarantined: direct CDP launch lacks the reviewed network gate. No browser is started.
throw new Error('Legacy CDP audit quarantined; use the reviewed guarded Playwright release/mobile gate instead')
import { spawn, spawnSync } from 'node:child_process'
import { mkdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { resolve } from 'node:path'

const edge=process.env.BROWSER_EXECUTABLE||process.env.BROWSER_PATH||(process.platform==='win32'?'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe':'/usr/bin/chromium')
const port=9338
const baseUrl=process.env.AUDIT_BASE_URL||'http://127.0.0.1:4173'
const outputDir=resolve(process.env.AUDIT_OUTPUT_DIR||'outputs/mobile-navigation-qa-2026-10-31')
const profileDir=resolve(tmpdir(),'carvista-edge-mobile-navigation')
const pages=['','cars/sienta.html','n-box-jf1-zenki-kouki.html','roomy-tank-thor-justy.html','privacy.html']
const widths=[320,375,390,430,768,1440]
await mkdir(outputDir,{recursive:true})
const edgeProcess=spawn(edge,[`--remote-debugging-port=${port}`,'--headless=new','--disable-gpu','--no-first-run',`--user-data-dir=${profileDir}`,'about:blank'],{stdio:'ignore'})
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
let socket,nextId=0
const pending=new Map()
try{
  let version
  for(let attempt=0;attempt<30;attempt++){try{version=await fetch(`http://127.0.0.1:${port}/json/version`).then(response=>response.json());break}catch{await wait(100)}}
  if(!version)throw new Error('Edge DevTools did not start')
  socket=new WebSocket(version.webSocketDebuggerUrl)
  await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject})
  socket.onmessage=event=>{const message=JSON.parse(event.data);if(message.id&&pending.has(message.id)){const task=pending.get(message.id);pending.delete(message.id);message.error?task.reject(new Error(message.error.message)):task.resolve(message.result)}}
  const send=(method,params={},sessionId)=>new Promise((resolve,reject)=>{const id=++nextId;pending.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params,sessionId}))})
  const {targetId}=await send('Target.createTarget',{url:'about:blank'})
  const {sessionId}=await send('Target.attachToTarget',{targetId,flatten:true})
  await send('Page.enable',{},sessionId);await send('Runtime.enable',{},sessionId)
  const evaluate=(expression,awaitPromise=false)=>send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise},sessionId)
  const navigate=async path=>{
    const pathname=`/${path}`.replace(/\/$/,'')||'/'
    await send('Page.navigate',{url:`${baseUrl}/${path}`},sessionId)
    await wait(700)
    await evaluate(`new Promise(resolve=>{const deadline=Date.now()+10000;const timer=setInterval(()=>{if((document.readyState==='complete'||document.readyState==='interactive')&&location.pathname===${JSON.stringify(pathname)}&&document.querySelector('[data-mobile-site-header]')){clearInterval(timer);resolve(true)}else if(Date.now()>deadline){clearInterval(timer);resolve(false)}},50)})`,true)
    await evaluate(`scrollTo(0,0)`)
    await wait(100)
  }
  const results=[]
  for(const page of pages){
    for(const width of widths){
      const height=width===1440?1000:844
      await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<700},sessionId)
      await navigate(page)
      const top=(await evaluate(`(()=>{const h=document.querySelector('[data-mobile-site-header]'),b=document.querySelector('[data-scroll-top]');return {exists:!!h&&!!b,hidden:h?.getAttribute('aria-hidden'),headerDisplay:h?getComputedStyle(h).display:null,buttonDisplay:b?getComputedStyle(b).display:null,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,links:h?[...h.querySelectorAll('a')].map(a=>a.getAttribute('href')):[],labels:h?[...h.querySelectorAll('a')].map(a=>a.textContent.trim()):[],heights:[...(h?h.querySelectorAll('a'):[]),b].filter(Boolean).map(e=>Math.round(e.getBoundingClientRect().height))}})()`)).result.value
      await evaluate(`scrollTo(0,Math.min(document.documentElement.scrollHeight-innerHeight,900))`);await wait(850)
      const scrolled=(await evaluate(`(()=>{const h=document.querySelector('[data-mobile-site-header]'),b=document.querySelector('[data-scroll-top]'),hr=h.getBoundingClientRect(),br=b.getBoundingClientRect();return {hidden:h.getAttribute('aria-hidden'),headerHeight:Math.round(hr.height),headerTop:Math.round(hr.top),buttonSize:[Math.round(br.width),Math.round(br.height)],buttonRight:Math.round(innerWidth-br.right),buttonBottom:Math.round(innerHeight-br.bottom),opaqueHeader:getComputedStyle(h).backgroundColor==='rgb(9, 11, 13)'}})()`)).result.value
      if(width<700&&page==='cars/sienta.html'){
        const shot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false},sessionId)
        await writeFile(resolve(outputDir,`sienta-${width}-content.png`),Buffer.from(shot.data,'base64'))
      }
      let topReturned=null
      let footer=null
      if(width<700&&page==='cars/sienta.html'){
        await evaluate(`scrollTo(0,document.documentElement.scrollHeight)`);await wait(850)
        footer=(await evaluate(`(()=>{const h=document.querySelector('[data-mobile-site-header]'),b=document.querySelector('[data-scroll-top]'),footer=document.querySelector('footer'),br=b.getBoundingClientRect(),fr=footer?.getBoundingClientRect();return {hidden:h.getAttribute('aria-hidden'),scrollBottom:Math.round(document.documentElement.scrollHeight-innerHeight-scrollY),footerBottom:fr?Math.round(innerHeight-fr.bottom):null,buttonOverFooter:fr?!(br.right<fr.left||br.left>fr.right||br.bottom<fr.top||br.top>fr.bottom):false}})()`)).result.value
        const shot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false},sessionId)
        await writeFile(resolve(outputDir,`sienta-${width}-footer.png`),Buffer.from(shot.data,'base64'))
        await evaluate(`document.querySelector('[data-scroll-top]')?.click()`);await wait(1300)
        topReturned=(await evaluate(`scrollY`)).result.value
      }
      results.push({page:page||'index.html',width,top,scrolled,footer,topReturned})
    }
  }
  await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true},sessionId)
  await navigate('n-box-jf1-zenki-kouki.html')
  await evaluate(`scrollTo(0,900);document.querySelector('[data-facelift-part]')?.click()`);await wait(200)
  const modal=(await evaluate(`(()=>({dialog:!!document.querySelector('dialog[open]'),headerHidden:document.querySelector('[data-mobile-site-header]').getAttribute('aria-hidden'),buttonHidden:document.querySelector('[data-scroll-top]').getAttribute('aria-hidden'),blocked:document.body.classList.contains('mobile-navigation-blocked')}))()`)).result.value
  await navigate('')
  await evaluate(`scrollTo(0,900);document.querySelector('#model-query')?.focus()`);await send('Emulation.setDeviceMetricsOverride',{width:390,height:540,deviceScaleFactor:1,mobile:true},sessionId);await wait(250)
  const keyboard=(await evaluate(`(()=>({focused:document.activeElement?.id,headerHidden:document.querySelector('[data-mobile-site-header]').getAttribute('aria-hidden'),buttonHidden:document.querySelector('[data-scroll-top]').getAttribute('aria-hidden'),blocked:document.body.classList.contains('mobile-navigation-blocked')}))()`)).result.value
  const failures=results.filter(result=>!result.top.exists||result.top.overflow>1||result.top.links.join('|')!=='/|/'||result.top.labels.join('|')!=='CARVISTA|ホーム'||(result.width<700&&(result.top.hidden!=='true'||result.top.headerDisplay==='none'||result.top.heights.slice(0,2).some(height=>height<44)||result.scrolled.headerHeight<44||result.scrolled.buttonSize.some(size=>size<44)||!result.scrolled.opaqueHeader||(result.topReturned!==null&&result.topReturned>2)||result.footer?.buttonOverFooter))||(result.width>=700&&(result.top.headerDisplay!=='none'||result.top.buttonDisplay!=='none')))
  if(!results.some(result=>result.width<700&&result.scrolled.hidden==='false')&&!results.some(result=>result.footer?.hidden==='false'))failures.push({visibility:'ナビが安全な位置でも表示されない'})
  if(!modal.dialog||modal.headerHidden!=='true'||modal.buttonHidden!=='true'||!modal.blocked)failures.push({modal})
  if(keyboard.focused!=='model-query'||keyboard.headerHidden!=='true'||keyboard.buttonHidden!=='true'||!keyboard.blocked)failures.push({keyboard})
  const report={browser:'Microsoft Edge',baseUrl,checks:results.length,failures,modal,keyboard,results}
  await writeFile(resolve(outputDir,'results.json'),JSON.stringify(report,null,2))
  console.log(JSON.stringify({browser:report.browser,baseUrl,checks:report.checks,failures,modal,keyboard},null,2))
  if(failures.length)process.exitCode=1
}finally{
  socket?.close()
  if(process.platform==='win32')spawnSync('taskkill',['/PID',String(edgeProcess.pid),'/T','/F'],{stdio:'ignore'});else edgeProcess.kill()
  await wait(250);await rm(profileDir,{recursive:true,force:true}).catch(()=>{})
}
