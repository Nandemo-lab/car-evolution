"""Compose the five-route task-led review from the locked prototype + a fresh Vite app build.
Never deploy. Previous review directories stay byte-for-byte intact.
"""
from pathlib import Path
from lxml import html
import hashlib,importlib.util,os,re,shutil,sys
HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[3]
def load(name):
    s=importlib.util.spec_from_file_location(name,HERE/(name+'.py'))
    m=importlib.util.module_from_spec(s);s.loader.exec_module(m);return m
def write(p,s):
    p.unlink(missing_ok=True);p.write_text(s,encoding='utf-8')
def same(a,b):
    return hashlib.sha256(a.read_bytes()).digest()==hashlib.sha256(b.read_bytes()).digest()
def copy_safe(a,b):
    if b.exists():
        if same(a,b):return
        # Hashed Vite asset names must never have different bytes.
        raise ValueError(f'Unexpected asset collision {b.name}')
    b.parent.mkdir(parents=True,exist_ok=True);os.link(a,b)
def tags(s):
    return [m.group(0) for m in re.finditer(r'<script\b[^>]*src=["\']/assets/[^"\']+["\'][^>]*>\s*</script>|<link\b[^>]*href=["\']/assets/[^"\']+["\'][^>]*>',s,flags=re.I)]
def attach(s,name,typ):
    index='</head>' if typ=='css' else '</body>'
    tag=f'<link rel="stylesheet" href="/{name}">' if typ=='css' else f'<script defer src="/{name}"></script>'
    if s.count(index)!=1:raise ValueError('head/body boundary changed')
    if tag in s:raise ValueError('Duplicate review file')
    return s.replace(index,tag+index,1)
def main():
    if len(sys.argv)!=4:raise SystemExit('usage: apply.py prior_locked fresh_vite_raw new_candidate')
    source,raw,target=map(lambda x:Path(x).resolve(),sys.argv[1:])
    if source==target or raw==target or target.exists():raise SystemExit('New private directory required')
    if not (source/'cv-breakthrough-purchase.css').is_file():raise ValueError('Locked prior candidate required')
    if not (raw/'choose-two-vehicles.html').is_file():raise ValueError('Fresh Vite app build required')
    shutil.copytree(source,target,copy_function=os.link)
    for p in (raw/'assets').rglob('*'):
        if p.is_file():copy_safe(p,target/p.relative_to(raw))
    p=target/'choose-two-vehicles.html'
    s=p.read_text();fresh=(raw/'choose-two-vehicles.html').read_text()
    new=tags(fresh);old=tags(s)
    if not new or not old or not any('choose-two-vehicles-' in a and '.js' in a for a in new):raise ValueError('Missing generated entry')
    for t in old:
        if s.count(t)!=1:raise ValueError('generated asset appears more than once')
    first=old[0];marker='<!--cv-journey-vite-entry-->'
    s=s.replace(first,marker,1)
    for t in old[1:]:s=s.replace(t,'',1)
    s=s.replace(marker,''.join(new),1)
    purchase=load('purchase')
    s=purchase.transform(s)
    s=attach(s,'cv-journey-purchase.css','css')
    write(p,s)
    # Copy the new overlay only; never write through hardlinks into a fixed review.
    for file,name in [(ROOT/'scripts/carvista-r14/purchase/purchase.js','cv14-purchase.js'),(HERE/'purchase.css','cv-journey-purchase.css'),(HERE/'editorial.css','cv-journey-editorial.css')]:
        dest=target/name;dest.unlink(missing_ok=True);shutil.copyfile(file,dest)
    ed=load('editorial')
    has_js=(HERE/'editorial.js').exists()
    if has_js:shutil.copyfile(HERE/'editorial.js',target/'cv-journey-editorial.js')
    for route,kind in [('index.html','home'),('cars/voxy.html','vehicle'),('cars/n-box.html','vehicle'),('voxy90-serena-c28-family-compare.html','article')]:
        p=target/route;s=ed.transform(p.read_text(),kind)
        s=attach(s,'cv-journey-editorial.css','css')
        if has_js:s=attach(s,'cv-journey-editorial.js','js')
        write(p,s)
    print('Review only:',target)
if __name__=='__main__':main()
