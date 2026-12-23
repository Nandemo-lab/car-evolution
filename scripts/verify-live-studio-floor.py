#!/usr/bin/env python3
"""Read-only ordinary production HTTP monitor. No writes, redirects, or ad requests."""
import argparse,concurrent.futures,json,pathlib,urllib.request,urllib.error
from studio_floor_guard import load_floor,home,detail,assets,sha,require,canonical,PAYLOAD,RUN
ORIGIN='https://carvista.jp'
HTTP_LOCK_SHA='3ed96850b6990a8ea531273dfbb1b8d4a1ec55930f49f43ed6ceb58d908d00d7'
def load_http_lock(path):
 d=json.loads(pathlib.Path(path).read_text());require(d.get('runId')==RUN and d.get('approvedPayload')==PAYLOAD and d.get('lockDigest')==HTTP_LOCK_SHA and sha(canonical({k:v for k,v in d.items() if k!='lockDigest'}))==HTTP_LOCK_SHA,'HTTP lock changed');return d['entries']
class NoRedirect(urllib.request.HTTPRedirectHandler):
 def redirect_request(self,*args,**kwargs):return None
PROFILES={
 1: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
 2: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'
}
def fetch(path,round_=1):
 # A request is sent to a single pinned first-party host only.
 req=urllib.request.Request(ORIGIN+path,headers={'User-Agent':PROFILES[round_],'Accept-Encoding':'identity'},method='GET')
 try:
  with urllib.request.build_opener(NoRedirect).open(req,timeout=12) as r:return r.status,r.headers.get('Content-Type',''),r.read(8*1024*1024+1)
 except urllib.error.HTTPError as e:return e.code,e.headers.get('Content-Type',''),b''
def check(vehicles,lock,fetcher=None,http_lock=None):
 paths={'/':None,**{f'/cars/{s}.html':s for s in vehicles},**assets(vehicles)}
 http_lock=http_lock or {}
 for path,entry in http_lock.items():
  if entry['kind']!='html':paths[path]=entry['kind']
 errors=[];rows=[]
 def observe(round_,path,value):
  try:
   status,mime,body=fetch(path,round_) if fetcher is None else fetcher(path)
   require(status==200,f'HTTP {status}');require(len(body)<=8*1024*1024,'response too large')
   if path in http_lock:
    expected=http_lock[path];require(sha(body) in {expected['sha256'],expected['rawSha256']},'published HTML/JS/CSS bytes differ from verified release')
   if path.startswith('/images/'):
    require(mime.split(';')[0].strip().lower()=='image/webp','wrong MIME')
    require(sha(body)==value,'approved image bytes changed')
   elif value in ('js','css'):
    require(mime.split(';')[0].strip().lower() in ({'text/css'} if value=='css' else {'text/javascript','application/javascript','application/x-javascript'}),'wrong script/style MIME')
   else:
    require(mime.split(';')[0].strip().lower()=='text/html','wrong HTML MIME')
    html=body.decode('utf-8')
    if path=='/':home(html,vehicles,lock)
    else:detail(html,value,vehicles,lock)
   return {'round':round_,'profile':('desktop' if round_==1 else 'mobile'),'path':path,'pass':True,'sha256':sha(body)}
  except Exception as exc:return {'round':round_,'profile':('desktop' if round_==1 else 'mobile'),'path':path,'pass':False,'error':str(exc)[:200]}
 # Both rounds must succeed. No retry may erase a first-round failure.
 for round_ in (1,2):
  with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:
   results=list(ex.map(lambda p:observe(round_,p,paths[p]),paths))
  rows.extend(results)
  errors.extend(f"{r['path']}: round {round_}: {r['error']}" for r in results if not r['pass'])
 return {'pass':not errors,'errors':errors,'count':len(rows),'expected':2*len(paths),'rows':rows,'scope':'two normal public URL GET rounds with desktop/mobile UA; pinned HTML/JS/CSS and 85 images; one runner region, no browser/ads, no auto rollback'}
def main():
 p=argparse.ArgumentParser();p.add_argument('floor',type=pathlib.Path);p.add_argument('lock',type=pathlib.Path);p.add_argument('--output',type=pathlib.Path,required=True);a=p.parse_args()
 try:
  v,l=load_floor(a.floor,a.lock);h=load_http_lock(a.floor.with_name('studio-catalogue-http-lock-20261224.json'));r=check(v,l,http_lock=h)
 except Exception as e:r={'pass':False,'errors':['floor: '+str(e)],'count':0,'rows':[]}
 a.output.write_text(json.dumps(r,indent=2)+'\n')
 print(json.dumps({k:v for k,v in r.items() if k!='rows'}))
 if not r['pass']:raise SystemExit(1)
if __name__=='__main__':main()
