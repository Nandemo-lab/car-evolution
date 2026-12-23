#!/usr/bin/env python3
"""Compare the exact baseline and D release artifacts; no network or ad execution."""
import argparse, collections, gzip, hashlib, json, re
from pathlib import Path
from urllib.parse import urlsplit
import xml.etree.ElementTree as ET
ROOT=Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser()
p.add_argument('baseline',type=Path);p.add_argument('candidate',type=Path)
p.add_argument('--staged',action='store_true');p.add_argument('--output',type=Path)
args=p.parse_args()
before,after=args.baseline,args.candidate
paths=json.loads((ROOT/'docs/operations/ux-20261222-public-paths.json').read_text())
locks={i['path'] for i in json.loads((ROOT/'docs/operations/seo-growth-27-lock-review-20261220.json').read_text())['lockReview']}
def local(route):return route.lstrip('/') or 'index.html'
def sha(b):return hashlib.sha256(b).hexdigest()
def sitemap(root):return {urlsplit(i.text).path for i in ET.parse(root/'sitemap.xml').iter() if i.tag.endswith('loc')}
def content(b):return re.sub(rb'<style data-cv-ux-style="20261222">.*?</style>',b'',b,flags=re.S)
def css(b):return b''.join(re.findall(rb'<style data-cv-ux-style="20261222">(.*?)</style>',b,flags=re.S))
def collect(root):return {str(f.relative_to(root)):f for f in root.rglob('*') if f.is_file()}
def alias(b,ext):
 m=re.search(rb'/assets/main-[\w-]+\.'+ext,b)
 return m.group(0).decode().lstrip('/') if m else None
errors=[]; kinds=collections.Counter(); changed=[]; held=sitemap(before)-set(paths)
if len(paths)!=1018 or len(locks)!=27 or sitemap(before)!=sitemap(after):errors.append('route count or sitemap drift')
if args.staged and sitemap(after)!=set(paths):errors.append('staged sitemap mismatch')
if not args.staged and len(held)!=25:errors.append('raw held count mismatch')
metrics=collections.Counter(); locks_changed=[]
for route in paths:
 rel=local(route);a=(before/rel).read_bytes();b=(after/rel).read_bytes()
 if a!=b:changed.append(route)
 if route in locks:
  if a!=b:locks_changed.append(route)
  continue
 if a==b:errors.append(f'missing D design {route}')
 aa,bb=content(a),content(b)
 if route=='/':
  scripts=re.findall(rb'<script data-cv-heritage-filter>.*?</script>',bb,re.S)
  if len(scripts)!=1:errors.append('home filter scroll helper not unique')
  else:bb=bb.replace(scripts[0],b'',1)
  for ext in (b'js',b'css'):
   x,y=alias(aa,ext),alias(bb,ext)
   if not x or not y:errors.append('home asset alias missing');continue
   if ext==b'js' and (before/x).read_bytes()!=(after/y).read_bytes():errors.append('home JS changed')
   aa=aa.replace(x.encode(),b'HOME_ASSET_'+ext);bb=bb.replace(y.encode(),b'HOME_ASSET_'+ext)
 if route=='/choose-two-vehicles.html':
  scripts=re.findall(rb'<script data-cv-heritage-select>.*?</script>',bb,re.S)
  if len(scripts)!=1:errors.append('comparison selection readout not unique')
  else:bb=bb.replace(scripts[0],b'',1)
 if aa!=bb:errors.append(f'non-style HTML changed: {route}')
 kinds.update(x.decode() for x in re.findall(rb'<main data-cv-ux="(\w+)"',b))
 for label,data in [('before',a),('after',b)]:
  metrics[label+'_html_bytes']+=len(data)
  metrics[label+'_gzip_bytes']+=len(gzip.compress(data,mtime=0))
  metrics[label+'_inline_css_bytes']+=len(css(data))
if locks_changed:errors.append('locked HTML changed: '+','.join(locks_changed))
if len(changed)!=991:errors.append('wrong eligible change count')
for v in held:
 if (before/local(v)).read_bytes()!=(after/local(v)).read_bytes():errors.append('held HTML changed: '+v)
a_files,b_files=collect(before),collect(after)
home_a=(before/'index.html').read_bytes();home_b=(after/'index.html').read_bytes()
exclude_a={alias(home_a,b'js'),alias(home_a,b'css')};exclude_b={alias(home_b,b'js'),alias(home_b,b'css')}
# All JS, images, fonts, manifests, robots, redirects and other shared assets
# must be byte-identical. Only home stylesheet and equivalent JS alias differ.
for name in set(a_files)|set(b_files):
 if name.endswith('.html') or name in exclude_a or name in exclude_b or name=='phase-n-release-manifest.json':continue
 if name not in a_files or name not in b_files or sha(a_files[name].read_bytes())!=sha(b_files[name].read_bytes()):errors.append('shared asset changed: '+name)
# Include support HTML and 25 held raw candidates in exact non-style checks.
for name in set(a_files)|set(b_files):
 if name.endswith('.html') and name not in {local(v) for v in paths}:
  if name not in a_files or name not in b_files or a_files[name].read_bytes()!=b_files[name].read_bytes():errors.append('support or held changed: '+name)
report={'status':'PASS' if not errors else 'FAIL','published_routes':len(paths),'changed_routes':len(changed),'locked_html_unchanged':len(locks)-len(locks_changed),'raw_held_routes':len(held),'kinds':dict(kinds),'metrics':dict(metrics),'errors':errors}
if args.output:args.output.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(report,ensure_ascii=False,indent=2))
if errors:raise SystemExit(1)
