#!/usr/bin/env python3
"""Rehydrate the independent approved snapshot and rollback packages from private archives."""
import argparse,hashlib,gzip,json,shutil,tarfile,pathlib
P=pathlib.Path
def sha(p):
 with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
def req(b,m):
 if not b:raise SystemExit('HOLD: '+m)
def unpack(p,d):
 d.mkdir()
 with tarfile.open(p,'r:gz') as t:
  members=t.getmembers()
  seen=set()
  for x in members:
   req((x.isfile() or x.isdir() or x.islnk()) and not P(x.name).is_absolute() and '..' not in P(x.name).parts and x.name not in seen,'unsafe archive')
   if x.islnk():req(not P(x.linkname).is_absolute() and '..' not in P(x.linkname).parts and x.linkname in seen,'unsafe hardlink')
   seen.add(x.name)
  t.extractall(d,members=members,filter='data')
def main(a):
 for path,digest in [(a.payload,'03baa4f1c0c2daebee67a21402a1c5b56760147f2224e3bb59cde14bbfdb3129'),(a.reference,'25763015fa4663371808e6b5ed4d258368e5c15f778c0f4a2f26ba2b3137a471'),(a.manifest,'22b13a52a3419f33e68f24c5cdf41a90e6b77f6129f15e67824cf9dfb2afc855')]:
  req(sha(path)==digest,'private input hash mismatch '+path.name)
 req(not a.out.exists(),'new restore directory required');a.out.mkdir()
 unpack(a.payload,a.out/'composed');unpack(a.reference,a.out/'reference')
 r=a.out/'composed';c=a.out/'C';c.mkdir();rows=json.loads(gzip.decompress((r/'baseline-inventory.json.gz').read_bytes()))
 req(len(rows)==1686 and len({x[0] for x in rows})==1686,'C inventory')
 for name,size,digest in rows:
  req(not P(name).is_absolute() and '..' not in P(name).parts,'unsafe inventory')
  p=r/'bridge'/name;req(p.stat().st_size==size and sha(p)==digest,'C byte mismatch '+name)
  q=c/name;q.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(p,q)
 s=a.out/'stage';s.mkdir();shutil.copyfile(a.manifest,s/'phase-n-release-manifest.json')
 print('private restore complete: C=1686, bridge/final archives, approved reference; no writes to Cloudflare')
if __name__=='__main__':
 p=argparse.ArgumentParser()
 for k in ('payload','reference','manifest','out'):p.add_argument('--'+k,type=P,required=True)
 main(p.parse_args())
