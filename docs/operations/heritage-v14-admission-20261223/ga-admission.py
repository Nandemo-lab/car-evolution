#!/usr/bin/env python3
"""Strict bridge from inspected preview to production GA-enabled payload; never deploys."""
import argparse, hashlib, importlib.util, json, pathlib, re, zipfile
here=pathlib.Path(__file__).resolve().parent
spec=importlib.util.spec_from_file_location('original',here/'heritage-admission.py')
g=importlib.util.module_from_spec(spec);spec.loader.exec_module(g)
GA='bdd42a1cf1b8da3c3af78798a43319691170233909bee21c5ab3b36ff3bdbd27'
BASELINE_PROOF='0c96d92cee1f52899b0edff6a9b35ae2f4e3efb0acffb15900a48f229896d6cb'
ID=b'G-0KJP4GT8H8'
def inv_rows(root):
 rows=[]
 for p in sorted(root.rglob('*'),key=lambda p:p.relative_to(root).parts):
  g.require(not p.is_symlink(),'symlink')
  if p.is_file() and p.relative_to(root).as_posix()!='phase-n-release-manifest.json':
   b=p.read_bytes();rows.append([p.relative_to(root).as_posix(),len(b),g.sha(b)])
 return rows
def legacy_digest(rows):
 return g.sha(json.dumps(rows,ensure_ascii=False,separators=(',',':')).encode())
def pathkey(p):return re.sub(r'-[A-Za-z0-9_-]{8}(\.[^./]+)$',r'\1',p)
def static(a):
 prod,sitemap=g.verify_receipt(a.receipt)
 # Re-execute original gate on independently rebuilt measurement-disabled review payload.
 old_result=g.run(a.preview,a.source,a.evidence,a.receipt,a.old_runtime,g.WORKER,g.MAIN)
 g.require(old_result['status']=='LOCAL_ADMISSION_PASS' and old_result['releaseAllowed'] is False,'prior exact evidence')
 old,old_size,old_digest=g.inventory(a.preview)
 candidate,new_size,new_digest=g.inventory(a.ga_stage)
 baseline=inv_rows(a.baseline)
 g.require((len(candidate),new_size,new_digest)==(1596,331805059,GA),'GA-enabled payload differs from fixed local GA rebuild')
 baseline_digest=legacy_digest(baseline)
 g.require((len(baseline),baseline_digest)==(1596,BASELINE_PROOF),'reconstructed production source differs from immutable successful release receipt')
 bm=g.read_json(a.baseline/'phase-n-release-manifest.json');cm=g.read_json(a.ga_stage/'phase-n-release-manifest.json')
 g.require(bm['candidateSha']==g.BASE and cm['candidateSha']==g.SOURCE,'candidate/baseline sources')
 for m in [bm,cm]:
  g.require(m['evidence']==prod['evidence'] and m['deferredWithoutRedirect']==prod['deferredWithoutRedirect'] and m['publicationPerformed'] is False,'manifest or held drift')
 for p in (a.preview,a.ga_stage,a.baseline):g.require((p/'sitemap.xml').read_bytes()==sitemap,'sitemap drift')
 base_hashes={p:h for p,n,h in baseline}
 locks=g.unique([x['path'] for x in g.read_json(a.source/'docs/operations/seo-growth-27-lock-review-20261220.json')['lockReview']],27,'SEO locks')
 for path in locks:g.require(base_hashes[g.rel(path)]==candidate[g.rel(path)],'GA-enabled production SEO lock drift: '+path)
 # Entire rendered payload must be exactly the same after Vite import-name relinking,
 # except for the single analytics module, which MUST match current production bytes.
 removed=set(old)-set(candidate);added=set(candidate)-set(old)
 g.require(len(removed)==len(added)==147,'unexpected renamed asset count')
 x={pathkey(p):p for p in removed};y={pathkey(p):p for p in added}
 g.require(len(x)==len(y)==147 and set(x)==set(y) and all(v.startswith('assets/') and v.endswith('.js') for v in removed|added),'unexpected non-JS rename or ambiguity')
 mapping={y[k].split('/')[-1]:x[k].split('/')[-1] for k in x}
 rx=re.compile(b'|'.join(re.escape(k.encode()) for k in sorted(mapping,key=len,reverse=True)))
 def normal(b):return rx.sub(lambda m:mapping[m[0].decode()].encode(),b)
 changes=[p for p in old.keys()&candidate.keys() if old[p]!=candidate[p]]
 g.require(len(changes)==1014 and all(p.endswith('.html') for p in changes),'unexpected same-path change')
 for p in changes:g.require((a.preview/p).read_bytes()==normal((a.ga_stage/p).read_bytes()),'changed content after relinking: '+p)
 diff=[k for k in x if (a.preview/x[k]).read_bytes()!=normal((a.ga_stage/y[k]).read_bytes())]
 g.require(diff==['assets/analytics.js'],'unexpected module content change: '+str(diff))
 analytics=y['assets/analytics.js']
 g.require(ID in (a.ga_stage/analytics).read_bytes() and ID not in (a.preview/x['assets/analytics.js']).read_bytes(),'GA config not restored')
 g.require(analytics in base_hashes and base_hashes[analytics]==candidate[analytics],'analytics runtime differs from exact current production baseline')
 result={'status':'GA_STATIC_PASS','releaseAllowed':False,'source':g.SOURCE,'previewPayload':old_digest,'gaPayload':new_digest,'baselinePackageReceiptDigest':baseline_digest,'publicRoutes':1018,'held':25,'lockedByteExactAgainstActualProductionBuild':27,'renamedJsAssets':147,'htmlOnlyImportRelinked':1014,'soleModuleChange':'analytics.js (identical to exact production GA bundle)','imagesAndStylesUnchanged':True,'priorDesignGate':old_result['status']}
 return result,candidate,cm
def runtime(a,report,files,m):
 http=g.read_json(a.runtime/'worker-http.json');rows=g.read_json(a.runtime/'worker-http-rows.json')
 paths={r['path'] for r in m['evidence']};held=set(m['deferredWithoutRedirect'])
 g.exact_keys([r['path'] for r in rows],paths|held,'HTTP')
 g.require(http['source']==g.SOURCE and http['pass'] and not http['failures'] and http['routes']==1043 and http['public']==1018 and http['held']==25 and len(http['redirects'])==4 and all(r['pass'] and r['status']==308 for r in http['redirects']),'HTTP gate')
 for r in rows:
  pub=r['path'] in paths
  g.require(not r['failures'] and r['status']==(200 if pub else 404) and r['sha256']==files[g.rel(r['path']) if pub else '404.html'],'Worker bytes')
 clean=g.read_json(a.runtime/'worker-clean-manifest.json')
 g.require(clean['pass'] and clean['home_http']==clean['sitemap_http']==200 and clean['internal_manifest_http']==404 and clean['home_sha256']==files['index.html'] and clean['sitemap_sha256']==g.SITEMAP and clean['internal_manifest_sha256']==files['404.html'],'manifest isolation')
 cp=here/'ad-paths.json';g.require(g.sha(cp.read_bytes())=='a606ae8fcc22d5058acfc64d860aa9b7fa65114a9974c25207a3f9684cc756f0','ads contract')
 contract=g.read_json(cp)
 lab={'/','/about.html','/choose-two-vehicles.html','/cars/voxy.html','/voxy-80-zenki-kouki.html','/parking-clearance.html','/car-tax-insurance-maintenance-budget.html'}
 wrows=g.read_json(a.runtime/'worker-browser-rows.json')
 g.exact_keys([(r['path'],r['width']) for r in wrows],{(p,w) for p in set(contract)|lab for w in (390,1440)},'Worker browser')
 for r in wrows:g.require(not r['failures'] and r.get('ads',[])==contract.get(r['path'],[]),'Worker browser/ads drift')
 wb=g.read_json(a.runtime/'worker-browser.json')
 g.require(wb['pass'] and wb['observations']==136 and wb['ads_by_width']=={'390':64,'1440':64} and wb['external_allowed']==wb['real_ad_clicks']==0 and len(wb['interactions'])==4 and all(not r['failures'] and len(r['checks'])==7 for r in wb['interactions']),'Worker browser gate')
 ga=g.read_json(a.runtime/'ga-host-proof.json')
 g.require(ga['pass'] and ga['actual_network_traffic']==0 and len(ga['results'])==2,'GA check failed')
 canon,preview=ga['results']
 g.require(canon['origin']=='https://carvista.jp' and canon['measurement_configured'] and canon['compare_event_queued'] and canon['external_requests_blocked'].get('www.googletagmanager.com',0)>0 and preview['origin']=='https://carvista.test' and not preview['measurement_configured'] and not preview['compare_event_queued'] and all(r['external_requests_allowed']==r['real_ad_clicks']==0 for r in ga['results']),'GA canonical/preview isolation')
 report.update({'status':'GA_OFFICIAL_ISOLATED_PASS','workerHttp':1043,'workerBrowser':136,'advertisementsPerViewport':64,'interactions':28,'gaCanonicalSimulation':True,'actualExternalAdTraffic':0,'actualNetworkAnalyticsTraffic':0,'publicationPerformed':False})
 return report
def main():
 p=argparse.ArgumentParser()
 for key in ['preview','ga-stage','baseline','source','evidence','receipt','old-runtime','output']:p.add_argument('--'+key,type=pathlib.Path,required=True)
 p.add_argument('--runtime',type=pathlib.Path)
 a=p.parse_args()
 try:
  report,files,m=static(a)
  if a.runtime:report=runtime(a,report,files,m)
 except Exception as e:
  report={'status':'HOLD','releaseAllowed':False,'error':str(e)}
 a.output.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n');print(json.dumps(report,ensure_ascii=False))
 return 0 if report['status'] in ('GA_STATIC_PASS','GA_OFFICIAL_ISOLATED_PASS') else 1
if __name__=='__main__':raise SystemExit(main())
