#!/usr/bin/env python3
"""Restore only immutable approved C reference HTML for offline image inspection.
Never deploy this partial archive. Reference assets must also match independent pins.
"""
import argparse, hashlib, io, json, pathlib, tarfile
ARCHIVE_SHA='a856ec0f6458254da70ac5e5f51a87c171795085528683604dcc74240c9dc1e7'
HTTP_SHA='232ab5a1c5f3fcdea27908b0a4f840d673869fa6060c4fc85e01cad80a33addd'
VISIBILITY_SHA='d1e0fb5cb6769a7b0c4390dd59d804624872199e83ae6b1779fb89baa95a909e'
def sha(b):return hashlib.sha256(b).hexdigest()
def require(ok,msg):
 if not ok:raise ValueError(msg)
def restore(archive,http,output):
 raw=archive.read_bytes();require(sha(raw)==ARCHIVE_SHA,'archive hash mismatch')
 lock=http.read_bytes();require(sha(lock)==HTTP_SHA,'HTTP lock hash mismatch')
 expected={('index.html' if path=='/' else path.lstrip('/')):{row['rawSha256'],row['sha256']} for path,row in json.loads(lock)['entries'].items() if row['kind']=='html'}
 expected['phase-n-visibility.js']={VISIBILITY_SHA};require(len(expected)==45,'wrong expected archive inventory')
 require(not output.exists(),'fresh output directory required')
 values={}
 with tarfile.open(fileobj=io.BytesIO(raw),mode='r:xz') as tar:
  for item in tar:
   require(item.isfile() and item.name in expected and item.name not in values,'unapproved archive entry')
   value=tar.extractfile(item).read();require(sha(value) in expected[item.name],'reference hash mismatch '+item.name)
   values[item.name]=value
 require(set(values)==set(expected),'archive incomplete')
 for name,value in values.items():
  f=output/name;f.parent.mkdir(parents=True,exist_ok=True);f.write_bytes(value)
 return {'pass':True,'files':len(values),'releaseAllowed':False,'archiveSha256':ARCHIVE_SHA}
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('archive',type=pathlib.Path);p.add_argument('http',type=pathlib.Path);p.add_argument('output',type=pathlib.Path);a=p.parse_args();print(json.dumps(restore(a.archive,a.http,a.output)))
