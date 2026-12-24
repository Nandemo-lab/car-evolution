#!/usr/bin/env python3
"""Generate local-only C visual design alternative from fixed representative preview. No publishing."""
from pathlib import Path
import shutil,sys,os
here=Path(__file__).resolve().parent
root=here.parents[3]
src=Path(sys.argv[1]) if len(sys.argv)>1 else root/'.representative-preview/site-followup'
dst=Path(sys.argv[2]) if len(sys.argv)>2 else root/'.representative-preview/competition-c'
if dst.resolve()==src.resolve(): raise SystemExit("source and destination must differ")
if dst.exists(): raise SystemExit('Use a fresh isolated output directory')
shutil.copytree(src,dst,copy_function=os.link)
for f in ['index.html','choose-two-vehicles.html']:
    p=dst/f
    s=p.read_text().replace('</head>','<link rel="stylesheet" href="/cv-competition-c.css"></head>',1)
    if f=='choose-two-vehicles.html':
        s=s.replace('<h1>車種・グレード比較と保有費シミュレーター</h1>','<h1><span>車種・グレード比較と</span><wbr><span>保有費シミュレーター</span></h1>',1)
    tmp=p.with_suffix('.tmp')
    tmp.write_text(s);tmp.replace(p)
shutil.copyfile(here/'design.css',dst/'cv-competition-c.css')
print(dst)
