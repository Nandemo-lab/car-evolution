#!/usr/bin/env python3
"""Opt-in, local-only CarVista layout build. Never deploys or changes source data.
Usage: python3 build.py --base dist --output dist-r14 --report evidence.json [--review-locked]
Default: the exact 27 SEO protected HTML pages stay byte-identical to supplied baseline.
Review-only flag permits isolated visual trials; it is NEVER a release candidate.
"""
from pathlib import Path
from lxml import html
from urllib.parse import urlparse
import argparse, hashlib, json, os, re, shutil, sys, importlib.util
HERE=Path(__file__).resolve().parent
def load(name,file):
    spec=importlib.util.spec_from_file_location(name,HERE/file);m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m);return m
def sha(b):return hashlib.sha256(b).hexdigest()
def replace_file(path,data):
    tmp=path.with_name(path.name+'.r14-tmp')
    tmp.write_bytes(data);tmp.replace(path)
def copy(p,q):
    try:os.link(p,q)
    except OSError:shutil.copy2(p,q)
LOCKS={'/cars/alphard.html','/cars/cr-v.html','/cars/crosstrek.html','/cars/cx-5.html','/cars/delica-d5.html','/cars/delica-mini.html','/cars/esquire.html','/cars/harrier.html','/cars/hustler.html','/cars/legacy.html','/cars/levorg.html','/cars/n-box.html','/cars/prius.html','/cars/raize.html','/cars/roox.html','/cars/serena.html','/cars/sienta.html','/cars/solio.html','/cars/spacia.html','/cars/stepwgn.html','/cars/vellfire.html','/cars/vezel.html','/cars/wagon-r-smile.html','/jimny-sierra-vs-nomade.html','/prius-50-vs-60.html','/rav4-50-vs-60.html','/voxy-90-gas-vs-hybrid-choice.html'}
def main():
    ap=argparse.ArgumentParser();ap.add_argument('--base',required=True);ap.add_argument('--output',required=True);ap.add_argument('--report',required=True);ap.add_argument('--public-sitemap',required=True);ap.add_argument('--review-locked',action='store_true');a=ap.parse_args()
    base=Path(a.base).resolve();out=Path(a.output).resolve()
    if out.exists() or base==out or base in out.parents:raise SystemExit('Refusing overwrite or recursive build')
    if not (base/'sitemap.xml').is_file() or not (base/'index.html').is_file():raise SystemExit('Missing built site')
    # Restrict to actual public sitemap: held/unpublished and utility files unchanged.
    urls=re.findall(r'<loc>\s*(.*?)\s*</loc>',(base/'sitemap.xml').read_text())
    source={urlparse(u).path for u in urls}
    sitemap=Path(a.public_sitemap).read_bytes()
    if sha(sitemap)!='c8cb92d652b4018b61e7389cafb0dec648e037d19727a39affbd66e4bcd24f48':raise SystemExit('Incorrect official V17 sitemap')
    public={urlparse(u).path for u in re.findall(r'<loc>\s*(.*?)\s*</loc>',sitemap.decode())}
    if len(source)!=1043 or len(public)!=1018 or not public<=source or len(source-public)!=25 or not LOCKS<=public:raise SystemExit('Unexpected public route contract, missing lock(s)')
    shutil.copytree(base,out,copy_function=copy)
    h=load('home_transform','home/transform.py'); e=load('editorial_transform','editorial/transform.py')
    for src,dst in [('home/cv-r14-home.css','cv-r14-home.css'),('home/cv-r14-home.js','cv-r14-home.js'),('editorial/editorial.css','cv14-editorial.css'),('purchase/purchase.css','cv14-purchase.css'),('purchase/purchase.js','cv14-purchase.js'),('purchase/cash-results.js','cv14-cash-results.js'),('common.css','cv14-common.css')]:
        replace_file(out/dst,(HERE/src).read_bytes())
    records=[]
    for route in sorted(public):
        rel=route.lstrip('/') or 'index.html';f=out/rel
        if not f.is_file():raise SystemExit('Missing '+route)
        origin=f.read_bytes();s=origin.decode();record={'path':route,'before':sha(origin)}
        if route in LOCKS and not a.review_locked:
            records.append({**record,'status':'SEO-protected-byte-identical','after':record['before']});continue
        if route=='/':
            s=h.transform_home(s);record['status']='home-structural'
        else:
            s,res=e.transform(s);record.update(res)
        if route!='/':
            parsed=html.document_fromstring(s)
            if route=='/choose-two-vehicles.html' or parsed.xpath('//main//form[.//input[@type="number"] or .//input[@type="range"] or .//input[@type="checkbox"]]'):
                s=s.replace('</head>','<link rel="stylesheet" href="/cv14-purchase.css"></head>',1)
                s=s.replace('</body>','<script defer src="/cv14-purchase.js"></script><script defer src="/cv14-cash-results.js"></script></body>',1)
                record['status']='calculator-structural-runtime'
            # Cohesive brand/navigation on all transformed non-home routes.
            if parsed.xpath('//main') and not parsed.xpath('//main[@id="home"]'):
                if not re.search(r'<body\b[^>]*>',s,re.I):raise ValueError(route)
                header='<header class="cv14-site-nav" aria-label="CarVista ナビゲーション"><a class="cv14-brand" href="/" aria-label="CarVista ホーム">CarVista</a><nav aria-label="主要メニュー"><a href="/#all-cars">車種を探す</a><a href="/choose-two-vehicles.html">比較・購入</a></nav></header>'
                s=re.sub(r'(<body\b[^>]*>)',lambda m:m.group(1)+header,s,count=1,flags=re.I)
                s=s.replace('</head>','<link rel="stylesheet" href="/cv14-common.css"></head>',1)
                if record['status']=='not-in-scope':record['status']='common-navigation-only'
        if s!=origin.decode():replace_file(f,s.encode())
        record['after']=sha(f.read_bytes());records.append(record)
    report={'reviewOnly':True,'lockedTrial':a.review_locked,'releaseAllowed':False,'base':str(base),'output':str(out),'publicCount':len(public),'heldCount':len(source-public),'heldPaths':sorted(source-public),'rows':records}
    Path(a.report).parent.mkdir(parents=True,exist_ok=True);Path(a.report).write_text(json.dumps(report,ensure_ascii=False,indent=2))
    from collections import Counter
    print(Counter(r['status'] for r in records))
if __name__=='__main__':main()
