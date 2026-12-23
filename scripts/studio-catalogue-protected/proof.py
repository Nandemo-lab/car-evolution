#!/usr/bin/env python3
"""One-shot same-run approval proof. Official GitHub metadata, ZIP hash,
approved visual receipt, exact current main, exact stage/bridge hashes.
No Cloudflare credentials are read or used by this module."""
import argparse,hashlib,importlib.util,json,os,pathlib,re,time,urllib.request,zipfile,gzip
HERE=pathlib.Path(__file__).parent
C=json.loads((HERE/'contract.json').read_text());REPO='Nandemo-lab/car-evolution'
spec=importlib.util.spec_from_file_location('live',HERE/'live-check.py');live=importlib.util.module_from_spec(spec);spec.loader.exec_module(live)
def must(x,msg):
 if not x:raise ValueError(msg)
def sha(b):return hashlib.sha256(b).hexdigest()
def read(p):return json.loads(p.read_text())
def req(path):
 r=urllib.request.Request('https://api.github.com/repos/'+REPO+path,headers={'Authorization':'Bearer '+os.environ['GH_TOKEN'],'Accept':'application/vnd.github+json','User-Agent':'CarVista catalogue protected production proof'})
 with urllib.request.urlopen(r,timeout=25) as f:return json.load(f)
def active_runs():
 # Reject competing release runs; scheduled read-only diagnostics aren't deploys.
 self=int(os.environ['GITHUB_RUN_ID'])
 for status in ('queued','in_progress','waiting','pending','requested'):
  data=req('/actions/runs?status='+status+'&per_page=100')
  must(data['total_count']<=100,'too many active runs to verify')
  for r in data['workflow_runs']:
   if r['id']==self:continue
   n=(r.get('name','')+' '+r.get('path','')).lower()
   must(not re.search(r'production|deploy|release|protected|asset.first',n),'competing potential release run '+str(r['id']))
def environment(before_bridge=False):
 must(os.environ['GITHUB_REPOSITORY']==REPO and os.environ['GITHUB_REF']=='refs/heads/main' and os.environ['GITHUB_EVENT_NAME']=='push' and os.environ['GITHUB_RUN_ATTEMPT']=='1','not the explicitly approved one-shot main activation')
 e=read(pathlib.Path(os.environ['GITHUB_EVENT_PATH']))
 must(e['before']==C['parentMain'] and e['after']==os.environ['GITHUB_SHA'] and e['ref']=='refs/heads/main' and e['repository']['private'] is False,'push identity mismatch')
 must(os.environ['GITHUB_SHA']==req('/branches/main')['commit']['sha'],'main advanced')
 must(req('')['private'] is False,'public standard runner required')
 for id,sha_,name in [(C['isolatedRun'],C['candidateSource'],'review/studio-top-unified-20261223'),(C['visualRun'],C['receiptSource'],'review/studio-top-unified-20261223')]:
  r=req('/actions/runs/'+str(id))
  must(r['id']==id and r['head_sha']==sha_ and r['head_branch']==name and r['event']=='push' and r['conclusion']=='success' and r['run_attempt']==1,'official prior run mismatch '+str(id))
 art=req('/actions/artifacts/'+str(C['isolatedArtifact']))
 must(art['id']==C['isolatedArtifact'] and art['name']=='studio-top-unified-isolated-evidence' and art['expired'] is False and art['digest']=='sha256:'+C['artifactHash'] and art['workflow_run']['id']==C['isolatedRun'],'official archive mismatch/expiry')
 must(C['freePlan']=='Free' and C['freeUsed']<=50000 and C['freeLimit']==100000 and C['githubBillableUSD']==0 and 0<=time.time()-C['freeCheckedAt']<=(4500 if before_bridge else 7200),'free budget proof expired/insufficient')
 active_runs()
 return {'runId':os.environ['GITHUB_RUN_ID'],'mainSha':os.environ['GITHUB_SHA'],'attempt':1,'candidate':C['candidateSource'],'receiptSource':C['receiptSource'],'previousWorker':C['baselineWorker'],'A':C['baselinePayload'],'C':C['candidatePayload'],'isolatedRun':C['isolatedRun'],'visualRun':C['visualRun'],'artifactId':C['isolatedArtifact'],'artifactSHA256':C['artifactHash'],'freeCheckedAt':C['freeCheckedAt']}
def archive(zpath,receipt):
 must(sha(zpath.read_bytes())==C['artifactHash'],'isolated archive byte drift')
 vis=read(receipt/'visual-review.json');must(sha((receipt/'visual-review.json').read_bytes())==C['visualReceiptSha'],'visual receipt hash')
 with zipfile.ZipFile(zpath) as z:
  must(z.testzip() is None and len(z.namelist())==len(set(z.namelist())),'archive corruption')
  for name,key in [('catalogue-browser.json','browserReportSha256'),('detail-browser.json','detailReportSha256'),('stage-diff.json','stageReportSha256')]:
   b=z.read(name);must(sha(b)==vis[key],'official proof file drift '+name)
  cats=json.loads(z.read('catalogue-browser.json'));detail=json.loads(z.read('detail-browser.json'));http=json.loads(z.read('http.json'))
  must(cats['pass'] and cats['observations']==344 and not cats['failures'] and detail['pass'] and detail['observations']==86 and not detail['failures'] and http['pass'] and http['publicUrls']==1018,'isolated proof not passed')
  must(len([n for n in z.namelist() if n.startswith('cards/') and re.search(r'-[0-9]+\.png$',n)])>=172,'official catalogue screenshot evidence missing')
 print('official exact isolated screenshot and receipt archive admitted')
FILES=['bridge-receipt.json','baseline-stage-inventory.json.gz','bridge-stage-inventory.json.gz','candidate-stage-inventory.json.gz','stage-diff.json','floor.json','mixed-summary.json','baseline-http.json','baseline-browser.json','baseline-http-rows.json','baseline-browser-rows.json']
def verify_files(root):
 for name,payload,count in [('baseline',C['baselinePayload'],1638),('candidate',C['candidatePayload'],1686),('bridge',read(root/'bridge-receipt.json')['B'],1686)]:
  inv=json.loads(gzip.decompress((root/(name+'-stage-inventory.json.gz')).read_bytes()));must(len(inv)==len({r[0] for r in inv})==count,'inventory count '+name)
  must(live.payload_hash({n:(b,h) for n,b,h in inv})==payload,'inventory digest '+name)
 b=read(root/'bridge-receipt.json');must(b['pass'] and b['A']==C['baselinePayload'] and b['C']==C['candidatePayload'] and b['oldBytesPreservedInBridge'] and b['identicalAssetsBridgeCandidate'] and b['additions']==48 and b['changes']==3,'bridge receipt')
 mixed=read(root/'mixed-summary.json');must(mixed['pass'] and mixed['total']==276 and len(mixed['scenarios'])==4 and all(x['pass'] for x in mixed['scenarios']) and mixed['actualExternalRequests']==0,'mixed browser proof')
 floor=read(root/'floor.json');must(floor['pass'] and floor['models']==43 and floor['source']==C['candidateSource'],'catalogue floor')
 stage=read(root/'stage-diff.json');must(stage['pass'] and stage['baselinePayload']==C['baselinePayload'] and stage['candidatePayload']==C['candidatePayload'] and stage['publicUrls']==1018 and stage['withheldUrls']==25,'stage proof')
 h=read(root/'baseline-http.json');brows=read(root/'baseline-browser.json')
 must(h['pass'] and h['origin']==live.CANON and h['payload']==C['baselinePayload'] and h['mode']=='baseline' and h['source']==C['baselineSource'] and h['public']==1018 and h['held']==25 and h['assets']==617 and h['observations']==1661 and not h['failures'] and h['verifiedEdgeBeaconCount']==1044 and h['edgeBeaconSha256']==live.EDGE_BEACON_SHA and len(h['redirects'])==4 and all(x['pass'] for x in h['redirects']),'live baseline exact HTTP')
 must(brows['pass'] and brows['origin']==live.CANON and brows['mode']=='baseline' and brows['observations']==128 and brows['ads_per_width']=={'390':64,'1440':64} and not brows['failures'] and brows['external_requests_allowed']==brows['real_ad_clicks']==0,'baseline ads')
 must(len(read(root/'baseline-http-rows.json'))==1661 and len(read(root/'baseline-browser-rows.json'))==128,'baseline missing rows')
 return b['B']
def bind(root):
 v=environment(True);v['B']=verify_files(root);v.update({'checkedAt':int(time.time()),'files':{n:sha((root/n).read_bytes()) for n in FILES},'releaseAllowed':False,'publicationPerformed':False,'status':'SAME_RUN_CATALOGUE_PREAPPROVAL_PASS'})
 (root/'same-run-proof.json').write_text(json.dumps(v,indent=2)+'\n')
def verify(root,before_bridge=False):
 v=environment(before_bridge);p=read(root/'same-run-proof.json')
 must(all(p.get(k)==x for k,x in v.items()) and p['status']=='SAME_RUN_CATALOGUE_PREAPPROVAL_PASS' and p['releaseAllowed'] is False and p['publicationPerformed'] is False and 0<=time.time()-p['checkedAt']<=(3600 if before_bridge else 6300),'same-run approval proof expired or changed')
 must(set(p['files'])==set(FILES) and all(sha((root/n).read_bytes())==h for n,h in p['files'].items()),'same-run proof bytes drift')
 must(verify_files(root)==p['B'],'bridge hash drift')
 print('Exact same-run approval proof verified',p['B'])
def main():
 p=argparse.ArgumentParser();sub=p.add_subparsers(dest='action',required=True)
 sub.add_parser('env');q=sub.add_parser('archive');q.add_argument('zip',type=pathlib.Path);q.add_argument('receipt',type=pathlib.Path)
 for n in ('write','verify','verify-before-bridge'):
  q=sub.add_parser(n);q.add_argument('root',type=pathlib.Path)
 a=p.parse_args()
 if a.action=='env':print(json.dumps(environment(True)))
 elif a.action=='archive':archive(a.zip,a.receipt)
 elif a.action=='write':bind(a.root)
 else:verify(a.root,a.action=='verify-before-bridge')
if __name__=='__main__':main()
