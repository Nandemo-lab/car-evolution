#!/usr/bin/env python3
"""Bytewise HTTP checks of a local isolated CarVista stage. No public requests."""
import argparse, concurrent.futures, hashlib, json, pathlib, sys, urllib.error, urllib.request
from urllib.parse import quote,urlsplit
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs): return None
def sha(b):return hashlib.sha256(b).hexdigest()
def rel(p):return p.lstrip('/') or 'index.html'
def main():
    p=argparse.ArgumentParser()
    p.add_argument('--stage',required=True,type=pathlib.Path)
    p.add_argument('--origin',required=True)
    p.add_argument('--mode',choices=['static','worker'],required=True)
    p.add_argument('--report',required=True,type=pathlib.Path)
    a=p.parse_args()
    u=urlsplit(a.origin)
    if not (u.scheme=='http' and u.hostname in ('127.0.0.1','localhost','::1') and u.port and not u.username and not u.password and u.path in ('','/') and not u.query and not u.fragment):raise ValueError('HTTP gate is local loopback only')
    origin=a.origin.rstrip('/')
    m=json.loads((a.stage/'phase-n-release-manifest.json').read_text())
    public={x['path'] for x in m['evidence']};held=set(m['deferredWithoutRedirect'])
    if len(public)!=1018 or len(held)!=25 or public&held:raise ValueError('Unexpected route counts')
    inv={}
    for f in a.stage.rglob('*'):
        if f.is_file():
            n=f.relative_to(a.stage).as_posix();inv[n]=(f.stat().st_size,sha(f.read_bytes()))
    support={'_headers','_redirects','404.html','phase-n-release-manifest.json'}
    extra={'/'+n:n for n in inv if n not in {rel(x) for x in public}|support}
    jobs=[(x,rel(x),200) for x in sorted(public)]+[(x,n,200) for x,n in sorted(extra.items())]+[(x,'404.html',404) for x in sorted(held)]
    if a.mode=='worker':jobs.append(('/phase-n-release-manifest.json','404.html',404))
    def fetch(path):
        op=urllib.request.build_opener(urllib.request.ProxyHandler({}),NoRedirect())
        try:r=op.open(urllib.request.Request(origin+quote(path,safe='/.-_~'),headers={'Accept-Encoding':'identity','User-Agent':'CarVista isolated byte-check'}),timeout=15)
        except urllib.error.HTTPError as e:r=e
        with r:return r.status,{k.lower():v for k,v in r.headers.items()},r.read()
    def check(job):
        path,n,want=job;errors=[]
        try:
            status,headers,b=fetch(path);got=(len(b),sha(b))
            if want!=status:errors.append(f'HTTP {status} expected {want}')
            if (want==200 or a.mode=='worker') and got!=inv[n]:errors.append('Response body bytes mismatch')
            if a.mode=='worker' and (path in public or want==404):
                if headers.get('x-content-type-options')!='nosniff' or headers.get('x-frame-options')!='DENY' or 'content-security-policy-report-only' not in headers:errors.append('Essential response headers drift')
            return {'path':path,'status':status,'bytes':len(b),'sha256':got[1],'failures':errors}
        except Exception as e:return {'path':path,'failures':[str(e)[:300]]}
    # Small concurrency (bounded) to avoid saturation of the isolated server.
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:
        rows=[]
        for r in ex.map(check,jobs):
            rows.append(r)
            if len(rows)%250==0:print('HTTP gate',len(rows),'/',len(jobs),flush=True)
    redirects=[]
    if a.mode=='worker':
        for line in (a.stage/'_redirects').read_text().splitlines():
            parts=line.split()
            if len(parts)==3 and parts[2]=='308':
                path,target,_=parts
                try:
                    status,h,_=fetch(path);actual=h.get('location','');loc=urlsplit(actual)
                    ok=status==308 and loc.path==target and not loc.query and not loc.fragment and (not loc.netloc or loc.netloc==u.netloc)
                    redirects.append({'path':path,'expected':target,'status':status,'actual':actual,'pass':ok})
                except Exception as e:redirects.append({'path':path,'pass':False,'error':str(e)})
    failures=[r for r in rows if r['failures']]
    ok=not failures and (a.mode!='worker' or len(redirects)==4 and all(x['pass'] for x in redirects))
    doc={'origin':origin,'mode':a.mode,'publicPaths':len(public),'assetPaths':len(extra),'heldPaths':len(held),'checks':len(rows),'failureCount':len(failures),'failures':failures,'redirects':redirects,'pass':ok,'releaseAllowed':False,'workerHeadersVerified':a.mode=='worker','custom404BodyVerified':a.mode=='worker','manifestHiddenVerified':a.mode=='worker','redirectsVerified':a.mode=='worker','limitations':[] if a.mode=='worker' else ['Static loopback preview only; Cloudflare worker headers, redirects, custom 404 body and hidden manifest not verified'],'rows':rows}
    a.report.parent.mkdir(parents=True,exist_ok=True);a.report.write_text(json.dumps(doc,separators=(',',':')))
    print(json.dumps({k:v for k,v in doc.items() if k!='rows'})[:5000],flush=True)
    return 0 if ok else 1
if __name__=='__main__':sys.exit(main())
