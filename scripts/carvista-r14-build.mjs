// Runs only when explicitly invoked via npm run build:r14 in an isolated ux/*
// checkout. No deploy/CI/workflow/API calls, and ordinary npm build is unchanged.
import { spawnSync, execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, writeFileSync, readFileSync, renameSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve, relative } from 'node:path'
const root=fileURLToPath(new URL('../',import.meta.url))
const payload=resolve(root,'scripts/carvista-r14')
const previewOnly=process.argv.includes('--preview-only-locks')
if(process.argv.slice(2).some(a=>a!=='--preview-only-locks'))throw Error('unsupported build flag')
const git=(...args)=>execFileSync('git',['-C',root,...args],{encoding:'utf8'}).trim()
const branch=git('symbolic-ref','--short','HEAD')
if(!branch.startsWith('ux/')&&branch!=='codex/carvista-r14-source-integration-20261223')throw Error('R14 build requires the isolated R14 branch or local ux/* worktree')
const baseCommit='de64090f01a3f55bc449d6ba1bad2280bf117dc6'
const catalogueCommit='f6a8ec3643e0db5c3c9acefd41e8782f04b53f8b'
execFileSync('git',['-C',root,'merge-base','--is-ancestor',baseCommit,'HEAD'])
const baseline=process.env.CARVISTA_R14_C_BASELINE
const receipt=process.env.CARVISTA_R14_C_RECEIPT
const official=process.env.CARVISTA_R14_PUBLIC_SITEMAP
const published=process.env.CARVISTA_R14_C_PUBLISHED
if(!official||!published)throw Error('Provide exact official V17 sitemap and reconstructed official published stage.')
if(!baseline||!receipt)throw Error('Set CARVISTA_R14_C_BASELINE and CARVISTA_R14_C_RECEIPT from an exact C source baseline, before rebuilding.')
const raw=resolve(root,'.r14-build/base-dist')
const output=resolve(root,'dist')
const proof=resolve(root,'.r14-build')
const vite=resolve(root,'node_modules/vite/bin/vite.js')
for(const p of [raw,output,proof])if(existsSync(p))throw Error('Refusing to overwrite existing output: '+relative(root,p))
if(!existsSync(vite))throw Error('The project lockfile dependencies are not installed. No automatic download/paid install was attempted.')
const run=(cmd,args,extraEnv={})=>{
  const r=spawnSync(cmd,args,{cwd:root,env:{...process.env,...extraEnv},stdio:'inherit'})
  if(r.error)throw r.error
  if(r.status!==0)throw Error(cmd+' failed with '+r.status)
}
const python=process.env.CARVISTA_R14_PYTHON||'python3'
mkdirSync(proof)
writeFileSync(resolve(proof,'BUILD_STATUS.json'),JSON.stringify({state:'IN_PROGRESS',releaseAllowed:false,lockReviewOnly:previewOnly,sourceBase:baseCommit},null,2))
// Explicitly skip all postinstall/build deployment wrappers. R14 uses the same
// project Vite config with its unchanged SEO, ads, sitemap, C assets, R11 JS.
run(process.execPath,[vite,'build','--outDir',raw],{CARVISTA_LOCKED_PREVIEW_ONLY:previewOnly?'1':'0',VITE_GA_MEASUREMENT_ID:'G-0KJP4GT8H8'})
// The R14 authored source transforms the actual generated HTML and attaches the
// actual source CSS/JS. The output is then subject to the existing npm quality gate.
const report=resolve(proof,'design-transform.json')
const builder=resolve(payload,'build.py')
run(python,[builder,'--base',raw,'--output',output,'--report',report,'--public-sitemap',resolve(official),...(previewOnly?['--review-locked']:[])])
run(python,[resolve(payload,'verify-preservation.py'),'verify','--baseline',resolve(baseline),'--receipt',resolve(receipt),'--stage',output,'--locks',resolve(root,'docs/operations/seo-growth-27-lock-review-20261220.json'),'--report',resolve(proof,'preservation.json'),...(previewOnly?['--preview-only-locks']:[])])
// Existing V17 quality:gate expects dist/; no standalone success is substituted.
run(process.platform==='win32'?'npm.cmd':'npm',['run','quality:gate'],{CARVISTA_LOCKED_PREVIEW_ONLY:previewOnly?'1':'0'})
if(!previewOnly){
 const stage=resolve(proof,'published-stage');
 run(process.execPath,[resolve(root,'scripts/staged-release-candidate.mjs'),'repair',resolve(official),resolve(output,'sitemap.xml'),output,stage,git('rev-parse','HEAD'),resolve(root,'docs/operations/production-baseline.json')])
 run(python,[resolve(payload,'verify-published.py'),'--baseline',resolve(published),'--stage',stage,'--official',resolve(official),'--raw-sitemap',resolve(output,'sitemap.xml'),'--locks',resolve(root,'docs/operations/seo-growth-27-lock-review-20261220.json'),'--report',resolve(proof,'published-preservation.json')])
 run(python,[resolve(root,'scripts/verify-studio-release-floor.py'),stage,resolve(root,'docs/operations/studio-catalogue-release-floor.json'),'--output',resolve(proof,'studio-floor.json')])
}
writeFileSync(resolve(proof,'BUILD_STATUS.json'),JSON.stringify({state:'ISOLATED_QUALITY_GATE_PASSED_AWAITING_BROWSER_AND_REVIEW',releaseAllowed:false,lockReviewOnly:previewOnly,sourceBase:baseCommit},null,2))
