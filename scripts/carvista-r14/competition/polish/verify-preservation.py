"""Fast regression of the five-route candidate and the fixed approved studio assets.
Not a replacement for the final full-stage studio/SEO/real browser release gates.
"""
import sys,json,hashlib
from collections import Counter
from pathlib import Path
from lxml import html
ROUTES=['index.html','cars/voxy.html','cars/n-box.html','choose-two-vehicles.html','voxy90-serena-c28-family-compare.html']
before,after,floor=map(Path,sys.argv[1:])
def counter(doc,expr):return Counter(doc.xpath(expr))
def metas(d):return Counter(tuple(sorted(x.attrib.items())) for x in d.xpath('//head/meta|//head/link[@rel="canonical"]'))
def fields(d):return Counter((e.tag,e.get('name'),e.get('id'),e.get('type'),e.get('value')) for e in d.xpath('//input|//select|//textarea'))
def structured(d):return Counter(x.text_content().strip() for x in d.xpath('//script[@type="application/ld+json"]'))
rows=[]
for route in ROUTES:
    a,b=[html.parse(str(x/route)) for x in (before,after)]
    lost={}
    for label,expr in [('links','//a[@href]/@href'),('images','//img[@src]/@src'),('picture_sources','//source[@srcset]/@srcset'),('image_srcsets','//img[@srcset]/@srcset')]:
        diff=counter(a,expr)-counter(b,expr)
        if diff:lost[label]=dict(diff)
    if metas(a)!=metas(b):lost['meta']='changed'
    if a.findtext('.//title')!=b.findtext('.//title'):lost['title']='changed'
    if fields(a)-fields(b):lost['form-fields']=str(fields(a)-fields(b))
    if structured(a)!=structured(b):lost['structured-data']='changed'
    rows.append({'route':route,'missing_or_changed':lost})
data=json.loads(floor.read_text())
assets={v[p]:v[h] for v in data['vehicles'].values() for p,h in [('image','sha256'),('originalImage','originalSha256')]}
bad=[]
for url,digest in assets.items():
    p=after/url.lstrip('/')
    if not p.is_file() or hashlib.sha256(p.read_bytes()).hexdigest()!=digest:bad.append(url)
print(json.dumps({'routes':rows,'studio_assets':len(assets),'asset_mismatches':bad,'pass':not bad and all(not x['missing_or_changed'] for x in rows)},ensure_ascii=False,indent=2))
sys.exit(1 if bad or any(x['missing_or_changed'] for x in rows) else 0)
