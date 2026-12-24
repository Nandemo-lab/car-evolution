"""Compose a new, private representative stage from the formal-source journey stage.
The selected design restructures native components rather than replacing their
functionality. No production or main changes, no release/approval bypass.
"""
from pathlib import Path
import importlib.util,os,re,shutil,sys
HERE=Path(__file__).resolve().parent
ROUTES=[('index.html','home'),('choose-two-vehicles.html','purchase'),('cars/voxy.html','vehicle'),('cars/n-box.html','vehicle'),('voxy90-serena-c28-family-compare.html','article')]
def load(kind,folder):
    p=folder/(kind+'.py');spec=importlib.util.spec_from_file_location('cv_rebuild_'+kind,p)
    m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m);return m
def add(s,name,kind):
    end='</head>' if kind=='css' else '</body>'
    tag=f'<link rel="stylesheet" href="/{name}">' if kind=='css' else f'<script defer src="/{name}"></script>'
    if s.count(end)!=1 or tag in s:raise ValueError('Invalid boundaries or duplicate style')
    return s.replace(end,tag+end,1)
def main():
    if len(sys.argv)!=5:raise SystemExit('usage: apply.py FORMAL_JOURNEY NEW_STAGE a|b two|five')
    source,target=map(lambda x:Path(x).resolve(),sys.argv[1:3])
    variant,scope=sys.argv[3:]
    if variant not in ('a','b') or scope not in ('two','five'):raise SystemExit('Invalid variant/scope')
    if target.exists() or source==target:raise SystemExit('New private stage required')
    if not (source/'cv-journey-purchase.css').exists():raise ValueError('Expected functional journey source')
    shutil.copytree(source,target,copy_function=os.link)
    for route,kind in ROUTES[:2 if scope=='two' else 5]:
        folder=HERE/(variant if kind in ('home','purchase') else 'final')
        p=target/route;s=load(kind,folder).transform(p.read_text(encoding='utf-8'))
        for ext in ('css','js'):
            f=folder/(kind+'.'+ext)
            if f.exists():
                name='cv-rebuild-'+variant+'-'+kind+'.'+ext;dest=target/name
                if not dest.exists():shutil.copyfile(f,dest)
                s=add(s,name,ext)
        p.unlink();p.write_text(s,encoding='utf-8')
    if scope=='five':
        # Retire the previous compact horizontal thumbnail layout, rather than
        # fighting its more-specific !important rules with additional overrides.
        legacy=target/'cv-competition-follow-vehicle.css'
        source_css=legacy.read_text(encoding='utf-8')
        pattern=r'(?m)^\s*body\[data-cv-representative="vehicle"\] #car-page\[data-cv-representative-ready="true"\] \.cv-rep-filmstrip[^{}]*\{[^{}]*\}'
        cleaned,count=re.subn(pattern,'',source_css)
        if count!=7:raise ValueError(f'Unexpected legacy generation layout: {count} rules')
        legacy.unlink();legacy.write_text(cleaned,encoding='utf-8')
    print('New review-only stage:',target)
if __name__=='__main__':main()
