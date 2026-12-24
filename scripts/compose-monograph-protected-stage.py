#!/usr/bin/env python3
"""Compose an asset-first bridge and final payload; offline only, never deploys.
Old active C must be exactly the authenticated 1686-file receipt; no mutable
asset overwritten. New page guard gets an immutable content-derived path.
"""
import argparse,gzip,hashlib,json,pathlib,re,shutil
P=pathlib.Path
BASE='880ecdf84b164eedace9eaac18ba7c364ba5cdb1e02a34a2cba5a579926f6659'
INVENTORY_SHA='78ee204212d47c21edb324e62493f20fc731c92dd019672be3e8e469d187bef4'
PRIVATE='phase-n-release-manifest.json'
GUARD='phase-n-visibility.js'
def sha(b):return hashlib.sha256(b).hexdigest()
def require(x,m):
 if not x:raise ValueError(m)
def inventory(root):
 result={}
 for f in root.rglob('*'):
  require(not f.is_symlink(),f'symlink {f}')
  if not f.is_file() or f.name==PRIVATE:continue
  n=f.relative_to(root).as_posix();result[n]=(f.stat().st_size,sha(f.read_bytes()))
 return result
def payload(inv):
 h=hashlib.sha256()
 for p in sorted(inv,key=lambda x:pathlib.PurePosixPath(x).parts):
  n,d=inv[p];h.update(f'{p}\t{n}\t{d}\n'.encode())
 return h.hexdigest()
def put(root,name,raw):
 p=root/name;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(raw)
def write_inventory(root,name,inv):
 (root/name).write_bytes(gzip.compress(json.dumps([[p,*v] for p,v in sorted(inv.items())],separators=(',',':')).encode(),mtime=0))
def compose(base,stage,receipt,out):
 require(sha(receipt.read_bytes())==INVENTORY_SHA,'official C receipt mismatch')
 rows=json.loads(gzip.decompress(receipt.read_bytes()));expected={n:(size,d) for n,size,d in rows}
 require(len(rows)==len(expected)==1686 and payload(expected)==BASE,'official C payload mismatch')
 a=inventory(base);b=inventory(stage)
 require(a==expected,'recovered C payload drift')
 require(not out.exists(),'output must not already exist')
 m=json.loads((stage/PRIVATE).read_text());public={r['path'] for r in m['evidence']};held=set(m['deferredWithoutRedirect'])
 require(len(public)==1018 and len(held)==25 and not public&held,'route scope')
 require(m['approvalState']=='OWNER_APPROVAL_REQUIRED' and m['publicationPerformed'] is False,'approval scope')
 files={p.lstrip('/') or 'index.html' for p in public}|{'404.html'}
 require({p for p in a if p.endswith('.html')}=={p for p in b if p.endswith('.html')}==files,'HTML inventory drift')
 require(not any(p.lstrip('/') in a or p.lstrip('/') in b for p in held),'held route exposure')
 require(all(a.get(p)==b.get(p) for p in ['_headers','_redirects','sitemap.xml','ads.txt','404.html']),'controls drift')
 changes={p for p in a.keys()&b.keys() if a[p]!=b[p]};old_only=set(a)-set(b);new_only=set(b)-set(a)
 require(changes-files=={GUARD},'unexpected non-HTML overwrite')
 require(all(p.startswith('assets/') and re.search(r'-[A-Za-z0-9_-]{8}\.(js|css)$',p) for p in old_only),'non-immutable old path would disappear')
 require(not any(p.endswith('.html') or p in {PRIVATE,'_headers','_redirects','robots.txt','sitemap.xml','ads.txt'} for p in new_only),'new public page/control route')
 guard=(stage/GUARD).read_bytes();gname='assets/phase-n-visibility-'+sha(guard)[:24]+'.js';require(gname not in a and gname not in b,'guard path collision')
 bridge=out/'bridge';final=out/'final';out.mkdir(parents=True);shutil.copytree(base,bridge)
 for name in sorted(new_only):put(bridge,name,(stage/name).read_bytes())
 put(bridge,gname,guard)
 # Never deploy private stage metadata, even if unexpectedly present in base.
 require(not (bridge/PRIVATE).exists(),'private manifest in bridge')
 shutil.copytree(bridge,final)
 changed_count=0
 for name in sorted(files):
  raw=(stage/name).read_bytes()
  if name!='404.html':
   before=b'<script src="/phase-n-visibility.js"></script>'
   require(raw.count(before)==1,'missing or duplicate guard '+name)
   raw=raw.replace(before,('<script src="/'+gname+'"></script>').encode());changed_count+=1
  put(final,name,raw)
 bb,cc=inventory(bridge),inventory(final)
 require(all(bb[p]==a[p] for p in a),'bridge overwrites C')
 require(set(bb)==set(cc)==set(a)|new_only|{gname},'payload sets differ')
 require(all(cc[p]==bb[p] for p in bb if p not in files),'final overwrites immutable asset')
 require(all(cc[p]==a[p] for p in a if p not in files),'C historical asset drift')
 require(changed_count==1018 and len(bb)<=20000 and max(v[0] for v in cc.values())<=25*1024*1024,'count or static capacity')
 require(not (final/PRIVATE).exists(),'private manifest leaked')
 for name,inv in [('baseline-inventory.json.gz',a),('bridge-inventory.json.gz',bb),('final-inventory.json.gz',cc)]:write_inventory(out,name,inv)
 report={'pass':True,'baselinePayload':payload(a),'bridgePayload':payload(bb),'finalPayload':payload(cc),'baselineFiles':len(a),'bridgeFiles':len(bb),'finalFiles':len(cc),'addedAssets':len(new_only)+1,'retainedHistoricalFiles':len(old_only),'changedPublicHtml':changed_count,'publicUrls':len(public),'heldUrls':len(held),'allOldAssetBytesPreserved':True,'versionedVisibilityGuard':gname,'privateManifestExcluded':True,'releaseAllowed':False,'publicationPerformed':False,'sourceStageSha':m['candidateSha']}
 (out/'composition-receipt.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('base',type=P);p.add_argument('stage',type=P);p.add_argument('receipt',type=P);p.add_argument('out',type=P);a=p.parse_args();compose(a.base,a.stage,a.receipt,a.out)
