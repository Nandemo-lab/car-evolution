#!/usr/bin/env python3
"""Fail-closed read-only proof binder for one approved GitHub main run."""
import argparse, datetime as dt, hashlib,json,os,pathlib,re,time,urllib.request,zipfile
REPO='Nandemo-lab/car-evolution'; PARENT='cac9a2a0c2595429f3130ad1c4b3fdd0ce60df65'
SOURCE='391c0813e8c10af75e7298bd25c0e338e11e6a04'; BASE='c8c691e7fc47df0e4b6baa8b8884818553fa29d0'
WORKER='9b06fcfb-3f79-4880-bef2-586826cdb11c'
GA='bdd42a1cf1b8da3c3af78798a43319691170233909bee21c5ab3b36ff3bdbd27'
BASE_DIGEST='b1592b10a82bb507816da932e160ceae205bc523b1ac5fc0d8ef586aab5cf0fd'
GA_LEGACY='63765bfdbb29a4d7c9b5958260d2e98ffc077c696a32a11667de2efb801e8d8c'
STAGE='51236080052'; STAGE_WORKFLOW='ca51f850041292fe06a804255e6e0c9daa95d07e'
ZIP='d47c4350d656fe2f270164c95e9a95068188928076f1628de92daeb8775f1edc'
EDGE_DIAG='85d923ec275af209fdd288706ecffdfb42b44637a18ef32922c2e92741a59389'
EDGE_RUN='51242405691'
EDGE_WORKFLOW='35865a054f7111eb2ca139592dac0d686cd5a117'
EDGE_BEACON='a746035b354c9c2434238cb8f6f39c527d954c64656502f95bcf84c0fcba3de8'
SITEMAP='c8cb92d652b4018b61e7389cafb0dec648e037d19727a39affbd66e4bcd24f48'
EXPIRY=int(dt.datetime(2026,12,30,23,9,tzinfo=dt.timezone.utc).timestamp())
def require(ok,msg):
 if not ok:raise ValueError(msg)
def sha(b):return hashlib.sha256(b).hexdigest()
def read(p):return json.loads(p.read_text())
def request(path):
 req=urllib.request.Request('https://api.github.com/repos/'+REPO+path,headers={'Authorization':'Bearer '+os.environ['GH_TOKEN'],'Accept':'application/vnd.github+json','User-Agent':'CarVista release proof'})
 with urllib.request.urlopen(req,timeout=20) as res:return json.load(res)
def environment():
 require(os.environ['GITHUB_REPOSITORY']==REPO and os.environ['GITHUB_REF']=='refs/heads/main' and os.environ['GITHUB_EVENT_NAME']=='push' and os.environ['GITHUB_RUN_ATTEMPT']=='1','not the approved one-shot main push')
 e=read(pathlib.Path(os.environ['GITHUB_EVENT_PATH']))
 require(e['before']==PARENT and e['after']==os.environ['GITHUB_SHA'] and e['ref']=='refs/heads/main' and e['repository']['private'] is False,'event mismatch')
 require(os.environ['GITHUB_SHA']==request('/branches/main')['commit']['sha'],'main advanced; HOLD')
 require(request('')['private'] is False,'public standard runner only')
 run=request('/actions/runs/'+STAGE)
 require(str(run['id'])==STAGE and run['head_sha']==STAGE_WORKFLOW and run['event']=='push' and run['conclusion']=='success' and run['run_attempt']==1,'official isolated run no longer valid')
 edge=request('/actions/runs/'+EDGE_RUN)
 require(edge['head_sha']==EDGE_WORKFLOW and edge['conclusion']=='success' and edge['run_attempt']==1,'verified edge diagnostic run invalid')
 require(time.time()<EXPIRY,'authorized ad review expired')
 return {'workflowSha':os.environ['GITHUB_SHA'],'runId':os.environ['GITHUB_RUN_ID'],'attempt':'1','source':SOURCE,'baseline':BASE,'rollbackWorker':WORKER,'gaPayload':GA,'gaLegacyDigest':GA_LEGACY,'isolatedRun':STAGE,'officialArchiveSHA256':ZIP,'edgeRun':EDGE_RUN,'edgeDiagnosticArchiveSHA256':EDGE_DIAG,'edgeBeaconSHA256':EDGE_BEACON,'expiry':EXPIRY}
def official(archive,out):
 require(sha(archive.read_bytes())==ZIP,'official archive bytes')
 with zipfile.ZipFile(archive) as z:
  require(z.testzip() is None,'official archive corrupt')
  r=json.loads(z.read('official-run-receipt.json'))
  require(r['workflowSha']==STAGE_WORKFLOW and r['runId']==STAGE and r['attempt']=='1' and r['source']==SOURCE and r['isolatedAdmissionStatus']=='GA_OFFICIAL_ISOLATED_PASS' and r['releaseAllowed'] is False,'official receipt')
  for p,h in r['artifactFileSha256'].items():require(sha(z.read(p))==h,'official receipt hash '+p)
  for name in ('baseline-stage-inventory.json.gz','ga-stage-inventory.json.gz'):
   (out/name).write_bytes(z.read(name))
  a=json.loads(z.read('admission.json'));admission(a)
def edge_diagnostic(archive):
 require(sha(archive.read_bytes())==EDGE_DIAG,'edge diagnostic archive drift')
 with zipfile.ZipFile(archive) as z:
  require(z.testzip() is None,'edge archive corruption')
  a=json.loads(z.read('diagnostic.json'))
  import gzip
  rows=json.loads(gzip.decompress(z.read('rows.json.gz')))
  require(a['pass'] is True and a['source']==BASE and a['observations']==1044 and a['public']==1018 and a['heldAndPrivateManifest']==26 and a['removedSHA256']==[EDGE_BEACON] and a['removedBytes']==367 and a['beaconHost']=='static.cloudflareinsights.com' and a['previousRun']=='51241196922' and not a['failures'] and a['externalAdOrAnalyticsRequests']==0 and a['publicationPerformed'] is False,'diagnostic proof mismatch')
  require(len(rows)==len({r['path'] for r in rows})==1044 and all(r['pass'] and r['removedSHA256']==EDGE_BEACON and r['removedBytes']==367 and r['status'] in (200,404) for r in rows),'diagnostic rows drift')
def admission(a):
 require(a['status']=='GA_OFFICIAL_ISOLATED_PASS' and a['source']==SOURCE and a['gaPayload']==GA and a['baselinePackageReceiptDigest']=='0c96d92cee1f52899b0edff6a9b35ae2f4e3efb0acffb15900a48f229896d6cb' and a['publicRoutes']==1018 and a['held']==25 and a['lockedByteExactAgainstActualProductionBuild']==27 and a['advertisementsPerViewport']==64 and a['workerHttp']==1043 and a['workerBrowser']==136 and a['interactions']==28 and a['gaCanonicalSimulation'] is True and a['actualExternalAdTraffic']==a['actualNetworkAnalyticsTraffic']==0 and a['releaseAllowed'] is False and a['publicationPerformed'] is False,'GA admission failed')
def live(r,b,mode):
 require(r['origin']=='https://carvista.jp' and r['mode']==mode and r['payload']==(BASE_DIGEST if mode=='baseline' else GA) and r['source']==(BASE if mode=='baseline' else SOURCE) and r['pass'] is True and not r['failures'] and r['observations']==1619 and r['public']==1018 and r['assets']==575 and r['held']==25 and r['privateManifest']==404 and r['verifiedEdgeBeaconCount']==1044 and r['edgeBeaconSha256']==EDGE_BEACON and len(r['redirects'])==4 and all(x['pass'] and x['status']==308 for x in r['redirects']),'live HTTP check')
 require(b['origin']=='https://carvista.jp' and b['mode']==mode and b['pass'] is True and not b['failures'] and b['observations']==(128 if mode=='baseline' else 136) and b['ads_per_width']=={'390':64,'1440':64} and b['interaction_checks']==(0 if mode=='baseline' else 28) and b['external_requests_allowed']==b['real_ad_clicks']==0,'live browser check')
 if mode=='candidate':
  g=b['ga_proof'];require(g['configuration'] is True and g['compare_event'] is True and g['blocked_ga_requests']>0 and g['actual_ga_transmissions']==0,'live GA activation proof failed')
def proof_write(root):
 value=environment();admission(read(root/'admission.json'));live(read(root/'baseline-http.json'),read(root/'baseline-browser.json'),'baseline')
 files=['admission.json','baseline-http.json','baseline-browser.json','baseline-http-rows.json','baseline-browser-rows.json']
 value.update({'checkedAt':int(time.time()),'files':{p:sha((root/p).read_bytes()) for p in files},'releaseAllowed':False,'publicationPerformed':False,'status':'SAME_RUN_PREAPPROVAL_PASS'})
 (root/'proof.json').write_text(json.dumps(value,indent=2)+'\n');print(json.dumps(value))
def proof_verify(root):
 value=environment();proof=read(root/'proof.json')
 require(all(proof.get(k)==v for k,v in value.items()),'different run or source')
 require(proof['status']=='SAME_RUN_PREAPPROVAL_PASS' and proof['releaseAllowed'] is False and proof['publicationPerformed'] is False and 0<=time.time()-proof['checkedAt']<=7200,'same-run proof expired or invalid')
 expected={'admission.json','baseline-http.json','baseline-browser.json','baseline-http-rows.json','baseline-browser-rows.json'}
 require(set(proof['files'])==expected,'proof file set')
 for p,h in proof['files'].items():require(sha((root/p).read_bytes())==h,'preapproval bytes drift '+p)
 admission(read(root/'admission.json'));live(read(root/'baseline-http.json'),read(root/'baseline-browser.json'),'baseline')
 print('Same-run proof verified:',proof['runId'],proof['workflowSha'],proof['gaPayload'])
def main():
 p=argparse.ArgumentParser();sub=p.add_subparsers(dest='command',required=True)
 for x in ('env','write','verify','live-candidate'):
  a=sub.add_parser(x)
  if x!='env':a.add_argument('root',type=pathlib.Path)
 a=sub.add_parser('official');a.add_argument('archive',type=pathlib.Path);a.add_argument('output',type=pathlib.Path)
 a=sub.add_parser('edge');a.add_argument('archive',type=pathlib.Path)
 a=p.parse_args()
 if a.command=='env':print(json.dumps(environment()))
 elif a.command=='official':a.output.mkdir(parents=True,exist_ok=True);official(a.archive,a.output)
 elif a.command=='edge':edge_diagnostic(a.archive)
 elif a.command=='write':proof_write(a.root)
 elif a.command=='verify':proof_verify(a.root)
 else:live(read(a.root/'http.json'),read(a.root/'browser.json'),'candidate')
if __name__=='__main__':main()
