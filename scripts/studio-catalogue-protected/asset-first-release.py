#!/usr/bin/env python3
"""Protected two-stage publish and one compensation. NOT an activation.
No automatic retries of any mutation. If C could ever have been served, A is
permanently excluded from automated rollback for this run."""
import argparse,concurrent.futures,importlib.util,json,os,pathlib,re,subprocess,time
HERE=pathlib.Path(__file__).parent
def load(name):
 s=importlib.util.spec_from_file_location(name,HERE/(name+'.py'));m=importlib.util.module_from_spec(s);s.loader.exec_module(m);return m
cf=load('cf-state');a=load('asset-first');live=a.live
ORIGINAL='6440df5b-accd-421f-91ae-51e3c257e21e'
UUID=re.compile(r'^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$')
CONFIG_SHA='0a26279f1dc04e5d7235543b6f05a3ab3414e12ce0992da2576537afe93b86c3'
def must(ok,msg):
 if not ok:raise ValueError(msg)
def version(v):
 must(isinstance(v,str) and UUID.fullmatch(v),'invalid Worker version');return v
def json_write(path,value):
 temp=path.with_suffix('.tmp');temp.write_text(json.dumps(value,indent=2)+'\n');temp.replace(path)
def state_read(path):
 if not path.exists():return {'original':ORIGINAL,'bridgeAttempted':False,'candidateAttempted':False,'rollbackAttempted':False}
 s=json.loads(path.read_text());must(s['original']==ORIGINAL,'original drift');return s
def require_active(want):
 version(want);must(cf.active()==want,'Worker drift, refuse mutation')
def attribution(v,message):
 version(v);r=cf.get('versions/'+v)
 return r.get('id')==v and r.get('annotations',{}).get('workers/message')==message
def confirm_active(want,message=None):
 for _ in range(5):
  try:
   if cf.active()==want and (message is None or attribution(want,message)):return
  except Exception:pass
  time.sleep(3)
 raise ValueError('active version confirmation failed')
def validate_package(root,stage):
 a.check_inventories(live.inventory(root/'baseline-stage'),live.inventory(root/'candidate-stage'))
 must(live.payload_hash(live.inventory(root/'bridge-stage'))==a.B,'bridge drift')
 w=root/(stage+'-worker')
 inv=live.inventory(w/'release-staged');must(inv==live.inventory(root/(stage+'-stage')),'deployed package mismatch')
 must(not (w/'release-staged'/'phase-n-release-manifest.json').exists(),'private manifest in deployed package')
 must(live.sha((w/'wrangler.staged.deploy.jsonc').read_bytes())==CONFIG_SHA,'Worker configuration drift')
 return w
def assert_http_receipt(root,mode):
 x=json.loads((root/'http.json').read_text());b=json.loads((root/'browser.json').read_text())
 expected={'baseline':(a.A,1661,617,128,a.CONTRACT['baselineSource']),'bridge':(a.B,1709,665,128,a.CONTRACT['baselineSource']),'candidate':(a.C,1709,665,136,a.CONTRACT['candidateSource'])}[mode]
 payload,n,assets,bn,source=expected
 must(x['pass'] is True and x['mode']==mode and x['origin']==live.CANON and x['source']==source and x['payload']==payload and x['observations']==n and x['assets']==assets and x['public']==1018 and x['held']==25 and x['privateManifest']==404 and x['verifiedEdgeBeaconCount']==1044 and x['edgeBeaconSha256']==live.EDGE_BEACON_SHA and not x['failures'] and len(x['redirects'])==4 and all(r['pass'] and r['status']==308 for r in x['redirects']),'exact full HTTP gate failed')
 must(b['pass'] is True and b['mode']==mode and b['origin']==live.CANON and b['observations']==bn and b['ads_per_width']=={'390':64,'1440':64} and b['interaction_checks']==(28 if mode=='candidate' else 0) and not b['failures'] and b['external_requests_allowed']==b['real_ad_clicks']==0,'exact browser gate failed')
 if mode=='candidate':
  g=b['ga_proof'];must(g['configuration'] and g['compare_event'] and g['blocked_ga_requests']>0 and g['actual_ga_transmissions']==0,'GA drift')
def require_convergence(path,src,dst):
 x=json.loads(path.read_text());must(x['pass'] is True and x['source']==src and x['target']==dst and x['consecutiveExactRounds']>=3,'no convergence receipt')
 last=x['scans'][-3:];names={a.url(n) for n in a.names()}
 must(len(last)==3 and all(len(v['rows'])==51 and {r['path'] for r in v['rows']}==names and all(r['classification']=='target' for r in v['rows']) for v in last),'convergence rows incomplete')
def can_publish_candidate(s):
 return s.get('bridgeConfirmed') is True and not s['candidateAttempted'] and not s['rollbackAttempted'] and bool(s.get('bridgeVersion'))
def rollback_decision(s,active,attrib):
 """Pure decision: return (rollback target, whether write needed).
   A foreign active version is always a hard stop."""
 version(active);must(s['original']==ORIGINAL and not s['rollbackAttempted'],'rollback not admissible')
 if not s['bridgeAttempted']:
  must(active==ORIGINAL,'unexpected active Worker');return ORIGINAL,False
 if s['candidateAttempted']:
  target=version(s['bridgeVersion'])
  must(s.get('bridgeConfirmed') and target!=ORIGINAL,'candidate attempt without verified bridge')
  if active==target:return target,False
  must(active!=ORIGINAL and (active==s.get('candidateVersion') or attrib(active,s['candidateMessage'])),'unattributed candidate active Worker')
  must(attrib(active,s['candidateMessage']),'candidate version message drift')
  return target,True
 if active==ORIGINAL:return ORIGINAL,False
 must((active==s.get('bridgeVersion') or attrib(active,s['bridgeMessage'])) and attrib(active,s['bridgeMessage']),'unattributed bridge active Worker')
 return ORIGINAL,True
def publish(stage,root,w,evidence):
 state=evidence/'release-state.json';s=state_read(state)
 worker=validate_package(root,stage)
 must(os.environ.get('GITHUB_REPOSITORY')=='Nandemo-lab/car-evolution' and os.environ.get('GITHUB_REF')=='refs/heads/main' and os.environ.get('GITHUB_RUN_ATTEMPT')=='1','not protected one-shot main')
 must(not s['rollbackAttempted'],'rollback consumed')
 expected=ORIGINAL if stage=='bridge' else s.get('bridgeVersion')
 if stage=='bridge':
  must(not s['bridgeAttempted'] and not s['candidateAttempted'],'bridge write consumed')
  require_active(expected)
  base=live.inventory(root/'baseline-stage');bridge=live.inventory(root/'bridge-stage')
  for p,n in [('/','index.html'),('/sitemap.xml','sitemap.xml')]:
   st,_,body=live.http(live.CANON,p);body=live.observed_body(live.CANON,p,body,n.endswith('.html'))
   must(st==200 and (len(body),live.sha(body))==base[n],'last-minute public baseline drift '+p)
  names=a.names()
  with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:rows=list(pool.map(lambda n:a.classify(live.CANON,n,base,bridge),names))
  json_write(evidence/'baseline-final-before-bridge.json',rows)
  must(len(rows)==51 and all(r['classification']=='target' for r in rows),'baseline final probe mismatch')
 else:
  must(can_publish_candidate(s),'candidate requires confirmed bridge')
  # A successful, fresh bridge full gate AND exact 3-round convergence.
  assert_http_receipt(evidence/'bridge','bridge')
  require_convergence(evidence/'bridge-convergence.json','baseline','bridge')
  must(0<=time.time()-s['bridgeConfirmedAt']<=1200,'bridge confirmation stale')
  must(time.time()-s['bridgePublishedAt']>=180,'minimum bridge dwell not completed')
  # Fresh ordinary URLs, no cache-bypass query; fail on any old or missing file.
  b=live.inventory(root/'bridge-stage');old=live.inventory(root/'baseline-stage')
  names=a.names()
  with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:rows=list(pool.map(lambda n:a.classify(live.CANON,n,b,old),names))
  json_write(evidence/'bridge-final-before-candidate.json',rows)
  must(len(rows)==51 and all(r['classification']=='target' and r['status']==200 for r in rows),'bridge final probe mismatch')
 require_active(expected)
 message=f"CarVista catalogue 43 asset-first {stage} run {os.environ['GITHUB_RUN_ID']}"
 s[stage+'Attempted']=True;s[stage+'Message']=message
 json_write(state,s) # durable before mutation
 require_active(expected)
 with (root/(stage+'-deploy.log')).open('wb') as log:
  exitcode=subprocess.run([str(w),'deploy','--config','wrangler.staged.deploy.jsonc','--message',message],cwd=worker,stdout=log,stderr=subprocess.STDOUT,timeout=300).returncode
 raw=(root/(stage+'-deploy.log')).read_text(errors='replace')
 found=re.findall(r'Current Version ID: ([a-f0-9-]{36})',raw)
 if len(set(found))==1:
  v=version(found[-1]);must(v!=expected,'same version ID')
  s[stage+'Version']=v;json_write(state,s)
 must(exitcode==0 and stage+'Version' in s,'deployment failed/ambiguous')
 confirm_active(s[stage+'Version'],message)
 s[stage+'PublishedAt']=int(time.time());json_write(state,s)
 print(stage,'published as',s[stage+'Version'])
def confirm_bridge(evidence):
 state=evidence/'release-state.json';s=state_read(state)
 must(s['bridgeAttempted'] and not s['candidateAttempted'] and not s['rollbackAttempted'],'bridge state')
 require_convergence(evidence/'bridge-convergence.json','baseline','bridge')
 assert_http_receipt(evidence/'bridge','bridge')
 require_active(s['bridgeVersion']);must(attribution(s['bridgeVersion'],s['bridgeMessage']),'bridge message drift')
 s['bridgeConfirmed']=True;s['bridgeConfirmedAt']=int(time.time());json_write(state,s)
def compensate(root,w,evidence):
 state=evidence/'release-state.json';s=state_read(state)
 active=cf.active();target,write=rollback_decision(s,active,attribution)
 # A CLI timeout can be followed by late acceptance. If the old target
 # is still active, wait on read-only queries before asserting no write.
 if not write and s['bridgeAttempted']:
  for _ in range(6):
   time.sleep(10);active=cf.active();target,write=rollback_decision(s,active,attribution)
   if write:break
 if not write:
  print('No compensation write needed; expected active',target)
 else:
  # Separate restore target and single attempt, never retry mutation.
  require_active(active)
  s['rollbackAttempted']=True;s['rollbackTarget']=target;json_write(state,s)
  cwd=validate_package(root,'bridge' if target!=ORIGINAL else 'baseline')
  require_active(active)
  q=subprocess.run([str(w),'rollback',target,'--config','wrangler.staged.deploy.jsonc','--name','carvista-static','--message',f"Restore asset-first compatible CarVista run {os.environ['GITHUB_RUN_ID']}",'--yes'],cwd=cwd,timeout=120)
  must(q.returncode==0,'compensating rollback failed')
 confirm_active(target)
 s=state_read(state);s['rollbackVerifiedActive']=target;json_write(state,s)
 print('Compensation active',target)
def confirm_restored(evidence):
 s=state_read(evidence/'release-state.json');target=version(s['rollbackVerifiedActive'])
 mode='baseline' if target==ORIGINAL else 'bridge'
 must((mode=='baseline' and not s['candidateAttempted']) or (mode=='bridge' and s['candidateAttempted'] and target==s['bridgeVersion']),'unsafe restored target')
 require_convergence(evidence/'restored-convergence.json','bridge' if mode=='baseline' else 'candidate',mode)
 assert_http_receipt(evidence/'restored',mode);require_active(target)
 (evidence/'status.txt').write_text('RESTORED_'+mode.upper()+'_VERIFIED\n')
def finalize(evidence):
 s=state_read(evidence/'release-state.json')
 must(s.get('candidateAttempted') and s.get('candidateVersion') and not s['rollbackAttempted'],'candidate state')
 require_convergence(evidence/'candidate-convergence.json','bridge','candidate')
 assert_http_receipt(evidence/'candidate','candidate')
 h=json.loads((evidence/'hero-live.json').read_text());must(h['pass'] and h['observations']==86 and not h['failures'] and h['actualExternalRequests']==0,'hero gate')
 c=json.loads((evidence/'catalogue-live.json').read_text());must(c['pass'] and c['observations']==344 and not c['failures'] and len(c['interactions'])==4,'catalogue live gate')
 must(len(list((evidence/'catalogue-screenshots').glob('*-*.png')))>=172,'missing actual catalogue screenshots')
 require_active(s['candidateVersion']);must(attribution(s['candidateVersion'],s['candidateMessage']),'candidate attribution drift')
 (evidence/'status.txt').write_text('PUBLICATION_VERIFIED\n')
def main():
 p=argparse.ArgumentParser();p.add_argument('action',choices=['publish-bridge','confirm-bridge','publish-candidate','compensate','finalize','confirm-restored']);p.add_argument('root',type=pathlib.Path);p.add_argument('wrangler',type=pathlib.Path);p.add_argument('evidence',type=pathlib.Path);q=p.parse_args()
 q.evidence.mkdir(parents=True,exist_ok=True)
 if q.action=='confirm-bridge':confirm_bridge(q.evidence)
 elif q.action=='finalize':finalize(q.evidence)
 elif q.action=='confirm-restored':confirm_restored(q.evidence)
 elif q.action=='compensate':compensate(q.root,q.wrangler.resolve(),q.evidence)
 else:publish(q.action.split('-')[1],q.root,q.wrangler.resolve(),q.evidence)
if __name__=='__main__':main()
