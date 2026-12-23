#!/usr/bin/env python3
"""Immutable A (V14) -> B (V14+42 V17 assets) -> C (V17) release.
Never writes to Cloudflare; validates source packages and known response versions."""
import argparse,gzip,importlib.util,json,os,pathlib,shutil,time,concurrent.futures
HERE=pathlib.Path(__file__).parent
spec=importlib.util.spec_from_file_location('live',HERE/'live-check.py');live=importlib.util.module_from_spec(spec);spec.loader.exec_module(live)
CONTRACT=json.loads((HERE/'contract.json').read_text())
A,C=(CONTRACT[k] for k in ('baselinePayload','candidatePayload'))
B=os.environ.get('CARVISTA_BRIDGE_PAYLOAD','')
def must(ok,msg):
 if not ok:raise ValueError(msg)
def names():return sorted(CONTRACT['newFiles']+CONTRACT['changed'])
def url(n):return '/' if n=='index.html' else '/'+n
def check_inventories(a,c):
 must(len(a)==1638 and len(c)==1686 and live.payload_hash(a)==A and live.payload_hash(c)==C,'source payload drift')
 new=set(CONTRACT['newFiles']);changed=set(CONTRACT['changed'])
 must(len(new)==48 and set(c)-set(a)==new and not set(a)-set(c),'new path set drift')
 must(len(changed)==3 and changed=={'index.html','cars/n-box.html','cars/spacia.html'} and {n for n in a if a[n]!=c[n]}==changed,'HTML change set drift')
 bridge={**a,**{n:c[n] for n in new}}
 must(len(bridge)==1686 and (not B or live.payload_hash(bridge)==B),'bridge payload drift')
 must(all(bridge[n]==a[n] for n in a) and all(bridge[n]==c[n] for n in c if n not in changed),'compatibility invariant')
 return bridge
def build(root):
 base=root/'baseline-stage';candidate=root/'candidate-stage';bridge=root/'bridge-stage'
 expected=check_inventories(live.inventory(base),live.inventory(candidate))
 shutil.copytree(base,bridge)
 for n in CONTRACT['newFiles']:
  dst=bridge/n;dst.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(candidate/n,dst)
 must(live.inventory(bridge)==expected,'bridge actual files differ')
 must((bridge/'phase-n-release-manifest.json').read_bytes()==(base/'phase-n-release-manifest.json').read_bytes(),'bridge manifest')
 for stage in ('baseline','bridge','candidate'):
  s=root/(stage+'-stage')
  d=root/(stage+'-worker');d.mkdir()
  shutil.copytree(s,d/'release-staged')
  (d/'release-staged'/'phase-n-release-manifest.json').unlink()
  shutil.copyfile(root/'worker'/'wrangler.staged.deploy.jsonc',d/'wrangler.staged.deploy.jsonc')
  must(live.inventory(d/'release-staged')==live.inventory(s),'worker package differs')
 (root/'bridge-stage-inventory.json.gz').write_bytes(gzip.compress(json.dumps([[f,*expected[f]] for f in sorted(expected)],separators=(',',':')).encode(),mtime=0))
 value={'pass':True,'A':A,'B':live.payload_hash(expected),'C':C,'oldFiles':1638,'bridgeFiles':1686,'candidateFiles':1686,'additions':48,'changes':3,'oldBytesPreservedInBridge':True,'identicalAssetsBridgeCandidate':True};(root/'bridge-receipt.json').write_text(json.dumps(value,indent=2)+'\n');print(json.dumps(value))
def expected(inv,mode,n):
 if n in inv:return 200,*inv[n]
 return 404,*inv['404.html']
def classify(origin,n,target,previous):
 status,headers,body=live.http(origin,url(n))
 html=n.endswith('.html') or status==404
 normalized=live.observed_body(origin,url(n),body,html)
 if n.startswith('images/hero-studio-20261223/') and status==200:must(headers.get('content-type','').split(';')[0].lower()=='image/webp','new image MIME drift '+n)
 obs=(status,len(normalized),live.sha(normalized))
 must(not html or all(headers.get(k)==v for k,v in [('x-content-type-options','nosniff'),('x-frame-options','DENY')]) and 'content-security-policy-report-only' in headers,'essential headers '+n)
 return {'path':url(n),'status':status,'sha256':obs[2],'bytes':obs[1],'classification':'target' if obs==expected(target,'',n) else ('previous' if obs==expected(previous,'',n) else 'unknown'),'ray':headers.get('cf-ray','')}
def transition(root,src,dst,out,origin,wait=20,cycles=3,deadline=240):
 must((src,dst) in {('baseline','bridge'),('bridge','candidate'),('candidate','bridge'),('bridge','baseline')},'invalid transition')
 inv=lambda m:live.inventory(root/(m+'-stage'))
 previous,target=inv(src),inv(dst)
 check_inventories(inv('baseline'),inv('candidate'))
 must(live.payload_hash(inv('bridge'))==B,'bridge drift')
 # Check both new assets and changed HTML in every round, including unchanged ones.
 paths=names()
 started=time.monotonic();streak=0;scans=[]
 while time.monotonic()-started<=deadline:
  with concurrent.futures.ThreadPoolExecutor(max_workers=8) as p: rows=list(p.map(lambda n:classify(origin,n,target,previous),paths))
  scans.append({'elapsed':round(time.monotonic()-started,3),'rows':rows})
  out.write_text(json.dumps({'source':src,'target':dst,'scans':scans,'pass':False},indent=2))
  must(all(r['classification']!='unknown' for r in rows),'unknown status/bytes/header drift')
  # Once C might have been served, a missing new image is never acceptable.
  if {src,dst}=={'bridge','candidate'}:must(all(r['status']==200 for r in rows),'asset unavailable during HTML transition')
  streak=streak+1 if all(r['classification']=='target' for r in rows) else 0
  if streak>=cycles and time.monotonic()-started<=deadline:
   out.write_text(json.dumps({'source':src,'target':dst,'scans':scans,'pass':True,'consecutiveExactRounds':streak},indent=2));return
  time.sleep(wait)
 raise ValueError('bounded convergence not reached')
def main():
 p=argparse.ArgumentParser();s=p.add_subparsers(dest='cmd',required=True)
 t=s.add_parser('build');t.add_argument('root',type=pathlib.Path)
 t=s.add_parser('transition');t.add_argument('root',type=pathlib.Path);t.add_argument('src');t.add_argument('dst');t.add_argument('output',type=pathlib.Path)
 t.add_argument('--origin',default=live.CANON)
 a=p.parse_args()
 if a.cmd=='build':build(a.root)
 else:transition(a.root,a.src,a.dst,a.output,a.origin)
if __name__=='__main__':main()
