#!/usr/bin/env python3
"""Verify every fresh local GA-stage browser row against fixed route/ad/byte evidence."""
import collections, hashlib, json, pathlib, statistics, sys
root=pathlib.Path(sys.argv[1]); evidence=pathlib.Path(sys.argv[2]); contract=json.loads(pathlib.Path(sys.argv[3]).read_text())
m=json.loads((root/'phase-n-release-manifest.json').read_text());paths={x['path'] for x in m['evidence']}
summary=json.loads((evidence/'final-sweep-summary.json').read_text())
rows=[json.loads(l) for l in (evidence/'final-sweep-rows.jsonl').read_text().splitlines()]
assert len(paths)==1018 and len(rows)==2036 and summary['pass'] and summary['fresh_observations_this_run']==2036 and summary['reused_byte_identical_successes']==summary['external_allowed']==summary['ad_clicks']==0
assert len({(r['width'],r['path']) for r in rows})==2036 and {(r['width'],r['path']) for r in rows}=={(w,p) for w in (390,1440) for p in paths}
for r in rows:
 p=root/(r['path'].lstrip('/') or 'index.html')
 assert r['provenance']=='fresh Chromium' and not r['failures'] and r['scroll']<=r['width'] and not r['noindex'] and r['h1'] and r['canonical']=='https://carvista.jp'+r['path'],r
 assert r['html_sha256']==hashlib.sha256(p.read_bytes()).hexdigest() and r['ads']==contract.get(r['path'],[]),r
result={'source':m['candidateSha'],'payload':'bdd42a1cf1b8da3c3af78798a43319691170233909bee21c5ab3b36ff3bdbd27','pass':True,'routes':1018,'freshChromiumObservations':2036,'externalAdRequestsSent':0,'realClicks':0,'viewportMetrics':{},'scope':'isolated local Chromium, blocked external requests, not representative field CWV'}
for w in (390,1440):
 a=[r for r in rows if r['width']==w];lh=sorted(r['lcp'] for r in a if r['lcp'] is not None and r['lcp']>0);ch=sorted(r['cls'] for r in a if r['cls'] is not None)
 result['viewportMetrics'][str(w)]={'pages':len(a),'failures':0,'exactVisibleAds':sum(len(r['ads']) for r in a),'validLcpObservations':len(lh),'unavailableLcpObservations':len(a)-len(lh),'validClsObservations':len(ch),'medianLocalLcpMs':statistics.median(lh),'p95LocalLcpMs':lh[int(.95*(len(lh)-1))],'countLcpOver2500ms':sum(v>2500 for v in lh),'countClsOverPoint1':sum(v>.1 for v in ch),'clsOverPoint1Routes':[r['path'] for r in a if r['cls'] is not None and r['cls']>.1]}
result['rowsSha256']=hashlib.sha256((evidence/'final-sweep-rows.jsonl').read_bytes()).hexdigest()
(evidence/'exact-ga-browser-summary.json').write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps(result,indent=2))
