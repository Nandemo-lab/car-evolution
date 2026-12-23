#!/usr/bin/env python3
"""New immutable artifact gate; old isolated V17 receipt and same-run proof
are retained. This module never uses Cloudflare credentials."""
import argparse,datetime as dt,gzip,hashlib,importlib.util,json,os,pathlib,re,stat,time,zipfile
HERE=pathlib.Path(__file__).parent
def load(name):
 s=importlib.util.spec_from_file_location(name,HERE/(name+'.py'));m=importlib.util.module_from_spec(s);s.loader.exec_module(m);return m
old=load('proof');first=load('asset-first')
# An activation commit must be based on this exact main. Never install a
# different parent without a new preflight and explicit authorization.
old.PARENT='77502d588bb4eeb44f765da41f8d8f110a606b3a'
BRANCH='review/studio-v17-asset-first-20261223'
NAME='carvista-studio-v17-asset-first-isolated-proof'
CONTRACT=HERE/'asset-first-admission.json'
def must(ok,msg):
 if not ok:raise ValueError(msg)
def read(p):return json.loads(p.read_text())
def contract():
 c=read(CONTRACT)
 must(c['branch']==BRANCH and c['artifactName']==NAME and c['source']==first.CONTRACT['source'] and c['baseline']==first.CONTRACT['baseline'] and (c['A'],c['B'],c['C'])==(first.A,first.B,first.C),'asset-first admission scope')
 must(isinstance(c['runId'],int) and isinstance(c['artifactId'],int) and re.fullmatch(r'[a-f0-9]{40}',c['workflowSha']) and re.fullmatch(r'[a-f0-9]{64}',c['archiveSHA256']),'asset-first admission identity')
 return c
def receipt(r,c):
 required={'status':'ASSET_FIRST_ISOLATED_PASS','runId':str(c['runId']),'workflowSha':c['workflowSha'],'source':c['source'],'baseline':c['baseline'],'A':first.A,'B':first.B,'C':first.C,'http':4941,'adBrowser':392,'mixedBrowser':344,'realAdClicks':0,'externalBrowserRequests':0,'publicationPerformed':False,'releaseAllowed':False}
 must(all(r.get(k)==v for k,v in required.items()),'asset-first receipt drift')
def archive(zip_path,out):
 c=contract();must(old.sha(zip_path.read_bytes())==c['archiveSHA256'],'asset-first archive digest')
 out.mkdir(parents=True,exist_ok=True)
 with zipfile.ZipFile(zip_path) as z:
  entries=z.infolist()
  must(z.testzip() is None and len(entries)==len({x.filename for x in entries}),'bad ZIP')
  must(all(not pathlib.PurePosixPath(x.filename).is_absolute() and '..' not in pathlib.PurePosixPath(x.filename).parts and '\\' not in x.filename and not stat.S_ISLNK(x.external_attr>>16) for x in entries),'unsafe ZIP')
  rd=lambda name:json.loads(z.read(name))
  r=rd('asset-first-receipt.json');receipt(r,c)
  invs=[]
  for mode,port,payload,count,ads,assets,source in [('baseline',8763,first.A,1619,128,575,c['baseline']),('bridge',8765,first.B,1661,128,617,c['baseline']),('candidate',8766,first.C,1661,136,617,c['source'])]:
   h,b=rd(mode+'/http.json'),rd(mode+'/browser.json')
   must(h['pass'] and h['mode']==mode and h['origin']==f'http://127.0.0.1:{port}' and h['source']==source and h['payload']==payload and h['observations']==count and h['assets']==assets and h['public']==1018 and h['held']==25 and h['privateManifest']==404 and not h['failures'] and len(h['redirects'])==4 and all(x['pass'] for x in h['redirects']),'isolated HTTP drift '+mode)
   must(b['pass'] and b['mode']==mode and b['origin']==h['origin'] and b['observations']==ads and b['ads_per_width']=={'390':64,'1440':64} and b['interaction_checks']==(28 if mode=='candidate' else 0) and not b['failures'] and b['external_requests_allowed']==b['real_ad_clicks']==0,'isolated browser drift '+mode)
   if mode=='candidate':must(b['ga_proof']['configuration'] is False and b['ga_proof']['compare_event'] is False and b['ga_proof']['actual_ga_transmissions']==0,'isolated GA drift')
   v=json.loads(gzip.decompress(z.read(mode+'-stage-inventory.json.gz')))
   inv={n:(size,h) for n,size,h in v};must(len(inv)==len(v) and first.live.payload_hash(inv)==payload,'inventory drift');invs.append(inv)
   must(len(rd(mode+'/http-rows.json'))==count and len(rd(mode+'/browser-rows.json'))==ads,'missing raw rows')
  must(first.check_inventories(invs[0],invs[2])==invs[1],'bridge inventory != union')
  mix=rd('mixed/mixed-summary.json')
  names={'bridge-html-baseline-assets','baseline-html-bridge-assets','bridge-html-candidate-assets','candidate-html-bridge-assets'}
  must(mix['pass'] and mix['total']==344 and mix['actualExternalRequests']==0 and len(mix['scenarios'])==4 and {x['scenario'] for x in mix['scenarios']}==names,'mixed receipt')
  for n in names:
   x=rd('mixed/'+n+'.json');rows=x['rows']
   must(x['pass'] and x['observations']==86 and x['actualExternalRequests']==0 and len(rows)==86 and all(not y['failures'] for y in rows),'mixed case failed '+n)
   expected={(r[0].split('/')[-1].removesuffix('.html'),w) for r in first.CONTRACT['changedHTML'] for w in (390,1440)}
   actual={(y.get('slug') or y['path'].split('/')[-1].removesuffix('.html'),y['width']) for y in rows}
   must(actual==expected,'mixed page coverage '+n)
  must(len([n for n in z.namelist() if n.startswith('mixed/mixed-screenshots/') and n.endswith('.png')])==86,'mixed screenshots absent')
  must(rd('bridge-static.json')['pass'] is True,'bridge static')
  for n in ('asset-first-receipt.json','bridge-static.json','mixed/mixed-summary.json','bridge-stage-inventory.json.gz'):
   (out/pathlib.Path(n).name).write_bytes(z.read(n))
 print('Asset-first official isolated archive admitted',c['runId'],c['artifactId'])
def env():
 base=old.environment();c=contract()
 run=old.request('/actions/runs/'+str(c['runId']))
 must(run['id']==c['runId'] and run['head_sha']==c['workflowSha'] and run['head_branch']==BRANCH and run['event']=='push' and run['conclusion']=='success' and run['run_attempt']==1,'asset-first official run')
 art=old.request('/actions/artifacts/'+str(c['artifactId']))
 must(art['id']==c['artifactId'] and art['name']==NAME and art['expired'] is False and art['digest']=='sha256:'+c['archiveSHA256'] and art.get('workflow_run',{}).get('id')==c['runId'],'asset-first artifact identity')
 must(c['freePlan']=='Free' and c['freeUsed']<=50000 and c['freeLimit']==100000 and 0<=time.time()-c['freeCheckedAt']<=7200,'free budget check stale or not enough headroom')
 return {**base,'bridgePayload':first.B,'assetFirstRun':c['runId'],'assetFirstArtifactId':c['artifactId'],'assetFirstArchiveSHA256':c['archiveSHA256'],'assetFirstWorkflow':c['workflowSha'],'freeCheckedAt':c['freeCheckedAt'],'freeUsed':c['freeUsed'],'freeLimit':c['freeLimit']}
FILES={'receipt.json','candidate-stage-inventory.json.gz','baseline-http.json','baseline-browser.json','baseline-http-rows.json','baseline-browser-rows.json','asset-first-receipt.json','bridge-static.json','mixed-summary.json','bridge-stage-inventory.json.gz'}
def bind(root):
 base=env();old.local_receipt(read(root/'receipt.json'));old.live(read(root/'baseline-http.json'),read(root/'baseline-browser.json'),'baseline')
 receipt(read(root/'asset-first-receipt.json'),contract())
 must(first.live.payload_hash(first.live.load_inventory(root/'bridge-stage-inventory.json.gz','bridge'))==first.B,'bridge inventory')
 base.update({'checkedAt':int(time.time()),'files':{p:old.sha((root/p).read_bytes()) for p in sorted(FILES)},'releaseAllowed':False,'publicationPerformed':False,'status':'ASSET_FIRST_SAME_RUN_PREAPPROVAL_PASS'})
 (root/'asset-first-proof.json').write_text(json.dumps(base,indent=2)+'\n')
def verify(root,before_bridge=False):
 base=env();p=read(root/'asset-first-proof.json')
 must(all(p.get(k)==v for k,v in base.items()) and p['status']=='ASSET_FIRST_SAME_RUN_PREAPPROVAL_PASS' and p['releaseAllowed'] is False and p['publicationPerformed'] is False,'different run/source')
 age=time.time()-p['checkedAt'];must(0<=age<=(4500 if before_bridge else 7200),'approval proof age; insufficient time for both stages')
 if before_bridge:must(time.time()-base['freeCheckedAt']<=4500,'free budget check insufficient time')
 must(set(p['files'])==FILES,'proof file set')
 for n,h in p['files'].items():must(old.sha((root/n).read_bytes())==h,'proof bytes drift '+n)
 old.local_receipt(read(root/'receipt.json'));old.live(read(root/'baseline-http.json'),read(root/'baseline-browser.json'),'baseline');receipt(read(root/'asset-first-receipt.json'),contract())
 print('Asset-first proof and exact main, freeze, budget verified')
def main():
 p=argparse.ArgumentParser();s=p.add_subparsers(dest='cmd',required=True)
 t=s.add_parser('archive');t.add_argument('zip',type=pathlib.Path);t.add_argument('out',type=pathlib.Path)
 for n in ('write','verify','verify-before-bridge'):
  t=s.add_parser(n);t.add_argument('root',type=pathlib.Path)
 a=p.parse_args()
 if a.cmd=='archive':archive(a.zip,a.out)
 elif a.cmd=='write':bind(a.root)
 else:verify(a.root,a.cmd=='verify-before-bridge')
if __name__=='__main__':main()
