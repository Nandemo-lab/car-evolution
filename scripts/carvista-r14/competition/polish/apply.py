"""Compose a fixed representative review from journey-release-review.
Does not write back into the reviewed stage, change image assets, or deploy.
"""
from pathlib import Path
import importlib.util, os, shutil, sys
HERE = Path(__file__).resolve().parent
ROUTES = [('index.html','home'),('cars/voxy.html','vehicle'),('cars/n-box.html','vehicle'),
          ('choose-two-vehicles.html','purchase'),('voxy90-serena-c28-family-compare.html','article')]
def load(kind):
    spec=importlib.util.spec_from_file_location(kind,HERE/(kind+'.py'))
    mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod)
    return mod
def attach(s,name,suffix):
    end='</head>' if suffix=='css' else '</body>'
    tag=(f'<link rel="stylesheet" href="/{name}">' if suffix=='css' else
         f'<script defer src="/{name}"></script>')
    if s.count(end)!=1 or tag in s:raise ValueError('Invalid boundaries or duplicate overlay')
    return s.replace(end,tag+end,1)
def main():
    if len(sys.argv)!=3:raise SystemExit('usage: apply.py JOURNEY_RELEASE_REVIEW NEW_CANDIDATE')
    src,dst=map(lambda s:Path(s).resolve(),sys.argv[1:])
    if src==dst or dst.exists():raise SystemExit('New, private directory required')
    if not (src/'cv-journey-purchase.css').exists():raise SystemExit('Expected journey candidate')
    mods={k:load(k) for k in {k for _,k in ROUTES}}
    shutil.copytree(src,dst,copy_function=os.link)
    for p in sorted(HERE.glob('*.css'))+sorted(HERE.glob('*.js')):
        out=dst/('cv-polish-'+p.name)
        if out.exists():raise ValueError('Overlay already exists')
        shutil.copyfile(p,out)
    for route,kind in ROUTES:
        p=dst/route;s=mods[kind].transform(p.read_text(encoding='utf-8'))
        for name in ['shared.css',kind+'.css',kind+'.js']:
            if (HERE/name).exists():
                s=attach(s,'cv-polish-'+name,name.rsplit('.',1)[-1])
        p.unlink();p.write_text(s,encoding='utf-8')
    print('Review candidate:',dst)
if __name__=='__main__':main()
