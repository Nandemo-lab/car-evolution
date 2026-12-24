import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {admitEditorialPacket} from './monograph-editorial-admission.mjs'
const digest=b=>createHash('sha256').update(b).digest('hex')
const PIN='88b7b08ad67899d27d28ced2b389e3b2c43f0cc89bb6f3e0a788b66e3470ac24'
export function classifyScheduledPacket(packetBytes,indexBytes){
 if(digest(indexBytes)!==PIN)throw Error('Approved editorial perimeter changed; independent review required')
 const index=JSON.parse(indexBytes),packet=JSON.parse(packetBytes)
 if(index.schemaVersion!==1||index.productionStatus!=='NOT_PUBLISHED')throw Error('Unexpected editorial approval state')
 const result=admitEditorialPacket(packet,{targetPages:index.targetPages,previewCommit:index.approvedPreview},{evidence:index.publishedPaths.map(path=>({path})),deferredWithoutRedirect:index.heldPaths})
 return {...result,candidateSource:index.candidateSource,candidateTree:index.candidateTree,finalPayload:index.candidateFinalPayload,packetSha256:digest(packetBytes),perimeterSha256:PIN,requiresIndependentFactualReview:true,requiresFullInputLockRecheck:true,rows:result.rows.map(row=>({...row,requiresIndependentFactualReview:true,requiresFullInputLockRecheck:true,publish:false})),releaseAllowed:false,publicationPerformed:false}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const input=readFileSync(process.argv[2]||'outputs/trend-radar/review-packet.json')
 const index=readFileSync(new URL('../docs/operations/monograph-editorial-perimeter-20261224.json',import.meta.url))
 console.log(JSON.stringify(classifyScheduledPacket(input,index),null,2))
}
