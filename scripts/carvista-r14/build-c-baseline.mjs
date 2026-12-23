// Invoke this tool from the R14 evidence package against a separate clean
// C-source worktree. Does not run a deploy wrapper or install dependencies.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const [checkout,receipt]=process.argv.slice(2).map(s=>resolve(s));
if(!checkout||!receipt)throw Error('usage: node build-c-baseline.mjs /path/to/C-worktree /path/receipt.json');
const c='de64090f01a3f55bc449d6ba1bad2280bf117dc6';
const tree='199a1ddd8d2497fa5dcb4763d14f36dc1daee0eb';
const git=(...a)=>execFileSync('git',['-C',checkout,...a],{encoding:'utf8'}).trim();
if(git('rev-parse','HEAD')!==c||git('rev-parse','HEAD^{tree}')!==tree||git('status','--porcelain','--untracked-files=no'))throw Error('exact clean C checkout required');
const branch=git('symbolic-ref','--short','HEAD');
if(!branch.startsWith('ux/'))throw Error('separate isolated ux/* baseline checkout required');
const dist=resolve(checkout,'dist'),vite=resolve(checkout,'node_modules/vite/bin/vite.js');
if(existsSync(dist)||existsSync(receipt))throw Error('refusing overwrite');
if(!existsSync(vite))throw Error('Vite dependency is unavailable; no automatic installation.');
const run=(bin,args)=>{const out=spawnSync(bin,args,{cwd:checkout,stdio:'inherit',env:{...process.env,CARVISTA_LOCKED_PREVIEW_ONLY:'0',VITE_GA_MEASUREMENT_ID:'G-0KJP4GT8H8'}});if(out.error||out.status!==0)throw out.error||Error(bin+' failed: '+out.status)};
run(process.execPath,[vite,'build']);
run(process.platform==='win32'?'npm.cmd':'npm',['run','quality:gate']);
run('python3',[fileURLToPath(new URL('./verify-preservation.py',import.meta.url)),'baseline-receipt','--checkout',checkout,'--dist',dist,'--receipt',receipt]);
