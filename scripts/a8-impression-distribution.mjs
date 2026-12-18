import {readFile,writeFile,stat} from 'node:fs/promises'
import {diagnoseA8Distribution} from '../src/a8-impression-distribution.js'
const args=process.argv.slice(2)
const input=args.find(x=>x.startsWith('--input='))?.slice(8)
const output=args.find(x=>x.startsWith('--out='))?.slice(6)
if(args.length!==2||!input||!output||input===output){
  console.error('Usage: node scripts/a8-impression-distribution.mjs --input=/private/input.json --out=/private/new-report.json')
  process.exitCode=2
}else{
 try{
   const meta=await stat(input)
   if(!meta.isFile()||meta.size>1024*1024)throw Error('Invalid input')
   const report=diagnoseA8Distribution(JSON.parse(await readFile(input,'utf8')))
   await writeFile(output,JSON.stringify(report,null,2)+'\n',{flag:'wx',mode:0o600})
   console.log(JSON.stringify({output:'written-private-file',aligned:report.aligned,findings:report.findings}))
 }catch{console.error('Invalid aggregate or output unavailable; input and output data not printed.');process.exitCode=2}
}
