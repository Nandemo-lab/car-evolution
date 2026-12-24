// Read-only adapter for actual fortnightly review-packet.json. It cannot publish,
// change dates, regenerate facts or bypass the exact paragraph manifest gate.
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
const assert = (ok,msg)=>{if(!ok)throw Error(msg)}
const hash = s=>createHash('sha256').update(s).digest('hex')
const validPath = s=>typeof s==='string' && /^[a-zA-Z0-9_./-]+$/.test(s) && !s.startsWith('/') && !s.split('/').some(x=>!x||x==='.'||x==='..')
export function admitEditorialPacket(packet,visual,staging){
 assert(packet.schemaVersion===2 && packet.productionStatus==='NOT_PUBLISHED' && Array.isArray(packet.rows) && Array.isArray(packet.errors) && Array.isArray(packet.holds),'unknown editorial packet schema')
 assert(Array.isArray(visual.targetPages) && visual.targetPages.length===542 && new Set(visual.targetPages).size===542,'invalid approved visual manifest')
 assert(Array.isArray(staging.evidence) && Array.isArray(staging.deferredWithoutRedirect),'invalid stage manifest')
 const pub = new Set(staging.evidence.map(r=>r.path.slice(1)||'index.html')),held=new Set(staging.deferredWithoutRedirect.map(r=>r.slice(1))),review=new Set(visual.targetPages)
 assert(pub.size===1018 && held.size===25 && ![...pub].some(x=>held.has(x)),'publication perimeter changed')
 const seen=new Set();const rows=packet.rows.map(row=>{
  assert(typeof row.id==='string'&&/^[a-f0-9]{16}$/.test(row.id)&&!seen.has(row.id),'invalid or duplicate editorial ID');seen.add(row.id)
  assert(row.productionStatus==='NOT_PUBLISHED' && row.status==='EDITORIAL_VERIFICATION_REQUIRED' && Array.isArray(row.targets)&&row.targets.every(validPath),'untrusted editorial target/publication status')
  const html=row.targets.filter(p=>p.endsWith('.html'));const source=row.targets.filter(p=>!p.endsWith('.html'))
  const published=html.filter(p=>pub.has(p));const deferred=html.filter(p=>held.has(p));const unknown=html.filter(p=>!pub.has(p)&&!held.has(p));const diagrams=html.filter(p=>review.has(p));
  return {id:row.id,model:row.model,revision:row.revision??null,status:'REVIEW_REQUIRED',published,held:deferred,unknown,sourceFiles:source,diagramPages:diagrams,requiresFullManifestValidation:source.length>0||diagrams.length>0,requiresNewRouteApproval:!html.length||unknown.length>0||deferred.length>0,publish:false}
 })
 return {status:packet.errors.length?'HOLD_SOURCE_GAPS':'HOLD_EDITORIAL_REVIEW',rows,approvedPreview:visual.previewCommit,existingPublicationCount:pub.size,heldPublicationCount:held.size,visualPageCount:review.size,affectedExistingPages:[...new Set(rows.flatMap(r=>r.published))].sort(),affectedDiagramPages:[...new Set(rows.flatMap(r=>r.diagramPages))].sort(),sourceErrorCount:packet.errors.length,manualReReviewRequired:true,exactPostbuildGateRequired:true,existingLedgerChanged:false,publicationPerformed:false,releaseAllowed:false}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [packet,stage]=process.argv.slice(2);assert(packet&&stage,'usage: monograph-editorial-admission.mjs review-packet.json phase-n-release-manifest.json')
 const input=readFileSync(packet),manifest=readFileSync(new URL('./monograph-approved-ui-manifest.json',import.meta.url)),s=readFileSync(stage)
 const result=admitEditorialPacket(JSON.parse(input),JSON.parse(manifest),JSON.parse(s));console.log(JSON.stringify({...result,packetSha256:hash(input),visualManifestSha256:hash(manifest),stageManifestSha256:hash(s)},null,2))
}
