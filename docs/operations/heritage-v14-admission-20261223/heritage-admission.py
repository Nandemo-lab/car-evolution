#!/usr/bin/env python3
"""Read-only CarVista v14 admission gate. It cannot authorize, deploy, merge or dispatch."""
import argparse, csv, gzip, hashlib, json, pathlib, zipfile
import xml.etree.ElementTree as ET
from urllib.parse import urlsplit

SOURCE='391c0813e8c10af75e7298bd25c0e338e11e6a04'
EVIDENCE='e89ba473473bd4c28d515dc19f3c4d481d8398e2'
BASE='c8c691e7fc47df0e4b6baa8b8884818553fa29d0'
MAIN='b90c7a019c8d11535f6988ff46c7aee8fde6f3d4'
WORKER='9b06fcfb-3f79-4880-bef2-586826cdb11c'
HISTORICAL_PREVIOUS='f916af2a-3c6c-40f4-9733-9580ba0184c9'
RECEIPT='98ae307b54ce2b5dde293bb006612b70bd8cc6c41dd57ba72986bc32e324125a'
PAYLOAD='3024d8deec8d2b772006f36bf933c2601509da667aff3dacae275d6c8087a623'
SITEMAP='c8cb92d652b4018b61e7389cafb0dec648e037d19727a39affbd66e4bcd24f48'
BLOBS={'src/affiliate.js':'9bc2e274d02fda37fb17d60f45710080b5dca0a6','src/managed-affiliate.js':'6accf5bc2248af6e20b26155558b46f874dd7f01','docs/operations/seo-growth-27-lock-review-20261220.json':'a5db404bf724697e4dccf630845e6894f863ebde','docs/operations/ux-20261222/staged-html-hashes-1018.csv':'814ac581f7fe276a62dd1ccb0a9595af0368bb30','wrangler.staged.deploy.jsonc':'09143377e7def49ad3cadc37ca0d26f83db179f7'}
EVIDENCE_HASHES={'browser-ledger.json.gz':'efa50777acce0d767baaec3b62d527d842f10a125695a867a34358ac926d5ac5','review.json':'5ed63880048b476f44790f56b4220a133c242da5d25f53bae49929530051f561','quality-summary.json':'938f875f546ca77742dc69bcee374b2118e28dd153727487b4b2cd9614d94095','final-sweep-summary.json':'466106433ec7702e598f6889a7624c58072380ef6d4f64d14f79da2af290fb3f','static.json':'2860fd706ed3a566099572cb5bd654a6cbebb3a6b95b456fd1779193a00843de','outlier-retest.json':'235b601466c8f6e002f5c5a5dc527c3323aef0a269764ae4852b36edf80e513e','payload-digest.json':'4199d32de7f3ff62e9cef4c7296a081e6da77fc514ab2730ff1df0875ad78be8'}
class Rejected(ValueError):pass
def require(cond,msg):
 if not cond:raise Rejected(msg)
def sha(b):return hashlib.sha256(b).hexdigest()
def blob(b):return hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest()
def read_json(path):return json.loads(path.read_text())
def rel(path):
 require(path.startswith('/') and not path.startswith('//') and '..' not in path.split('/') and '\\' not in path and '?' not in path and '#' not in path,'nonlocal/bad route')
 return path.lstrip('/') or 'index.html'
def unique(values,n,label):
 require(len(values)==n and len(set(values))==n,label+' missing or duplicate')
 return set(values)
def exact_keys(actual,expected,label):
 require(len(actual)==len(expected) and set(actual)==expected,label+' missing, unexpected or duplicate')
def inventory(stage):
 out={};size=0;digest=hashlib.sha256()
 for f in sorted(stage.rglob('*'),key=lambda p:p.relative_to(stage).parts):
  require(not f.is_symlink(),'symlink in payload')
  if not f.is_file() or f.name=='phase-n-release-manifest.json':continue
  name=f.relative_to(stage).as_posix();data=f.read_bytes();size+=len(data);h=sha(data);out[name]=h
  digest.update(f'{name}\t{len(data)}\t{h}\n'.encode())
 return out,size,digest.hexdigest()
def verify_receipt(receipt):
 require(sha(receipt.read_bytes())==RECEIPT,'production receipt SHA256 mismatch')
 with zipfile.ZipFile(receipt) as z:
  require(z.testzip() is None,'receipt corrupt')
  r=lambda p:json.loads(z.read(p))
  m=r('phase-n-release-manifest.json');pr=r('preapproval-proof.json')
  require(m['candidateSha']==BASE and pr['candidateSha']==BASE and pr['runId']=='50613549802','wrong production source/run')
  require(z.read('deployed-worker-version.txt').decode().strip()==WORKER and z.read('rollback-worker-version.txt').decode().strip()==HISTORICAL_PREVIOUS,'wrong deployed/rollback Worker')
  require(pr['previousWorker']==HISTORICAL_PREVIOUS,'rollback chain mismatch')
  ads=r('live-managed-ads.json')
  require([ads[k] for k in ('authorizedStockPages','authorizedAdditionalValuationPages','authorizedInsurancePages','legacyValuationPages')]==[48,6,4,6],'production ad split changed')
  require(ads['realAdClicks']==ads['realImpressions']==ads['externalRequestsAllowed']==0,'historical ad traffic')
  return m,z.read('staged-sitemap.xml')
def run(stage,source,evidence,receipt,runtime,active_worker,main):
 require(active_worker==WORKER,'worker pin drift; re-reconcile from live Cloudflare')
 require(main==MAIN,'main drift; re-reconcile ops branch')
 prod,sitemap=verify_receipt(receipt)
 for p,h in BLOBS.items():require(blob((source/p).read_bytes())==h,'source blob drift: '+p)
 for p,h in EVIDENCE_HASHES.items():require(sha((evidence/p).read_bytes())==h,'design evidence drift: '+p)
 m=read_json(stage/'phase-n-release-manifest.json')
 require(m['candidateSha']==SOURCE and m['releaseType']=='production-repair' and m['approvalState']=='OWNER_APPROVAL_REQUIRED' and m['publicationPerformed'] is False and m['indexingPerformed'] is False,'candidate manifest state/source mismatch')
 paths=unique([x['path'] for x in m['evidence']],1018,'public paths');held=unique(m['deferredWithoutRedirect'],25,'deferred paths')
 require(m['evidence']==prod['evidence'] and m['deferredWithoutRedirect']==prod['deferredWithoutRedirect'],'public/held inventory differs from actual production receipt')
 require(not paths & held and m['selectedPaths']==[] and m['addedUrlCount']==0,'visibility drift')
 b=(stage/'sitemap.xml').read_bytes();require(b==sitemap and sha(b)==SITEMAP,'sitemap byte drift')
 loc=[urlsplit(i.text) for i in ET.fromstring(b).iter() if i.tag.endswith('loc')]
 require(all(u.scheme=='https' and u.netloc=='carvista.jp' and not u.query and not u.fragment for u in loc),'sitemap origin drift')
 exact_keys([u.path for u in loc],paths,'sitemap routes')
 for path in held:require(not (stage/rel(path)).exists(),'held file present: '+path)
 files,bytes_total,hash_total=inventory(stage)
 require((len(files),bytes_total,hash_total)==(1596,331805080,PAYLOAD),'staged payload digest/size mismatch')
 locks=unique([x['path'] for x in read_json(source/'docs/operations/seo-growth-27-lock-review-20261220.json')['lockReview']],27,'SEO locks')
 with (source/'docs/operations/ux-20261222/staged-html-hashes-1018.csv').open() as f:baseline={r['path']:r['baseline_local_staged_sha256'] for r in csv.DictReader(f)}
 for path in locks:require(files[rel(path)]==baseline[path],'SEO lock changed: '+path)
 ledger=json.loads(gzip.decompress((evidence/'browser-ledger.json.gz').read_bytes())); rows=[dict(zip(ledger['columns'],r,strict=True)) for r in ledger['rows']]
 exact_keys([(r['width'],r['path']) for r in rows],{(w,p) for w in (390,1440) for p in paths},'browser rows')
 for r in rows:require(not r['failures'] and r['html_sha256']==files[rel(r['path'])] and r['visible_ads']==r['ad_anchors'],'browser failure, page hash drift, or hidden ads')
 for w in (390,1440):require(sum(r['ad_anchors'] for r in rows if r['width']==w)==64,'ad count drift')
 review=read_json(evidence/'review.json')
 require(review['source']==SOURCE and set(review['final'])=={'art','mobile','motion'},'review identity mismatch')
 for r in review['final'].values():require(len(r['criteria'])==10 and all(type(x)==int and 0<=x<=10 for x in r['criteria']) and sum(r['criteria'])==r['score'] and r['score']>=90,'review threshold failure')
 quality=read_json(evidence/'quality-summary.json');require(quality['source']==SOURCE and quality['passed']==1612 and quality['failed']==0 and quality['vite_build_exit']==0 and len(quality['quality_audits_executed'])==14 and not quality['quality_last_audit_errors'],'quality failure')
 require(quality['actual_external_ad_traffic_allowed']==quality['actual_ad_clicks']==0,'real ad traffic')
 http=read_json(runtime/'worker-http.json');hr=read_json(runtime/'worker-http-rows.json')
 require(http['source']==SOURCE and http['pass'] and not http['failures'] and http['public']==1018 and http['held']==25 and http['routes']==1043 and len(http['redirects'])==4 and all(r['pass'] and r['status']==308 for r in http['redirects']),'Worker runtime HTTP failed')
 exact_keys([r['path'] for r in hr],paths|held,'Worker HTTP rows')
 for r in hr:
  is_public=r['path'] in paths
  require(not r['failures'] and r['status']==(200 if is_public else 404) and r['sha256']==files[rel(r['path']) if is_public else '404.html'],'Worker returned wrong bytes')
 clean=read_json(runtime/'worker-clean-manifest.json')
 require(clean['pass'] and clean['internal_manifest_http']==404 and clean['home_http']==200 and clean['sitemap_http']==200 and clean['home_sha256']==files['index.html'] and clean['internal_manifest_sha256']==files['404.html'] and clean['sitemap_sha256']==SITEMAP,'internal manifest isolation failed')
 contract_path=pathlib.Path(__file__).with_name('ad-paths.json')
 require(sha(contract_path.read_bytes())=='a606ae8fcc22d5058acfc64d860aa9b7fa65114a9974c25207a3f9684cc756f0','ad contract drift')
 contract=read_json(contract_path)
 require(len(contract)==64 and set(contract)<=paths,'ad contract mismatch')
 wrows=read_json(runtime/'worker-browser-rows.json')
 lab={'/','/about.html','/choose-two-vehicles.html','/cars/voxy.html','/voxy-80-zenki-kouki.html','/parking-clearance.html','/car-tax-insurance-maintenance-budget.html'}
 exact_keys([(r['path'],r['width']) for r in wrows],{(p,w) for p in set(contract)|lab for w in (390,1440)},'Worker browser rows')
 for r in wrows:require(not r['failures'] and r.get('ads',[])==contract.get(r['path'],[]),'Worker ad target/visibility drift')
 wb=read_json(runtime/'worker-browser.json')
 require(wb['source']==SOURCE and wb['pass'] and not wb['failures'] and wb['observations']==wb['expected_observations'] and wb['ad_routes']==64 and wb['ads_by_width']=={'390':64,'1440':64} and wb['external_allowed']==wb['real_ad_clicks']==0,'Worker browser failure')
 require(len(wb['interactions'])==4 and all(not r['failures'] and len(r['checks'])==7 for r in wb['interactions']),'Worker interaction failure')
 return {'status':'LOCAL_ADMISSION_PASS','releaseAllowed':False,'source':SOURCE,'evidence':EVIDENCE,'productionSource':BASE,'productionWorker':WORKER,'rollbackWorkerForV14':WORKER,'historicalPreviousWorker':HISTORICAL_PREVIOUS,'observedMain':MAIN,'payloadSHA256':PAYLOAD,'public':1018,'held':25,'locked':27,'adsPerViewport':64,'designReviews':{k:v['score'] for k,v in review['final'].items()},'browserObservations':len(rows),'workerHttpObservations':1043,'workerBrowserObservations':wb['observations'],'pending':['OWNER physical smartphone approval of exact candidate and explicit final production approval','fresh authoritative Worker/main/advertisement expiry/free-budget proof immediately before protected release','new immutable official protected same-run preapproval and exact package digest; production-only environment authorization; postdeploy checks and rollback on failure'],'note':'Offline read-only gate; command-line pins are comparisons, NOT live authentication or release approval.'}
def main():
 p=argparse.ArgumentParser(description=__doc__)
 for k in ('stage','source','evidence','receipt','runtime','output'):p.add_argument('--'+k,type=pathlib.Path,required=True)
 p.add_argument('--observed-worker',required=True);p.add_argument('--observed-main',required=True);a=p.parse_args()
 try:result=run(a.stage,a.source,a.evidence,a.receipt,a.runtime,a.observed_worker,a.observed_main)
 except Exception as e:result={'status':'HOLD','releaseAllowed':False,'error':str(e)}
 a.output.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
 print(json.dumps(result,ensure_ascii=False))
 return 0 if result['status']=='LOCAL_ADMISSION_PASS' else 1
if __name__=='__main__':raise SystemExit(main())
