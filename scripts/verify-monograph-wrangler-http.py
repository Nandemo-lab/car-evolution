import concurrent.futures,gzip,hashlib,json,pathlib,sys,urllib.error,urllib.request
from urllib.parse import quote,urlsplit
if len(sys.argv)!=6:raise SystemExit('usage: verify-monograph-wrangler-http.py bridge|final http://127.0.0.1:PORT COMPOSED_DIR STANDALONE_STAGE OUTPUT_JSON')
mode,origin=sys.argv[1:3];root=pathlib.Path(sys.argv[3]);stage=pathlib.Path(sys.argv[4]);output=pathlib.Path(sys.argv[5])
assert mode in ('bridge','final') and urlsplit(origin).scheme=='http' and urlsplit(origin).hostname=='127.0.0.1','local-only verifier'

manifest=json.loads((stage/'phase-n-release-manifest.json').read_text());held=manifest['deferredWithoutRedirect'];public={x['path'] for x in manifest['evidence']};assert len(public)==1018 and len(held)==25
directory=root/mode;inventory={p:(n,h) for p,n,h in json.load(gzip.open(root/(mode+'-inventory.json.gz'),'rt'))}
redirects={p:d for p,d,s in (line.split() for line in (directory/'_redirects').read_text().splitlines()) if s=='308'}
class NoRedirect(urllib.request.HTTPRedirectHandler):
 def redirect_request(self,*a,**k):return None
op=urllib.request.build_opener(urllib.request.ProxyHandler({}),NoRedirect())
def sha(b):return hashlib.sha256(b).hexdigest()
checks=[('/'+p if p!='index.html' else '/',200,n,h,None) for p,(n,h) in inventory.items() if p not in ('_headers','_redirects')]+[(p,404,*inventory['404.html'],None) for p in held+['/phase-n-release-manifest.json','/_headers','/_redirects']]+[(p,308,0,'',d) for p,d in redirects.items()]
def check(x):
 p,status,n,h,target=x
 try:
  url=origin+quote(p,safe='/.-_');req=urllib.request.Request(url,headers={'Accept-Encoding':'identity','User-Agent':'CarVista-Private-Local-Worker-QA'})
  try:r=op.open(req,timeout=25)
  except urllib.error.HTTPError as e:r=e
  with r:
   b=r.read();actual=r.status;headers=dict(r.headers);location=r.headers.get('Location')
   ok=actual==status and ((location==target or (urlsplit(location or '').netloc==urlsplit(origin).netloc and urlsplit(location or '').path==target)) if target else len(b)==n and sha(b)==h)
   if status==200:
    security=r.headers.get('X-Content-Type-Options')=='nosniff' and r.headers.get('X-Frame-Options')=='DENY' and r.headers.get('Referrer-Policy')=='strict-origin-when-cross-origin' and bool(r.headers.get('Content-Security-Policy-Report-Only'))
    cache=(p.startswith('/assets/') and 'immutable' in r.headers.get('Cache-Control','')) or not p.startswith('/assets/')
    ok=ok and security and cache
   else:security=None;cache=None
   return {'path':p,'status':actual,'expectedStatus':status,'size':len(b),'sha256':sha(b),'location':location,'securityHeaders':security,'immutableCache':cache,'pass':ok}
 except Exception as e:return {'path':p,'pass':False,'error':str(e)}
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:rows=list(pool.map(check,checks))
report={'mode':mode,'runtime':'Wrangler 4.177.0 local / workerd 1.20261217.1','observations':len(rows),'passed':sum(x['pass'] for x in rows),'failures':[x for x in rows if not x['pass']],'public':len(public),'held':len(held),'redirects':len(redirects),'remote':False,'productionWrites':False,'rows':rows}
output.write_text(json.dumps(report,indent=2)+'\n');print(mode,report['observations'],report['passed'],'failure sample',report['failures'][:3],flush=True)
if report['failures']:sys.exit(1)
