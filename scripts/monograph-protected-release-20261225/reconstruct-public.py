#!/usr/bin/env python3
"""No credential or private artifact input. Recreate previously published C and the
exact approved bridge/final from the public prior receipt and public pinned source.
Never deploys or publishes a stage. Only GETs the existing public origin."""
import base64, concurrent.futures, gzip, hashlib, json, os, pathlib, re, subprocess, sys, time, urllib.error, urllib.parse, urllib.request
P=pathlib.Path
HERE=P(__file__).resolve().parent
ORIGIN='https://carvista.jp'
SOURCE='c39c1ee7fc26d88a85fa6cfd2340930a72eb65e2'
INVENTORY_SHA='78ee204212d47c21edb324e62493f20fc731c92dd019672be3e8e469d187bef4'
EXPECT={'C':(1686,'880ecdf84b164eedace9eaac18ba7c364ba5cdb1e02a34a2cba5a579926f6659'),'bridge':(1851,'66973902a655cc341387486c6583d49d1a12261af81878a097a244f402fde322'),'final':(1851,'003e8ada28d0e38904d0f47c4ec3a7e5e455038ad7a6318bf6401e65e1108906')}
def require(test,label):
 if not test: raise RuntimeError(label)
def sha(b):return hashlib.sha256(b).hexdigest()
def file_digest(p):
 with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
def payload(inv):
 h=hashlib.sha256()
 for n in sorted(inv,key=lambda s:pathlib.PurePosixPath(s).parts):
  size,d=inv[n];h.update(f'{n}\t{size}\t{d}\n'.encode())
 return h.hexdigest()
def legal(n):
 q=pathlib.PurePosixPath(n)
 return n==q.as_posix() and not q.is_absolute() and not any(x in ('.','..','') for x in q.parts) and '\\' not in n and n not in ('phase-n-release-manifest.json',) and not any(ord(c)<32 for c in n)
def load_receipt(w):
 chunks=[HERE/f'public-C-inventory-{i:02}.b64' for i in range(3)]
 b=base64.b64decode(''.join(p.read_text().strip() for p in chunks),validate=True)
 require(sha(b)==INVENTORY_SHA,'public prior inventory digest')
 rows=json.loads(gzip.decompress(b)); inv={}
 for n,s,d in rows:
  require(legal(n) and n not in inv and type(s) is int and 0<=s<=25*1024*1024 and re.fullmatch('[0-9a-f]{64}',d),'public inventory row')
  inv[n]=(s,d)
 require((len(inv),payload(inv))==EXPECT['C'],'public C payload digest')
 (w/'C-inventory.json.gz').write_bytes(b)
 return inv
class NoRedirect(urllib.request.HTTPRedirectHandler):
 def redirect_request(self,*a,**kw):return None
op=urllib.request.build_opener(NoRedirect())
def matched(path,v):
 return path.is_file() and not path.is_symlink() and path.stat().st_size==v[0] and file_digest(path)==v[1]
def fetch(n,v):
 url=ORIGIN+('/' if n=='index.html' else '/'+urllib.parse.quote(n,safe='/.-_'))
 require(url.startswith(ORIGIN+'/'),'origin')
 for attempt in range(2):
  try:
   req=urllib.request.Request(url,headers={'User-Agent':'CarVista-owner-release-public-proof/1.0','Accept-Encoding':'identity','Accept':'*/*'})
   with op.open(req,timeout=20) as r:
    require(r.status==200 and r.url==url,'GET exact status/origin')
    b=r.read(v[0]+1)
   require((len(b),sha(b))==v,'GET exact byte match')
   return b
  except Exception:
   if attempt==1:raise RuntimeError('public exact GET failed') from None
   time.sleep(.25)
def write(p,b):p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(b)
def actual(root):
 m={}
 for f in root.rglob('*'):
  require(not f.is_symlink(),'unexpected symlink')
  if f.is_file():
   n=f.relative_to(root).as_posix();require(legal(n),'unsafe path or private manifest');m[n]=(f.stat().st_size,file_digest(f))
 return m
def run_checked(argv,log):
 with log.open('wb') as f:
  p=subprocess.run(argv,stdout=f,stderr=subprocess.STDOUT,timeout=360)
 require(p.returncode==0,'pinned public compose or guard failed')
def main():
 mode,source,work=sys.argv[1:];source=P(source).resolve();w=P(work).resolve();w.mkdir(mode=0o700,parents=True,exist_ok=True)
 require(subprocess.check_output(['git','-C',str(source),'rev-parse','HEAD'],text=True).strip()==SOURCE,'public source SHA')
 inv=load_receipt(w); sm=w/'live-sitemap.xml'; guard=w/'derived-c-guard.js'
 if mode=='sitemap':
  write(sm,fetch('sitemap.xml',inv['sitemap.xml']))
  run_checked(['node',str(HERE/'derive-c-guard.mjs'),str(sm),str(guard)],w/'guard.log')
  require(matched(guard,inv['phase-n-visibility.js']),'public historical C guard digest')
  print('PUBLIC_C_SITEMAP_AND_GUARD_EXACT',flush=True); return
 require(mode=='compose','unknown mode')
 require(matched(sm,inv['sitemap.xml']) and matched(guard,inv['phase-n-visibility.js']),'pinned sitemap and guard')
 base=w/'C';stage=w/'stage';raw=source/'dist';out=w/'composed'
 require(stage.is_dir() and raw.is_dir() and not base.exists() and not out.exists(),'fresh source stage required')
 def recover(row):
  n,v=row; dst=base/n
  if n=='sitemap.xml':options=[sm]
  elif n=='phase-n-visibility.js':options=[guard]
  else:options=[stage/n,raw/n]
  for p in options:
   if matched(p,v):write(dst,p.read_bytes());return 'public-derived' if p in (sm,guard) else 'public-source'
  write(dst,fetch(n,v));return 'public-GET'
 with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:
  counts={}; failures=0
  for fut in concurrent.futures.as_completed([ex.submit(recover,row) for row in inv.items()]):
   try:k=fut.result();counts[k]=counts.get(k,0)+1
   except Exception:failures+=1
 require(failures==0,'public C reconstruction mismatches: '+str(failures))
 require(actual(base)==inv,'C inventory mismatch')
 run_checked(['python3',str(source/'scripts/compose-monograph-protected-stage.py'),str(base),str(stage),str(w/'C-inventory.json.gz'),str(out)],w/'compose.log')
 for mode,root in [('C',base),('bridge',out/'bridge'),('final',out/'final')]:
  m=actual(root);require((len(m),payload(m))==EXPECT[mode],'independently composed inventory '+mode)
 receipt=json.loads((out/'composition-receipt.json').read_text())
 require(receipt['publicUrls']==1018 and receipt['heldUrls']==25 and receipt['allOldAssetBytesPreserved'],'route/asset policy')
 require(receipt['releaseAllowed'] is False and receipt['publicationPerformed'] is False and receipt['privateManifestExcluded'] is True,'private manifest containment')
 print(json.dumps({'status':'PUBLIC_ONLY_EXACT_RECONSTRUCTION_PASS','source':SOURCE,'reconstructionCounts':counts,'inventories':{k:list(v) for k,v in EXPECT.items()},'privateArtifactUsed':False,'published':False,'releaseAllowed':False}),flush=True)
if __name__=='__main__':
 try:main()
 except Exception as e:
  # Public runs must never print route contents, credentials or failed build output.
  print('HOLD: public-only reconstruction stopped: '+(str(e) if type(e) is RuntimeError else type(e).__name__),file=sys.stderr);sys.exit(1)
