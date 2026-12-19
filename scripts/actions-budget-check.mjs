// Local-only pre-dispatch check. It never dispatches or changes any workflow.
import {readFile,lstat} from 'node:fs/promises'
import {assessActionsBudget} from '../src/actions-budget-guard.js'

const hold = reason => ({status:'hold',reasons:[reason],dispatchPerformed:false,publicationAuthorized:false})
const args=process.argv.slice(2)
let result
try {
  if(args.length!==1 || !args[0].startsWith('--input=') || args[0].length<=8) throw Error('invalid-input')
  const path=args[0].slice(8)
  const info=await lstat(path)
  if(!info.isFile()||info.size>65536) throw Error('invalid-input')
  const value=JSON.parse(await readFile(path,'utf8'))
  // Never accept caller-provided now, rate overrides or arbitrary runners.
  if(!value||typeof value!=='object'||Array.isArray(value)||
     Object.keys(value).some(k=>!['snapshot','reservedJobs','plannedJobs','sharedBufferMills'].includes(k)))
    result=hold('unexpected-input-fields')
  else if(!Array.isArray(value.reservedJobs)||!Array.isArray(value.plannedJobs)||!value.plannedJobs.length||
     ![...value.reservedJobs,...value.plannedJobs].every(j=>j?.runner==='linux-standard'))
    result=hold('planned-jobs-or-standard-linux-runner-unverified')
  else result=assessActionsBudget({...value,now:new Date().toISOString()})
} catch {
  result=hold('invalid-or-unreadable-budget-input')
}
console.log(JSON.stringify(result))
process.exitCode=result.status==='within-planning-estimate'?0:1
