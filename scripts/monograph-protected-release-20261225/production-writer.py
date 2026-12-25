#!/usr/bin/env python3
"""DRAFT, activate only after separate OWNER approval and protected environment.
New one-shot asset-first writer. No old writer import, no mutation retries, no private
artifact or new production credential. All publication and recovery target CarVista only."""
import argparse, datetime as dt, importlib.util, json, os, pathlib, re, shutil, subprocess, sys, time, urllib.request
P=pathlib.Path
HERE=P(__file__).resolve().parent
C='ee8f97b0-a1b6-4b12-81ef-5d02aea4c6a2'
ACCOUNT='7c95490ce685c0d13ba1a6adc7573624'
NAME='carvista-static'
REPO='Nandemo-lab/car-evolution'
SOURCE='c39c1ee7fc26d88a85fa6cfd2340930a72eb65e2'
CONFIG_SHA='0a26279f1dc04e5d7235543b6f05a3ab3414e12ce0992da2576537afe93b86c3'
UUID=re.compile(r'^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$')
def must(v,msg):
 if not v:raise RuntimeError(msg)
def version(v):
 must(isinstance(v,str) and UUID.fullmatch(v),'invalid version');return v
def module(name,path):
 spec=importlib.util.spec_from_file_location(name,path);m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m);return m
public=module('public_recon',HERE/'reconstruct-public.py')
verify=module('public_plan',HERE/'verify-public-plan.py')
class NoRedirect(urllib.request.HTTPRedirectHandler):
 def redirect_request(self,*a,**k):return None
op=urllib.request.build_opener(NoRedirect())
def api_json(url,token=None):
 headers={'Accept':'application/json','User-Agent':'CarVista-protected-release/1.0'}
 if token:headers['Authorization']='Bearer '+token
 with op.open(urllib.request.Request(url,headers=headers),timeout=25) as f:
  must(f.status==200 and f.url==url,'read-only API response mismatch')
  return json.load(f)
class CF:
 def __init__(self,wrangler,work):
  self.wrangler=wrangler;self.work=work
  must(os.getenv('CLOUDFLARE_ACCOUNT_ID')==ACCOUNT and bool(os.getenv('CLOUDFLARE_API_TOKEN')),'protected existing credential/account missing')
 def get(self,path):
  must(path=='deployments?per_page=1' or re.fullmatch('versions/[a-f0-9-]{36}',path),'unsupported scope')
  r=api_json('https://api.cloudflare.com/client/v4/accounts/'+ACCOUNT+'/workers/scripts/'+NAME+'/'+path,os.environ['CLOUDFLARE_API_TOKEN'])
  must(r['success'] is True,'Cloudflare read failed');return r['result']
 def active(self):
  vs=self.get('deployments?per_page=1')['deployments'][0]['versions']
  must(len(vs)==1 and vs[0]['percentage']==100,'not sole active 100%');return version(vs[0]['version_id'])
 def attributed(self,v,msg):
  r=self.get('versions/'+version(v));return r.get('id')==v and r.get('annotations',{}).get('workers/message')==msg
 def cli(self,folder,argv):
  path=self.work/'wrangler-private.log'
  try:
   with path.open('wb') as f:
    code=subprocess.run(['node',str(self.wrangler),*argv],cwd=folder,stdout=f,stderr=subprocess.STDOUT,timeout=300).returncode
   raw=path.read_text(errors='replace');ids=set(re.findall(r'Current Version ID:\s*([0-9a-f-]{36})',raw))
   must(code==0,'Cloudflare CLI failed or ambiguous; no retry')
   return ids
  finally:path.unlink(missing_ok=True)
 def deploy(self,folder,msg):
  ids=self.cli(folder,['deploy','--config','wrangler.staged.deploy.jsonc','--message',msg])
  must(len(ids)==1,'Cloudflare version receipt incomplete');return version(next(iter(ids)))
 def rollback(self,folder,target,msg):
  self.cli(folder,['rollback',version(target),'--config','wrangler.staged.deploy.jsonc','--name',NAME,'--yes','--message',msg])
def rollback_decision(s,active,attributed):
 """Pure bounded recovery. After final attempt, C is never safe to restore."""
 version(active)
 must(s.get('original')==C,'baseline drift')
 if not s.get('bridgeAttempted'):
  must(active==C,'unattributed active version');return C,False
 if s.get('finalAttempted'):
  b=version(s.get('bridgeVersion'));must(s.get('bridgeVerified') is True and b!=C,'no verified asset-retaining bridge')
  if active==b:return b,False
  must(active!=C and attributed(active,s['finalMessage']),'unattributed final or unexpected C');return b,True
 if active==C:return C,False
 must(attributed(active,s['bridgeMessage']),'unattributed bridge');return C,True
def current_main():
 d=api_json('https://api.github.com/repos/'+REPO+'/git/ref/heads/main')
 must(d['object']['sha']==os.getenv('GITHUB_SHA'),'main moved')
def fresh_operator_check():
 e=json.loads(P(os.environ['GITHUB_EVENT_PATH']).read_text());i=e['inputs']
 stamp=dt.datetime.fromisoformat(i['fresh_operator_check_utc'].replace('Z','+00:00'));now=dt.datetime.now(dt.timezone.utc)
 must(stamp.tzinfo is not None and 0<=(now-stamp).total_seconds()<=6*3600,'fresh actual A8/Free/budget operator check expired')
 must(i['ad_receipt_blob']=='eb7cc998aebb2a542215e86dde71c388708d8006' and now<dt.datetime.fromisoformat('2026-12-30T23:09:00+00:00'),'ad receipt/deadline drift')
def guard():
 must(os.getenv('GITHUB_ACTIONS')=='true' and os.getenv('GITHUB_REPOSITORY')==REPO and os.getenv('GITHUB_REF')=='refs/heads/main' and os.getenv('GITHUB_EVENT_NAME')=='workflow_dispatch' and os.getenv('GITHUB_RUN_ATTEMPT')=='1','not authorized protected main dispatch')
 must(os.getenv('GITHUB_WORKFLOW_REF')==REPO+'/.github/workflows/carvista-monograph-protected-20261225.yml@refs/heads/main','workflow identity drift')
 e=json.loads(P(os.environ['GITHUB_EVENT_PATH']).read_text())
 must(e['repository']['private'] is False and e['inputs']['candidate']==SOURCE and e['inputs']['owner_confirmation']=='OWNER_APPROVED_CARVISTA_MONOGRAPH_C39C1EE','owner input missing; environment review is independently required')
 current_main()
def read_state(work):
 p=work/'release-state.json'
 return json.loads(p.read_text()) if p.exists() else {'original':C,'bridgeAttempted':False,'finalAttempted':False,'bridgeVerified':False,'rollbackAttempted':False,'finalVerified':False}
def state(work,s):
 p=work/'release-state.tmp';p.write_text(json.dumps(s,indent=2)+'\n');p.replace(work/'release-state.json')
def assert_active(cf,v,msg=None):
 for _ in range(8):
  try:
   if cf.active()==v and (msg is None or cf.attributed(v,msg)):return
  except Exception:pass
  time.sleep(3)
 raise RuntimeError('active version or attribution not confirmed')
def payload_folder(work,source,mode):
 src=work/'C' if mode=='C' else work/'composed'/mode
 want=public.EXPECT[mode];inv=public.actual(src)
 must((len(inv),public.payload(inv))==want,'exact payload drift')
 cfg=source/'wrangler.staged.deploy.jsonc'
 must(public.file_digest(cfg)==CONFIG_SHA,'production config drift')
 d=work/('worker-'+mode)
 if not d.exists():
  d.mkdir(mode=0o700);shutil.copytree(src,d/'release-staged');shutil.copyfile(cfg,d/'wrangler.staged.deploy.jsonc')
 must(public.file_digest(d/'wrangler.staged.deploy.jsonc')==CONFIG_SHA and public.actual(d/'release-staged')==inv,'worker payload/config drift')
 return d
def checks(work,source,mode):
 manifest=work/'stage/phase-n-release-manifest.json'
 if mode!='C':
  return verify.plan(mode,work/'composed',manifest,source/'scripts/compose-monograph-protected-stage.py')
 # Use the exact previously live inventory; boundary list from already pinned plan.
 final=verify.plan('final',work/'composed',manifest,source/'scripts/compose-monograph-protected-stage.py')
 inv=public.actual(work/'C');must((len(inv),public.payload(inv))==public.EXPECT['C'],'restore C payload')
 ready=[('/' if p=='index.html' else '/'+p,200,*v,None) for p,v in inv.items() if p not in ('_headers','_redirects')]
 ready += [(p,status,*(inv['404.html'] if status==404 else (0,'')),target) for p,status,n,h,target in final if status!=200]
 must(len(ready)==1716 and len(set(x[0] for x in ready))==1716,'restore C plan')
 return ready
def observe(work,source,mode,tag,full=True):
 rows=checks(work,source,mode)
 if not full:
  common={'/','/cars/voxy.html','/cars/n-box.html','/sitemap.xml','/ads.txt'}
  picked=[x for x in rows if x[0] in common]
  if mode!='C':
   old=public.actual(work/'C');new=public.actual(work/'composed'/mode)
   additions=set(new)-set(old)
   names=sorted('/'+p for p in additions if p.startswith('assets/') and p.endswith(('.js','.css')))[:12]
   picked.extend(x for x in rows if x[0] in names)
  rows=picked;must(len(rows)>=5,'ordinary path observation plan')
 outcome=verify.observe('https://carvista.jp',rows,False)
 count=sum(x['pass'] for x in outcome)
 result={'mode':mode,'observed':len(outcome),'passed':count,'full':full}
 (work/(tag+'.json')).write_text(json.dumps(result,indent=2)+'\n')
 print(json.dumps(result),flush=True);must(count==len(outcome),'exact live GET mismatch')
def deploy(cf,work,source,s,mode):
 expected=C if mode=='bridge' else version(s['bridgeVersion'])
 must(not s['rollbackAttempted'] and not s[mode+'Attempted'],'one-shot mutation consumed')
 if mode=='final':must(s['bridgeVerified'] is True and 180<=time.time()-s['bridgePublishedAt']<=1800,'verified bridge dwell/state stale')
 fresh_operator_check();current_main();assert_active(cf,expected)
 folder=payload_folder(work,source,mode)
 msg=f"CarVista Monograph {mode} run {os.environ['GITHUB_RUN_ID']}"
 s[mode+'Attempted']=True;s[mode+'Message']=msg;state(work,s)
 must(cf.active()==expected,'active changed before mutation')
 v=cf.deploy(folder,msg);must(v!=expected,'version did not change')
 s[mode+'Version']=v;state(work,s);assert_active(cf,v,msg)
 s[mode+'PublishedAt']=time.time();state(work,s);print(mode+' active '+v,flush=True)
def compensate(cf,work,source):
 s=read_state(work)
 if not s['bridgeAttempted'] or s['finalVerified']:return
 if s.get('rollbackVerified') is True:
  assert_active(cf,version(s['rollbackTarget']));return
 if s['rollbackAttempted']:
  # Never repeat even if first attempt failed or was interrupted.
  must(s.get('rollbackVerified') is True,'rollback already attempted; manual read-only investigation');return
 target,needed=rollback_decision(s,cf.active(),cf.attributed)
 if not needed:
  # An unsuccessful/timed-out deploy can still be accepted shortly later.
  for _ in range(6):
   time.sleep(10);target,needed=rollback_decision(s,cf.active(),cf.attributed)
   if needed:break
 mode='C' if target==C else 'bridge'
 if needed:
  active=cf.active();target2,needed2=rollback_decision(s,active,cf.attributed);must(target2==target and needed2,'compensation state changed')
  folder=payload_folder(work,source,mode)
  s['rollbackAttempted']=True;s['rollbackTarget']=target;state(work,s)
  must(cf.active()==active,'foreign mutation immediately before rollback')
  cf.rollback(folder,target,f"CarVista Monograph restore run {os.environ['GITHUB_RUN_ID']}")
 assert_active(cf,target);observe(work,source,mode,'restored-full')
 assert_active(cf,target);s=read_state(work);s['rollbackVerified']=True;s['rollbackTarget']=target;state(work,s)
 print('RESTORED_'+mode.upper()+'_VERIFIED',flush=True)
def main():
 p=argparse.ArgumentParser();p.add_argument('action',choices=['publish','compensate']);p.add_argument('work',type=P);p.add_argument('source',type=P);p.add_argument('wrangler',type=P);a=p.parse_args()
 guard();w=a.work.resolve();source=a.source.resolve();must(w.is_dir(),'reconstruction missing');cf=CF(a.wrangler.resolve(),w)
 if a.action=='compensate':compensate(cf,w,source);return
 fresh_operator_check()
 s=read_state(w);must(not (w/'release-state.json').exists(),'one-shot run state exists')
 for mode in ('C','bridge','final'):payload_folder(w,source,mode)
 for mode in ('bridge','final'):checks(w,source,mode)
 assert_active(cf,C);observe(w,source,'C','before-bridge-smoke',False);assert_active(cf,C)
 try:
  deploy(cf,w,source,s,'bridge')
  time.sleep(15);observe(w,source,'bridge','bridge-full')
  for i in range(3):observe(w,source,'bridge',f'bridge-round-{i+1}',False);time.sleep(5)
  time.sleep(max(0,180-(time.time()-s['bridgePublishedAt'])));assert_active(cf,s['bridgeVersion'],s['bridgeMessage'])
  observe(w,source,'bridge','before-final-smoke',False);s['bridgeVerified']=True;state(w,s)
  deploy(cf,w,source,s,'final')
  time.sleep(15);observe(w,source,'final','final-full')
  for i in range(3):observe(w,source,'final',f'final-round-{i+1}',False);time.sleep(5)
  # End-to-end live UI/advertisement DOM, with Cloudflare credentials absent from the browser child.
  env={k:v for k,v in os.environ.items() if k not in ('CLOUDFLARE_API_TOKEN','CLOUDFLARE_ACCOUNT_ID','GH_TOKEN','GITHUB_TOKEN')}
  res=subprocess.run([sys.executable,str(HERE/'browser-public-check.py'),str(w/'composed/final'),str(source/'docs/operations/a8-contract-reverification-20261224.json'),str(w/'browser-live.json'),'--live-owner-approved'],env=env,timeout=1500)
  must(res.returncode==0,'live browser observations did not pass')
  d=json.loads((w/'browser-live.json').read_text());must(d['status']=='LIVE_BROWSER_PASS' and d['ad']==128 and d['ui']==28 and d['externalNetworkAllowed']==d['realAdClicks']==0,'live browser proof')
  assert_active(cf,s['finalVersion'],s['finalMessage']);s['finalVerified']=True;state(w,s)
  print(json.dumps({'status':'CARVISTA_MONOGRAPH_PUBLICATION_VERIFIED','version':s['finalVersion'],'bridge':s['bridgeVersion'],'source':SOURCE,'edgeGETs':3762,'adDOM':128,'ui':28}),flush=True)
 except BaseException:
  # Do not retry a deployment. The workflow's always() step handles a process interruption.
  try:compensate(cf,w,source)
  except Exception:print('HOLD: compensation not verified; preserve current state and investigate',file=sys.stderr)
  raise
if __name__=='__main__':
 try:main()
 except Exception as e:
  print('HOLD: protected publication halted: '+(str(e) if type(e) is RuntimeError else type(e).__name__),file=sys.stderr);sys.exit(2)
