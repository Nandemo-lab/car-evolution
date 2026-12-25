#!/usr/bin/env python3
"""Read-only post-release check against exact bridge/final payload.
Does not publish, activate a version, follow external redirects, run ads or authorize release."""
import argparse,concurrent.futures,gzip,hashlib,importlib.util,json,pathlib,urllib.request,urllib.error
from urllib.parse import quote,urlsplit
P=pathlib.Path
PINS={'bridge':'66973902a655cc341387486c6583d49d1a12261af81878a097a244f402fde322','final':'003e8ada28d0e38904d0f47c4ec3a7e5e455038ad7a6318bf6401e65e1108906'}
PLAN_PINS={'bridge':'ecba067a240ec16de7ae46a58e5d23dc2b8dda88fe12ae5eb9295cafbaee9951','final':'190165154cda7065bc5d3219aed4ec850e8e7bad630fbb77b9f9ddfeac1e2127'}
def req(b,m):
 if not b:raise SystemExit('HOLD: '+m)
def sha(b):return hashlib.sha256(b).hexdigest()
def plan(mode,combined,manifest,compose_script):
 spec=importlib.util.spec_from_file_location('compose',compose_script)
 c=importlib.util.module_from_spec(spec);spec.loader.exec_module(c)
 m=json.loads(manifest.read_text());held=m['deferredWithoutRedirect'];public={x['path'] for x in m['evidence']};req(len(public)==1018 and len(held)==25 and not (public & set(held)) and m['publicationPerformed'] is False and m['approvalState']=='OWNER_APPROVAL_REQUIRED','perimeter')
 root=combined/mode;req(not any(x.name=='phase-n-release-manifest.json' for x in root.rglob('*')),'private manifest in asset payload');actual=c.inventory(root)
 req(len(actual)==1851 and c.payload(actual)==PINS[mode],'payload drift')
 inv={p:(n,h) for p,n,h in json.loads(gzip.decompress((combined/(mode+'-inventory.json.gz')).read_bytes()))}
 req(inv==actual,'inventory drift')
 redirects={p:d for p,d,s in (line.split() for line in (root/'_redirects').read_text().splitlines()) if s=='308'}
 checks=[('/'+p if p!='index.html' else '/',200,n,h,None) for p,(n,h) in inv.items() if p not in ('_headers','_redirects')]+[(p,404,*inv['404.html'],None) for p in held+['/phase-n-release-manifest.json','/_headers','/_redirects']]+[(p,308,0,'',d) for p,d in redirects.items()]
 req(len(checks)==1881 and len({x[0] for x in checks})==1881 and len(redirects)==4,'perimeter or duplicate path drift')
 req(all(x[0].startswith('/') and not x[0].startswith('//') and '?' not in x[0] and '#' not in x[0] for x in checks),'unsafe path')
 req(all(t.startswith('/') and not t.startswith('//') for t in redirects.values()),'unsafe redirect')
 rows=[{'path':p,'expectedStatus':status,'expectedBytes':n,'sha256':h,'redirect':target} for p,status,n,h,target in checks]
 req(sha(json.dumps(rows,sort_keys=True,separators=(',',':')).encode())==PLAN_PINS[mode],'previously accepted exact plan drift')
 return checks
class NoRedirect(urllib.request.HTTPRedirectHandler):
 def redirect_request(self,*a,**k):return None
def observe(origin,checks,local):
 op=urllib.request.build_opener(urllib.request.ProxyHandler({}) if local else urllib.request.ProxyHandler(),NoRedirect())
 def check(x):
  path,status,n,h,target=x
  try:
   r=urllib.request.Request(origin+quote(path,safe='/.-_'),headers={'Accept-Encoding':'identity','User-Agent':'CarVista-PostRelease-ReadOnly-QA'},method='GET')
   try:response=op.open(r,timeout=25)
   except urllib.error.HTTPError as e:response=e
   with response:
    data=response.read(32*1024*1024);actual=response.status;loc=response.headers.get('Location')
    exact=actual==status and ((loc==target or (urlsplit(loc or '').netloc==urlsplit(origin).netloc and urlsplit(loc or '').path==target)) if target else len(data)==n and sha(data)==h)
    security=True if status!=200 else response.headers.get('X-Content-Type-Options')=='nosniff' and response.headers.get('X-Frame-Options')=='DENY' and response.headers.get('Referrer-Policy')=='strict-origin-when-cross-origin' and bool(response.headers.get('Content-Security-Policy-Report-Only'))
    cache=True if status!=200 or not path.startswith('/assets/') else 'immutable' in response.headers.get('Cache-Control','')
    return {'path':path,'status':actual,'expectedStatus':status,'sha256':sha(data),'location':loc,'pass':bool(exact and security and cache)}
  except Exception as e:return {'path':path,'pass':False,'error':str(e)}
 with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:return list(pool.map(check,checks))
def main(a):
 checks=plan(a.mode,a.composed,a.manifest,a.compose_script)
 if a.plan_only:
  report={'mode':a.mode,'payload':PINS[a.mode],'plannedGETs':len(checks),'planSHA256':PLAN_PINS[a.mode],'observedGETs':0,'releaseAllowed':False,'publicationPerformed':False,'planOnly':True}
 else:
  u=urlsplit(a.origin)
  local=a.local_rehearsal
  req(not u.username and not u.password and not u.path and not u.query and not u.fragment,'origin format')
  req((local and u.scheme=='http' and u.hostname=='127.0.0.1' and u.port is not None) or (not local and a.production_observation and a.origin=='https://carvista.jp'),'origin not authorized for read-only checks')
  if local and a.rehearsal_smoke:
   wanted={'/','/cars/voxy.html','/sitemap.xml','/ads.txt','/phase-n-release-manifest.json'}
   checks=[x for x in checks if x[0] in wanted];req(len(checks)==5,'smoke perimeter')
  rows=observe(a.origin,checks,local);report={'mode':a.mode,'payload':PINS[a.mode],'observedGETs':len(rows),'passed':sum(x['pass'] for x in rows),'rows':rows,'remoteProductionObservation':not local,'releaseAllowed':False,'publicationPerformed':False}
 a.output.write_text(json.dumps(report,indent=2)+'\n');print(json.dumps({k:v for k,v in report.items() if k!='rows'}))
 if 'rows' in report and not all(x['pass'] for x in report['rows']):raise SystemExit(2)
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('--mode',choices=PINS,required=True)
 for k in ('composed','manifest','output','compose_script'):p.add_argument('--'+k.replace('_','-'),dest=k,type=P,required=True)
 p.add_argument('--origin',default='');p.add_argument('--plan-only',action='store_true');p.add_argument('--local-rehearsal',action='store_true');p.add_argument('--rehearsal-smoke',action='store_true');p.add_argument('--production-observation',action='store_true');a=p.parse_args();main(a)

