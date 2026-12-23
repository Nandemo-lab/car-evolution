#!/usr/bin/env python3
"""Verify exact official V17 release baseline and the isolated admitted route set."""
from pathlib import Path, PurePosixPath
from urllib.parse import urlparse
from lxml import html
import argparse, hashlib, json, re
def sha(b):return hashlib.sha256(b).hexdigest()
def inv(p):return {f.relative_to(p).as_posix():(f.stat().st_size,sha(f.read_bytes())) for f in p.rglob('*') if f.is_file() and f.name!='phase-n-release-manifest.json'}
def digest(i):return sha(''.join(f'{p}\t{i[p][0]}\t{i[p][1]}\n' for p in sorted(i,key=lambda p:PurePosixPath(p).parts)).encode())
def paths(p):return {urlparse(u).path for u in re.findall(r'<loc>\s*(.*?)\s*</loc>',p.read_text())}
def rel(p):return p.lstrip('/') or 'index.html'
a=argparse.ArgumentParser()
for x in ['baseline','stage','official','raw-sitemap','locks','report']:a.add_argument('--'+x,required=True,type=Path)
a=a.parse_args()
o,n=inv(a.baseline),inv(a.stage); expected='880ecdf84b164eedace9eaac18ba7c364ba5cdb1e02a34a2cba5a579926f6659'
assert digest(o)==expected,'Approved catalogue payload digest mismatch'
public=paths(a.official); held=paths(a.raw_sitemap)-public
assert len(public)==1018 and len(held)==25 and a.stage.joinpath('sitemap.xml').read_bytes()==a.official.read_bytes()
assert all(rel(p) in n for p in public) and not any(rel(p) in n for p in held)
assert {p for p in n if p.endswith('.html')}=={rel(p) for p in public}|{'404.html'}
locks=[r['path'] for r in json.loads(a.locks.read_text())['lockReview']]
assert len(set(locks))==27 and all(o[rel(p)]==n[rel(p)] for p in locks),'SEO lock mismatch'
asset_changes=[p for p in o if not p.endswith('.html') and o[p]!=n.get(p)]
assert not asset_changes,asset_changes
manifest=json.loads((a.stage/'phase-n-release-manifest.json').read_text())
assert manifest['stagedUrlCount']==1018 and manifest['deferredUrlCount']==25 and manifest['approvalState']=='OWNER_APPROVAL_REQUIRED' and not manifest['publicationPerformed']
report={'approvedCatalogueDigest':digest(o),'officialFileCountExcludingManifest':len(o),'candidateDigest':digest(n),'candidateFileCountExcludingManifest':len(n),'publicRoutes':len(public),'heldPaths':sorted(held),'locksByteExact':len(locks),'oldAssetsByteExact':True,'modifiedPublicHTML':sum(o[rel(p)]!=n[rel(p)] for p in public),'releaseAllowed':False,'sourceSha':manifest['candidateSha']}
a.report.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n');print(json.dumps(report,ensure_ascii=False,indent=2))
