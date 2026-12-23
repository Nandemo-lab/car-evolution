#!/usr/bin/env python3
"""Prove only an existing Cloudflare-injected HTML beacon accounts for live drift."""
import collections,concurrent.futures,gzip,hashlib,json,pathlib,re,sys,urllib.error,urllib.request,zipfile
from urllib.parse import urlsplit
origin='https://carvista.jp'
official=pathlib.Path(sys.argv[1]);failure=pathlib.Path(sys.argv[2]);out=pathlib.Path(sys.argv[3]);out.mkdir(parents=True,exist_ok=True)
sha=lambda b:hashlib.sha256(b).hexdigest()
assert sha(official.read_bytes())=='d47c4350d656fe2f270164c95e9a95068188928076f1628de92daeb8775f1edc'
assert sha(failure.read_bytes())=='957ac612ca17afc0192dd03c2aa0d8137cc90e96c49deae015b5d177a463b7b9'
with zipfile.ZipFile(official) as z:
 inv={p:(n,h) for p,n,h in json.loads(gzip.decompress(z.read('baseline-stage-inventory.json.gz')))}
with zipfile.ZipFile(failure) as z:
 prior=json.loads(z.read('live-before/http.json'))
assert len(prior['failures'])==1044 and prior['observations']==1619
class NoRedirect(urllib.request.HTTPRedirectHandler):
 def redirect_request(self,*a,**k):return None
rx=re.compile(rb'<script\b[^>]*\bsrc=["\']https://static\.cloudflareinsights\.com/beacon\.min\.js(?:/[^"\'<>\s]+)?["\'][^>]*>\s*</script>',re.I)
def get(path):
 op=urllib.request.build_opener(urllib.request.ProxyHandler({}),NoRedirect())
 req=urllib.request.Request(origin+path,headers={'Accept-Encoding':'identity','User-Agent':'CarVista protected release verification'})
 try:r=op.open(req,timeout=30)
 except urllib.error.HTTPError as e:r=e
 with r:return r.status,r.read()
def examine(row):
 path=row['path'];expected=inv['404.html' if row['status']==404 else (path.lstrip('/') or 'index.html')]
 try:
  status,body=get(path);digest=sha(body)
  if status!=row['status'] or digest!=row['sha256'] or len(body)-expected[0]!=367:raise ValueError('live response changed from failed gate')
  matches=list(rx.finditer(body))
  if len(matches)!=1:raise ValueError('expected one Cloudflare beacon; observed '+str(len(matches)))
  m=matches[0];proof=[]
  for start in range(max(0,m.start()-3),m.start()+1):
   for end in range(m.end(),min(len(body),m.end()+3)+1):
    if end-start!=367 or body[start:m.start()].strip() or body[m.end():end].strip():continue
    if sha(body[:start]+body[end:])!=expected[1]:continue
    removed=body[start:end]
    if not body[end:].lstrip().lower().startswith(b'</body>'):continue
    proof.append((start,end,sha(removed)))
  if len(proof)!=1:raise ValueError('exact single-beacon removal did not reproduce pinned bytes: '+str(len(proof)))
  start,end,delta=proof[0]
  return {'path':path,'status':status,'rawSHA256':digest,'normalizedSHA256':expected[1],'removedSHA256':delta,'removedBytes':end-start,'location':'before closing body','pass':True}
 except Exception as e:return {'path':path,'pass':False,'error':str(e)[:350]}
rows=[]
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
 for r in pool.map(examine,prior['failures']):
  rows.append(r)
  if len(rows)%200==0:print('live HTML',len(rows),'/',len(prior['failures']),'failed',sum(not x['pass'] for x in rows),flush=True)
removed={r['removedSHA256'] for r in rows if r['pass']}
ret={'source':'c8c691e7fc47df0e4b6baa8b8884818553fa29d0','previousRun':'51241196922','priorFailureArchiveSHA256':sha(failure.read_bytes()),'public':1018,'heldAndPrivateManifest':26,'observations':len(rows),'beaconHost':'static.cloudflareinsights.com','removedBytes':367,'removedSHA256':sorted(removed),'failures':[r for r in rows if not r['pass']],'pass':len(rows)==1044 and len(removed)==1 and all(r['pass'] for r in rows),'publicationPerformed':False,'externalAdOrAnalyticsRequests':0}
(out/'diagnostic.json').write_text(json.dumps(ret,indent=2));(out/'rows.json.gz').write_bytes(gzip.compress(json.dumps(rows,separators=(',',':')).encode(),mtime=0))
print(json.dumps(ret)[:3000],flush=True)
if not ret['pass']:sys.exit(1)
