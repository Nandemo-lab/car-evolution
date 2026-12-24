#!/usr/bin/env python3
"""A: editorial exhibition. Isolated, no source data or production writes."""
import shutil,sys,re
from pathlib import Path
from lxml import html
here=Path(__file__).resolve().parent
root=here.parents[3]
src=Path(sys.argv[1]) if len(sys.argv)>1 else root/'.representative-preview/site-followup'
dest=Path(sys.argv[2]) if len(sys.argv)>2 else root/'.representative-preview/competition-a'
assert src.resolve()!=dest.resolve()
if dest.exists(): raise SystemExit('Use a fresh isolated output directory')
shutil.copytree(src,dest,copy_function=__import__('os').link)
for route in ('index.html','choose-two-vehicles.html'):
 p=dest/route;s=p.read_text()
 s=re.sub(r'(<body\b[^>]*)(>)',r'\1 data-cv-competition-a="true"\2',s,count=1)
 if route=='index.html':
    # Re-source only the gallery/order, preserving every existing DOM control, destination, image.
    first=s.index('<div class="cv14-hero-layout">');end=s.index('<div class="cv14-searchbox',first)
    fragment=html.fragments_fromstring(s[first:end])[0]
    exhibit=fragment.xpath('.//div[@class="cv14-exhibit"]')[0]
    rail=exhibit.xpath('.//div[@class="cv5-exhibit-rail"]')[0]
    controls=rail.xpath('./div[@class="cv14-exhibit-controls"]')[0]
    pair=exhibit.xpath('./div[@class="cv14-exhibit-pair"]')[0]
    pair.addnext(controls)
    s=s[:first]+html.tostring(fragment,encoding='unicode')+s[end:]
 if route=='choose-two-vehicles.html':
    s=s.replace('車種・グレード比較と保有費シミュレーター</h1>','<span>車種・グレード比較と</span><span>保有費シミュレーター</span></h1>',1)
 s=s.replace('</head>','<link rel="stylesheet" href="/cv-competition-a.css"></head>',1)
 p.unlink();p.write_text(s)
shutil.copyfile(here/'editorial.css',dest/'cv-competition-a.css')
print(dest)
