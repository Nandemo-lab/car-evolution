#!/usr/bin/env python3
"""Sequential real local Wrangler asset service; never edge or production."""
import argparse,hashlib,json,pathlib,subprocess,tempfile,time,os,urllib.request,urllib.error
P=pathlib.Path
def sha(b):return hashlib.sha256(b).hexdigest()
def files(root):return {p.relative_to(root).as_posix():sha(p.read_bytes()) for p in root.rglob('*') if p.is_file()}
def main(a):
 roots={'C':a.baseline.resolve(),'bridge':a.bridge.resolve(),'final':a.final.resolve()}
 inv={k:files(v) for k,v in roots.items()};added=set(inv['bridge'])-set(inv['C'])
 assert len(added)==165 and all(inv['final'][x]==inv['bridge'][x] for x in added)
 op=urllib.request.build_opener(urllib.request.ProxyHandler({}));origin='http://127.0.0.1:'+str(a.port)
 def get(p):
  try:r=op.open(origin+p,timeout=8)
  except urllib.error.HTTPError as e:r=e
  with r:return r.status,sha(r.read())
 receipt=[]
 with tempfile.TemporaryDirectory() as d:
  work=P(d)
  for i,mode in enumerate(('C','bridge','final','bridge')):
   cfg={'name':'carvista-monograph-local-recovery','compatibility_date':'2026-11-04','workers_dev':False,'preview_urls':False,'assets':{'directory':str(roots[mode]),'html_handling':'none','not_found_handling':'404-page'}}
   config=work/'wrangler.json';config.write_text(json.dumps(cfg));log=a.output.parent/f'recovery-{i}-{mode}.log'
   with log.open('w') as out:
    proc=subprocess.Popen([str(a.wrangler.resolve()),'dev','--config',str(config),'--local','--ip','127.0.0.1','--port',str(a.port),'--inspector-port',str(a.port+1),'--log-level','warn'],cwd=work,stdout=out,stderr=subprocess.STDOUT,env={**os.environ,'WRANGLER_SEND_METRICS':'false'},start_new_session=True)
    try:
     for _ in range(45):
      try:
       if get('/')[0]==200:break
      except Exception:pass
      if proc.poll() is not None:raise RuntimeError('Wrangler exited')
      time.sleep(1)
     else:raise RuntimeError('local runtime unavailable')
     names=['index.html','cars/voxy.html','sitemap.xml','ads.txt','images/top-cards/voxy.webp']
     if mode!='C':names+=sorted(added)
     rows=[]
     for name in names:
      status,h=get('/' if name=='index.html' else '/'+name)
      rows.append({'path':name,'status':status,'hashMatched':h==inv[mode][name],'pass':status==200 and h==inv[mode][name]})
     status,h=get('/phase-n-release-manifest.json');rows.append({'path':'private-manifest','status':status,'pass':status==404})
     receipt.append({'stage':mode,'observations':len(rows),'passed':sum(x['pass'] for x in rows),'rows':rows})
     a.output.write_text(json.dumps({'runtime':'local Wrangler 4.177.0','steps':receipt,'publicationPerformed':False,'remoteEdge':False},indent=2)+'\n')
     print(mode,len(rows),sum(x['pass'] for x in rows),flush=True)
     if not all(x['pass'] for x in rows):raise RuntimeError('recovery mismatch')
    finally:
     import signal
     try:os.killpg(proc.pid,signal.SIGTERM)
     except ProcessLookupError:pass
     try:proc.wait(timeout=10)
     except subprocess.TimeoutExpired:os.killpg(proc.pid,signal.SIGKILL);proc.wait()
     time.sleep(1)
if __name__=='__main__':
 p=argparse.ArgumentParser()
 for k in ('baseline','bridge','final','wrangler','output'):p.add_argument('--'+k,type=P,required=True)
 p.add_argument('--port',type=int,default=19076);main(p.parse_args())
