import {writeFile,lstat,readFile} from 'node:fs/promises'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {collectCarvistaGoogle} from '../src/free-google-kpi.js'
import {validateReviewedRouteWindow} from '../src/reviewed-purchase-route-kpi.js'
const args=process.argv.slice(2)
const opts=Object.fromEntries(args.map(x=>{const i=x.indexOf('=');return i>0?[x.slice(0,i),x.slice(i+1)]:[x,true]}))
const flags=['--totals-only','--probe-only','--adc','--ga4-only','--ga4-daily-ad-observation']
const allowed=['--gsc-end','--ga4-end','--out',...flags,'--inspect','--month','--as-of','--ga4-settled-through','--ga4-detail-start','--reviewed-route-release']
const ga4Only=opts['--ga4-only']===true
if((ga4Only?(opts['--gsc-end']!==undefined||opts['--inspect']!==undefined):!opts['--gsc-end'])||!opts['--ga4-end']||typeof opts['--out']!=='string'||args.length!==Object.keys(opts).length||Object.keys(opts).some(k=>!allowed.includes(k)||flags.includes(k)&&opts[k]!==true)||
   opts['--ga4-daily-ad-observation']&&(!opts['--ga4-detail-start']||!opts['--as-of']||!opts['--ga4-settled-through']||opts['--probe-only']||opts['--totals-only'])||opts['--probe-only']&&(opts['--month']||opts['--inspect'])||opts['--ga4-detail-start']!==undefined&&(typeof opts['--ga4-detail-start']!=='string'||opts['--probe-only']||opts['--totals-only'])){
  console.error('Usage: node scripts/free-google-kpi.mjs (--gsc-end=YYYY-MM-DD | --ga4-only) --ga4-end=YYYY-MM-DD --out=/private/path/report.json [--totals-only | --probe-only] [--adc] [--ga4-detail-start=YYYY-MM-DD --reviewed-route-release=/private/path/release.json] [--inspect=/path.html,/other.html] [--month=YYYY-MM --as-of=YYYY-MM-DD --ga4-settled-through=YYYY-MM-DD] [--ga4-daily-ad-observation --ga4-detail-start=YYYY-MM-DD --as-of=YYYY-MM-DD --ga4-settled-through=YYYY-MM-DD]')
  process.exitCode=2
}else{
  try{
    // Skip network work if a private report already exists. The final write
    // remains exclusive to prevent overwrite even when concurrent.
    try{await lstat(opts['--out']);throw Error('Output exists')}catch(e){if(e.code!=='ENOENT')throw e}
    const releaseArg=opts['--reviewed-route-release']
    if(releaseArg!==undefined&&(typeof releaseArg!=='string'||!opts['--ga4-detail-start']||opts['--probe-only']||opts['--totals-only']))throw Error('Explicit post-release dates required')
    const reviewedRouteRelease=releaseArg===undefined?null:JSON.parse(await readFile(releaseArg,'utf8'))
    if(releaseArg!==undefined)validateReviewedRouteWindow(reviewedRouteRelease,{start:opts['--ga4-detail-start'],end:opts['--ga4-end']})
    let gscToken=ga4Only?undefined:process.env.CARVISTA_GSC_ACCESS_TOKEN,ga4Token=process.env.CARVISTA_GA4_ACCESS_TOKEN
    let credentialStatus='provided-environment-or-unconfigured'
    if(opts['--adc']){
      // Use only an OWNER-configured ADC. This never starts an authorization
      // flow and never prints the captured stdout/stderr or token.
      credentialStatus='adc-unavailable'
      try{
        const {stdout}=await promisify(execFile)('gcloud',['auth','application-default','print-access-token','--quiet','--scopes='+(ga4Only?'https://www.googleapis.com/auth/analytics.readonly':'https://www.googleapis.com/auth/webmasters.readonly,https://www.googleapis.com/auth/analytics.readonly')],{timeout:15000,maxBuffer:16384,windowsHide:true})
        const shortLived=stdout.trim();if(shortLived&&!/\s/.test(shortLived)){if(!ga4Only)gscToken=shortLived;ga4Token=shortLived;credentialStatus='adc-token-obtained'}
      }catch{ /* safe hold, no token/error output */ }
      if(credentialStatus!=='adc-token-obtained'){gscToken=undefined;ga4Token=undefined}
    }
    const result=await collectCarvistaGoogle({ga4Only,reviewedRouteRelease,dailyAdObservation:opts['--ga4-daily-ad-observation']===true,ga4DetailsStart:opts['--ga4-detail-start']??null,gscEnd:opts['--gsc-end'],ga4End:opts['--ga4-end'],gscToken,ga4Token,includeDetails:!opts['--totals-only'],probeOnly:!!opts['--probe-only'],month:opts['--month']??null,asOfDate:opts['--as-of']??null,ga4SettledThrough:opts['--ga4-settled-through']??null,inspectPaths:typeof opts['--inspect']==='string'?opts['--inspect'].split(','):[]})
    await writeFile(opts['--out'],JSON.stringify(result,null,2)+'\n',{mode:0o600,flag:'wx'})
    console.log(JSON.stringify({site:result.site,providerScope:result.providerScope,heldSources:result.heldSources,credentialStatus,periods:result.periods.map(p=>({days:p.days,gsc:p.gsc.status,ga4:p.ga4.status})),health:result.health,output:'written-private-file'}))
    if(result.health.status!=='retrieved')process.exitCode=1
  }catch{console.error('Invalid configuration or output already exists/unwritable; no credential or raw response is printed.');process.exitCode=2}
}
