import argparse,concurrent.futures,gzip,hashlib,json,mimetypes,pathlib,threading,urllib.request,urllib.error
from http.server import ThreadingHTTPServer,BaseHTTPRequestHandler
from urllib.parse import quote,unquote,urlsplit
args=argparse.ArgumentParser();args.add_argument('composed',type=pathlib.Path);args.add_argument('standalone_stage',type=pathlib.Path);args.add_argument('output',type=pathlib.Path);a=args.parse_args();ROOT=a.composed.resolve();stage=a.standalone_stage.resolve();P=a.output.resolve();P.mkdir(parents=True,exist_ok=True)
manifest=json.loads((stage/'phase-n-release-manifest.json').read_text());held=manifest['deferredWithoutRedirect'];public={x['path'] for x in manifest['evidence']};assert len(public)==1018 and len(held)==25
class NoRedirect(urllib.request.HTTPRedirectHandler):
 def redirect_request(self,*args,**kw):return None
op=urllib.request.build_opener(urllib.request.ProxyHandler({}),NoRedirect())
def sha(b):return hashlib.sha256(b).hexdigest()
def verify(mode):
 root=ROOT/mode;inv={p:(n,h) for p,n,h in json.load(gzip.open(ROOT/(mode+'-inventory.json.gz'),'rt'))};redirects={p:d for p,d,s in (line.split() for line in (root/'_redirects').read_text().splitlines()) if s=='308'}
 class Handler(BaseHTTPRequestHandler):
  def do_GET(self):
   path=unquote(urlsplit(self.path).path);name=path.lstrip('/') or 'index.html';f=root/name
   if path in redirects:
    self.send_response(308);self.send_header('Location',redirects[path]);self.end_headers();return
   if name in ('_headers','_redirects') or not f.is_file():f=root/'404.html';code=404
   else:code=200
   b=f.read_bytes();self.send_response(code);self.send_header('Content-Type',mimetypes.guess_type(f.name)[0] or 'application/octet-stream');self.send_header('Content-Length',len(b));self.end_headers();self.wfile.write(b)
  def log_message(self,*a):pass
 server=ThreadingHTTPServer(('127.0.0.1',0),Handler);threading.Thread(target=server.serve_forever,daemon=True).start();origin=f'http://127.0.0.1:{server.server_port}'
 checks=[('/'+p if p!='index.html' else '/',200,n,h,None) for p,(n,h) in inv.items() if p not in ('_headers','_redirects')]+[(p,404,*inv['404.html'],None) for p in held+['/phase-n-release-manifest.json','/_headers','/_redirects']]+[(p,308,0,'',d) for p,d in redirects.items()]
 def check(x):
  p,status,n,h,target=x
  try:
   url=origin+quote(p,safe='/.-_');req=urllib.request.Request(url)
   try:r=op.open(req,timeout=15)
   except urllib.error.HTTPError as e:r=e
   with r:
    b=r.read();actual=r.status;ok=actual==status and (r.headers.get('location')==target if target else len(b)==n and sha(b)==h)
   return {'path':p,'status':actual,'pass':ok}
  except Exception as e:return {'path':p,'pass':False,'error':str(e)}
 with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:rows=list(pool.map(check,checks))
 server.shutdown();result={'mode':mode,'observations':len(rows),'passed':sum(x['pass'] for x in rows),'failures':[x for x in rows if not x['pass']],'public':1018,'held':25,'redirects':len(redirects),'localSimulation':True,'rows':rows};(P/(mode+'-exact-http.json')).write_text(json.dumps(result,indent=2));print(mode,result['observations'],result['passed'],flush=True);assert result['passed']==len(rows),result['failures'][:4]
for mode in ('bridge','final'):verify(mode)
