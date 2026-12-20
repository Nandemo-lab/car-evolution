// Read-only validator for files retrieved from ONE scheduled workflow run.
// It never starts a run, requests a manufacturer page, writes issues or
// changes the publication pin. This is evidence consistency, not provenance
// by itself: acquire the metadata and artifact through the official GitHub UI/API.
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
const DAY=86400000
const anchor=Date.parse('2026-10-27T15:17:00Z')
const expectedMakers=['Toyota','Honda','Nissan','Suzuki','Daihatsu','Mazda','Subaru','Mitsubishi']
const count=x=>Number.isSafeInteger(x)&&x>=0
const positive=x=>count(x)&&x>0
const instant=x=>typeof x==='string'&&/Z$/.test(x)&&Number.isFinite(Date.parse(x))
const sha=x=>typeof x==='string'&&/^[a-f0-9]{40}$/.test(x)
const revision=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x)
const id=x=>typeof x==='string'&&/^[a-f0-9]{16}$/.test(x)
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
class EvidenceHold extends Error {}
function fail(reason){throw new EvidenceHold(reason)}
export function scheduledResearchWindow(dateJst){
 if(typeof dateJst!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(dateJst)||!Number.isFinite(Date.parse(dateJst+'T00:00:00Z'))||new Date(dateJst+'T00:00:00Z').toISOString().slice(0,10)!==dateJst)fail('Invalid JST date')
 const start=Date.parse(dateJst+'T00:17:00+09:00')
 if(start<anchor||(start-anchor)%(14*DAY)!==0)fail('Not the configured fortnightly research date')
 return {start:new Date(start).toISOString(),regularWeekEndExclusive:new Date(start+7*DAY).toISOString(),recoveryWeekEndExclusive:new Date(start+14*DAY).toISOString()}
}
export function validateScheduledTrendEvidence({dateJst,run,artifact,result,packet,config}={}){
 const window=scheduledResearchWindow(dateJst)
 if(run?.workflow_id!==400634278||run?.event!=='schedule'||run?.head_branch!=='main'||run?.status!=='completed'||run?.conclusion!=='success'||
    !positive(run.id)||!positive(run.run_attempt)||!sha(run.head_sha)||!instant(run.run_started_at)||!instant(run.updated_at))fail('Not a successful scheduled Trend Radar run')
 const started=Date.parse(run.run_started_at),finished=Date.parse(run.updated_at)
 if(started<Date.parse(window.start)||started>=Date.parse(window.recoveryWeekEndExclusive)||finished<started)fail('Run outside expected research/recovery window')
 const regularWeek=started<Date.parse(window.regularWeekEndExclusive)
 if(artifact?.name!=='trend-radar-complete-'+run.id||artifact.expired!==false||artifact.workflow_run?.id!==run.id||
    !positive(artifact.id)||!positive(artifact.size_in_bytes)||!instant(artifact.created_at))fail('Missing exact completed artifact')
 if(result?.due!==true||result.mode!=='live'||!instant(result.generatedAt)||!Array.isArray(result.sources)||!Array.isArray(result.candidates)||
    !Array.isArray(result.errors)||result.errors.length||!Array.isArray(result.holds))fail('Research incomplete or fixture')
 const generated=Date.parse(result.generatedAt),created=Date.parse(artifact.created_at)
 if(generated<started||created<generated||created>finished)fail('Artifact/result chronology mismatch')
 const entries=config?.officialSources
 if(!Array.isArray(entries)||entries.length!==expectedMakers.length||new Set(entries.map(e=>e.maker)).size!==expectedMakers.length||
    expectedMakers.some(m=>!entries.some(e=>e.maker===m)))fail('Unexpected configured official makers')
 for(const e of entries){const u=new URL(e.url);if(u.protocol!=='https:'||u.username||u.password||u.port||u.hash)fail('Invalid official source configuration')}
 if(result.lookbackDays!==config.lookbackDays||!positive(result.lookbackDays))fail('Lookback configuration mismatch')
 const sources=result.sources.filter(s=>s.type==='official')
 if(sources.length!==entries.length||new Set(sources.map(s=>s.name)).size!==entries.length)fail('Incomplete or duplicated makers')
 const sourceEvidence=entries.map(e=>{
   const s=sources.find(s=>s.name===e.maker)
   if(!s||s.url!==e.url||s.ok!==true||s.partialRecovery||!count(s.discovered)||!count(s.checked)||s.checked!==s.discovered||!count(s.matches)||
      (s.listingCoverage!==undefined&&s.listingCoverage?.complete!==true))fail('Unproven manufacturer listing/detail coverage')
   return {maker:e.maker,checked:s.checked,matches:s.matches,listingCoverage:s.listingCoverage?.complete??null}
 })
 const fingerprint=createHash('sha256').update(result.candidates.map(c=>`${c.model}|${c.url}|${c.date}|${c.evidenceRevision||'fixture'}`).join('\n')).digest('hex').slice(0,16)
 if(result.fingerprint!==fingerprint)fail('Result fingerprint mismatch')
 const official=result.candidates.filter(c=>c.evidence==='official-detail'),wanted=new Map()
 for(const c of official){
   const configEntry=entries.find(e=>e.maker===c.maker),u=new URL(c.url)
   if(!configEntry||u.protocol!=='https:'||u.hostname!==new URL(configEntry.url).hostname||u.username||u.password||u.port||u.hash||!revision(c.evidenceRevision)||typeof c.model!=='string'||!c.model.trim())fail('Invalid official candidate')
   const stableId=createHash('sha256').update(c.maker+'|'+c.model+'|'+c.url).digest('hex').slice(0,16)
   if(wanted.has(stableId))fail('Duplicated official candidate')
   wanted.set(stableId,c)
 }
 if(packet?.schemaVersion!==2||packet.mode!=='live'||packet.generatedAt!==result.generatedAt||packet.productionStatus!=='NOT_PUBLISHED'||
    !Array.isArray(packet.rows)||!Array.isArray(packet.unchanged)||!Array.isArray(packet.backlog)||!same(packet.holds,result.holds)||!same(packet.errors,result.errors))fail('Review packet does not match result')
 const covered=new Set()
 for(const row of [...packet.rows,...packet.unchanged]){
   const c=wanted.get(row.id)
   if(!id(row.id)||!c||covered.has(row.id)||row.revision!==c.evidenceRevision||row.sourceUrl!==c.url)fail('Unmatched or duplicate editorial entry')
   covered.add(row.id)
 }
 if(covered.size!==wanted.size)fail('Official candidate lost from review packet')
 return {status:'scheduled-research-evidence-consistent',runId:run.id,artifactId:artifact.id,headSha:run.head_sha,
   dateJst,window,executionWindow:regularWeek?'regular-week':'recovery-week',firstAttempt:run.run_attempt===1,
   officialMakers:sourceEvidence,reportedOfficialCandidates:official.length,editorialRows:packet.rows.length,unchangedRows:packet.unchanged.length,
   heldItems:result.holds.length,backlogItems:packet.backlog.length,
   candidateCountZeroIsNotFailure:result.candidates.length===0,editorialReviewStillRequired:true,
   authenticationOfArtifactBytesByThisValidator:false,automaticOperationComplete:false,affiliateContractVerified:false,publicationAuthorized:false,dispatched:false}
}
async function main(){
 const [dateJst,...files]=process.argv.slice(2)
 if(files.length!==5)fail('Usage: trend-radar-scheduled-evidence DATE_JST run.json artifact.json result.json review-packet.json official-sources.json')
 const [run,artifact,result,packet,config]=await Promise.all(files.map(async p=>JSON.parse(await readFile(p,'utf8'))))
 console.log(JSON.stringify(validateScheduledTrendEvidence({dateJst,run,artifact,result,packet,config}),null,2))
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{await main()}catch(err){console.error('Scheduled evidence held: '+(err instanceof EvidenceHold?err.message:'Invalid or unreadable input'));process.exitCode=1}
}
