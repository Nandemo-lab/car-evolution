#!/usr/bin/env python3
"""Exact release artifact preservation against the HERITAGE v5 pinned payload."""
import argparse,hashlib,json,re,gzip,collections
from pathlib import Path
from urllib.parse import urlsplit
import xml.etree.ElementTree as ET
p=argparse.ArgumentParser();p.add_argument('base',type=Path);p.add_argument('new',type=Path);p.add_argument('report',type=Path);a=p.parse_args()
root=Path(__file__).resolve().parents[1]
paths=json.loads((root/'docs/operations/ux-20261222-public-paths.json').read_text())
locks={x['path'] for x in json.loads((root/'docs/operations/seo-growth-27-lock-review-20261220.json').read_text())['lockReview']}
def canonical_paths(root):return {urlsplit(n.text).path for n in ET.parse(root/'sitemap.xml').iter() if n.tag.endswith('loc')}
def sha(b):return hashlib.sha256(b).hexdigest()
def local(r):return r.strip('/') or 'index.html'
def body(s):return re.sub(rb'<style data-cv-ux-style="20261222">.*?</style>',b'',s,flags=re.S)
def script(s,name):return re.sub(rb'<script '+name+rb'>.*?</script>',b'',s,flags=re.S)
def asset(s,ext):
 m=re.search(rb'/assets/main-[\w-]+\.'+ext,s)
 return m[0].decode().lstrip('/') if m else None
err=[];changed=[];metrics=collections.Counter();kind=collections.Counter()
if canonical_paths(a.base)!=canonical_paths(a.new) or canonical_paths(a.base)!=set(paths):err.append('public path drift')
x=(a.base/'index.html').read_bytes();y=(a.new/'index.html').read_bytes()
excA={asset(x,b'css'),asset(x,b'js')};excB={asset(y,b'css'),asset(y,b'js')}
for r in paths:
 z=(a.base/local(r)).read_bytes();w=(a.new/local(r)).read_bytes()
 if z!=w:changed.append(r)
 if r in locks:
  if z!=w:err.append('locked html changed '+r)
  continue
 for label,b in [('base',z),('new',w)]:
  metrics[label+'_html']+=len(b);metrics[label+'_gzip']+=len(gzip.compress(b,mtime=0));metrics[label+'_css']+=sum(map(len,re.findall(rb'<style data-cv-ux-style="20261222">(.*?)</style>',b,re.S)))
 bz,bw=body(z),body(w)
 if r=='/':
  if bw.count(b'<script data-cv-heritage-gallery>')!=1:err.append('missing gallery runtime')
  bw=script(bw,b'data-cv-heritage-gallery')
  for ext in (b'js',b'css'):
   az,aw=asset(bz,ext),asset(bw,ext)
   if not az or not aw:err.append('home asset missing');continue
   if ext==b'js' and (a.base/az).read_bytes()!=(a.new/aw).read_bytes():err.append('home calculation/search JS changed')
   bz=bz.replace(az.encode(),b'HOME'+ext);bw=bw.replace(aw.encode(),b'HOME'+ext)
 if b'data-cv-ux="vehicle"' in w:
  if bz.count(b'<script data-cv-ux-vehicle-runtime>')!=1 or bw.count(b'<script data-cv-ux-vehicle-runtime>')!=1:err.append('vehicle runtime mismatch '+r)
  bz=script(bz,b'data-cv-ux-vehicle-runtime');bw=script(bw,b'data-cv-ux-vehicle-runtime')
  if b'data-cv-vehicle-pending' in bw:
   if bw.count(b'<script data-cv-vehicle-pending>')!=1:err.append('vehicle pending marker mismatch '+r)
   bw=script(bw,b'data-cv-vehicle-pending')
   bw=bw.replace(b'<p class="cv-vehicle-load-status" role="status">'+ '車種情報を読み込み中…'.encode()+b'</p>',b'',1)
   bw=re.sub(rb'(id="hero-eyebrow">)<a href="/" aria-label="[^"]+">[^<]*</a>(</p>)',rb'\1\2',bw,count=1)
   bw=re.sub(rb'(id="tagline">)[^<]*(</p>)',rb'\1\2',bw,count=1)
   m=re.search(rb'<img[^>]*id="hero-image"[^>]* src="([^"]+)" data-cv-initial-hero>',bw)
   if m:
    if not re.search(rb'<link[^>]*href="'+re.escape(m[1])+rb'"[^>]*data-cv-runtime-hero',w):err.append('unapproved initial hero '+r)
    bw=bw.replace(b' src="'+m[1]+b'" data-cv-initial-hero>',b' />' if b'id="hero-image" alt="" />' in bz else b'>',1)
 if b'data-cv-ux="calculator"' in w or b'data-cv-ux="comparison"' in w:
  if bw.count(b'<script data-cv-direct-navigation>')!=1:err.append('direct navigation runtime mismatch '+r)
  bw=script(bw,b'data-cv-direct-navigation')
 if bz!=bw:err.append('unapproved non-style HTML or logic drift '+r)
 k=re.search(rb'<main data-cv-ux="([^"]+)"',w)
 if k:kind[k[1].decode()]+=1
def files(root):return {str(x.relative_to(root)):x for x in root.rglob('*') if x.is_file()}
aa,bb=files(a.base),files(a.new)
for n in set(aa)|set(bb):
 if n in {local(r) for r in paths} or n in excA|excB or n=='phase-n-release-manifest.json':continue
 if n not in aa or n not in bb or sha(aa[n].read_bytes())!=sha(bb[n].read_bytes()):err.append('support/shared asset drift '+n)
if len(changed)!=991:err.append('expected all and only 991 unlocked routes to change')
result={'pass':not err,'public':len(paths),'changed':len(changed),'locked_unchanged':len(locks)-sum(r in locks for r in changed),'shared_assets_preserved_except_home_css':not any('asset drift' in x for x in err),'metrics':dict(metrics),'kinds':dict(kind),'errors':err}
a.report.write_text(json.dumps(result,ensure_ascii=False,indent=2));print(json.dumps(result,ensure_ascii=False))
if err:raise SystemExit(1)
