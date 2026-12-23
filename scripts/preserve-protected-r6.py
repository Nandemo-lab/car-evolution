"""Local isolated package admission helper. Does not publish, deploy or remove locks.
Requires the exact previously verified R6 stage and a fresh integrated stage.
"""
from pathlib import Path
import argparse,hashlib,json,os
p=argparse.ArgumentParser();p.add_argument('--baseline',required=True,type=Path);p.add_argument('--stage',required=True,type=Path);p.add_argument('--locks',required=True,type=Path);p.add_argument('--report',required=True,type=Path);a=p.parse_args();A=a.baseline.resolve();B=a.stage.resolve();assert A!=B and A not in B.parents and B not in A.parents
EXPECTED='98a49488edd7a2c724b7d5c932aead0dffc6e03c5b92bf82d56d304fa6a7658a'
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def files(root):
 def walk(d):
  for p in sorted(d.iterdir(),key=lambda x:x.name):
   if p.is_dir():yield from walk(p)
   elif p.is_file() and p.name!='phase-n-release-manifest.json':yield str(p.relative_to(root)),p
 return dict(walk(root))
def digest(inv):
 h=hashlib.sha256()
 for k,p in inv.items():h.update(f'{k}\t{p.stat().st_size}\t{sha(p)}\n'.encode())
 return h.hexdigest()
before=files(A);new=files(B);assert digest(before)==EXPECTED,'R6 baseline not exact';assert (A/'sitemap.xml').read_bytes()==(B/'sitemap.xml').read_bytes(),'sitemap drift';lock=[r['path'].lstrip('/') for r in json.loads(a.locks.read_text())];assert len(lock)==27 and len(set(lock))==27
# Refuse same-name asset drift; every pre-existing static asset is immutable.
for name,x in before.items():
 if name in new and not name.endswith('.html'):assert sha(x)==sha(new[name]),name
miss=sorted(set(before)-set(new));assert all(x.startswith('assets/') and x.endswith(('.js','.css')) for x in miss),miss
for name in miss:
 target=B/name;target.parent.mkdir(parents=True,exist_ok=True);os.link(A/name,target)
replaced=[]
for name in lock:
 assert name in before and name in new
 if sha(A/name)!=sha(B/name):
  tmp=B/(name+'.protected.tmp');os.link(A/name,tmp);tmp.replace(B/name);replaced.append(name)
for name in lock:assert sha(A/name)==sha(B/name)
final=files(B);r={'releaseAllowed':False,'baseline':EXPECTED,'stageDigest':digest(final),'protectedCount':len(lock),'protectedReplacements':replaced,'oldHashedAssetsRetained':miss,'assetUnionCount':sum(not x.endswith('.html') for x in final),'sitemapByteExact':True,'files':len(final),'originalAllNonHtmlAssetsPreserved':all(sha(A/n)==sha(B/n) for n in before if not n.endswith('.html'))};a.report.write_text(json.dumps(r,indent=2));print(json.dumps(r))
