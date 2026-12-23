#!/usr/bin/env python3
"""DRAFT: bounded, read-only transition preflight. No deployment or cache purge.
Requires the independently fixed and rebuilt inventories for both releases.
The existing full live-check.py and proof.py remain mandatory after this check.
"""
import argparse, concurrent.futures, importlib.util, json, pathlib, time
HERE=pathlib.Path(__file__).resolve().parent
spec=importlib.util.spec_from_file_location('live_check',HERE/'live-check.py')
live=importlib.util.module_from_spec(spec);spec.loader.exec_module(live)
EXCLUDED={'404.html','_headers','_redirects'}
def public_path(name):
 return '/' if name=='index.html' else '/'+name
def changed_paths(target,previous):
 names=(set(target)|set(previous))-EXCLUDED
 result=sorted(n for n in names if target.get(n)!=previous.get(n))
 live.must(len(result)==85,'unexpected transition paths')
 live.must(sum(n.startswith('cars/') and n.endswith('.html') for n in result)==43,'unexpected changed HTML')
 live.must(sum(n.startswith('images/hero-studio-20261223/') and n.endswith('.webp') for n in result)==42,'unexpected changed assets')
 return result
def expected(inv,name):
 return (200,*inv[name]) if name in inv else (404,*inv['404.html'])
def classify_observed(name,status,length,digest,header_ok,target,previous):
 observed=(status,length,digest)
 if not header_ok:return 'unknown'
 if observed==expected(target,name):return 'target'
 if observed==expected(previous,name):return 'previous'
 return 'unknown'
def check(name,target,previous):
 path=public_path(name)
 try:
  status,headers,raw=live.http(live.CANON,path)
  html=name.endswith('.html') or status==404
  # For old-version 404 responses on new asset URLs, require exactly the same
  # known edge beacon and exact official 404 body; don't treat arbitrary 404s as safe.
  body=live.strip_verified_edge_beacon(raw) if html else raw
  header_ok=not html or (headers.get('x-content-type-options')=='nosniff' and headers.get('x-frame-options')=='DENY' and 'content-security-policy-report-only' in headers)
  verdict=classify_observed(name,status,len(body),live.sha(body),header_ok,target,previous)
  return {'path':path,'status':status,'bytes':len(body),'sha256':live.sha(body),'rawSha256':live.sha(raw),'headersOK':header_ok,'cfCacheStatus':headers.get('cf-cache-status'),'cfRay':headers.get('cf-ray'),'verdict':verdict}
 except Exception as err:return {'path':path,'verdict':'unknown','error':str(err)[:300]}
def converge(target,previous,probe,record,wait=time.sleep,clock=time.monotonic,deadline_seconds=240):
 names=changed_paths(target,previous)
 end=clock()+deadline_seconds
 consecutive=0
 attempt=0
 while clock()<end:
  attempt+=1
  with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
   rows=list(pool.map(lambda n:probe(n,target,previous),names))
  counts={v:sum(r['verdict']==v for r in rows) for v in ('target','previous','unknown')}
  record({'attempt':attempt,'counts':counts,'rows':rows})
  live.must(not counts['unknown'],'unrecognized response, header, status or transport error; stop, do not wait through it')
  consecutive=consecutive+1 if counts['target']==len(names) else 0
  if consecutive==2 and clock()<end:return attempt
  if clock()>=end:break
  wait(min(15,max(0,end-clock())))
 raise ValueError('transition did not prove two consecutive exact-target scans before the deadline')
def main():
 p=argparse.ArgumentParser()
 p.add_argument('--target',type=pathlib.Path,required=True)
 p.add_argument('--previous',type=pathlib.Path,required=True)
 p.add_argument('--mode',choices=['candidate','baseline'],required=True)
 p.add_argument('--output',type=pathlib.Path,required=True)
 a=p.parse_args()
 target=live.load_inventory(a.target,a.mode)
 previous=live.load_inventory(a.previous,'baseline' if a.mode=='candidate' else 'candidate')
 a.output.parent.mkdir(parents=True,exist_ok=True)
 # Exclusive creation: preserve evidence if the workflow is attempted again.
 with a.output.open('x') as f:
  def record(row):
   f.write(json.dumps(row,separators=(',',':'))+'\n');f.flush()
   print('transition',row['attempt'],row['counts'],flush=True)
  attempts=converge(target,previous,check,record)
  print('Transition preflight completed; full exact HTTP, browser, ads, GA and hero checks remain required.',attempts,flush=True)
if __name__=='__main__':main()
