import {writeFile} from 'node:fs/promises'
import {collectCarvistaGoogle} from '../src/free-google-kpi.js'
const opts=Object.fromEntries(process.argv.slice(2).map(x=>{const i=x.indexOf('=');return i>0?[x.slice(0,i),x.slice(i+1)]:[x,true]}))
if(!opts['--gsc-end']||!opts['--ga4-end']||typeof opts['--out']!=='string'||Object.keys(opts).some(k=>!['--gsc-end','--ga4-end','--out','--totals-only','--inspect','--month','--as-of','--ga4-settled-through'].includes(k))){
  console.error('Usage: node scripts/free-google-kpi.mjs --gsc-end=YYYY-MM-DD --ga4-end=YYYY-MM-DD --out=/private/path/report.json [--totals-only] [--inspect=/path.html,/other.html] [--month=YYYY-MM --as-of=YYYY-MM-DD --ga4-settled-through=YYYY-MM-DD]')
  process.exitCode=2
}else{
  try{
    const result=await collectCarvistaGoogle({gscEnd:opts['--gsc-end'],ga4End:opts['--ga4-end'],gscToken:process.env.CARVISTA_GSC_ACCESS_TOKEN,ga4Token:process.env.CARVISTA_GA4_ACCESS_TOKEN,includeDetails:!opts['--totals-only'],month:opts['--month']??null,asOfDate:opts['--as-of']??null,ga4SettledThrough:opts['--ga4-settled-through']??null,inspectPaths:typeof opts['--inspect']==='string'?opts['--inspect'].split(','):[]})
    await writeFile(opts['--out'],JSON.stringify(result,null,2)+'\n',{mode:0o600,flag:'wx'})
    console.log(JSON.stringify({site:result.site,periods:result.periods.map(p=>({days:p.days,gsc:p.gsc.status,ga4:p.ga4.status})),output:'written-private-file'}))
    if(result.periods.some(p=>p.gsc.status!=='retrieved'||p.ga4.status!=='retrieved'))process.exitCode=1
  }catch{console.error('Invalid configuration or output already exists/unwritable; no credential or raw response is printed.');process.exitCode=2}
}
