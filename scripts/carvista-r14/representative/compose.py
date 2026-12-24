#!/usr/bin/env python3
"""Compose five exact built pages for private review only. Never publishes."""
from pathlib import Path
import importlib.util, re, shutil, sys, json
from lxml import html, etree
HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[2]
PREVIEW=ROOT/'.representative-preview'
RAW=PREVIEW/'raw'; SITE=PREVIEW/('site-followup' if '--followup' in sys.argv else 'site')
ROUTES={'index.html':'home','cars/voxy.html':'vehicle','cars/n-box.html':'vehicle','choose-two-vehicles.html':'purchase','voxy90-serena-c28-family-compare.html':'article'}
def module(name,p):
    spec=importlib.util.spec_from_file_location(name,p); m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m);return m
def attach(source,css=(),js=()):
    return source.replace('</head>',''.join(f'<link rel="stylesheet" href="/{x}">' for x in css)+'</head>',1).replace('</body>',''.join(f'<script defer src="/{x}"></script>' for x in js)+'</body>',1)
def vehicle_tail(s):
    # Group late editorial additions into a single readable section and put
    # the actual footer last, without rewriting article text or destinations.
    m=re.search(r'<main\b[^>]*\bid=["\']car-page["\'][^>]*>.*?</main>',s,re.S)
    if not m:raise ValueError('vehicle main missing')
    node=html.fromstring(m.group())
    footer=node.xpath('./footer[@class="policy"]')
    if len(footer)!=1:raise ValueError('vehicle footer missing')
    footer=footer[0]
    sections=node.xpath('./section[not(@class)]|./section[@class="purchase-guide-links"]')
    late=[x for x in list(node) if x in sections or (x.tag=='section' and list(node).index(x)>list(node).index(footer))]
    if late:
        group=html.fragment_fromstring('<section class="cv-rep-reading"><h2>購入・利用を検討する</h2></section>')
        for x in late:
            x.set('class',((x.get('class') or '')+' cv-rep-reading-item').strip());group.append(x)
        footer.addprevious(group)
    node.remove(footer);node.append(footer)
    markup=html.tostring(node,encoding='unicode',method='html').replace('viewbox=','viewBox=').replace('</source>','')
    return s[:m.start()]+markup+s[m.end():]
def main():
    actual={str(x.relative_to(RAW)) for x in RAW.rglob('*.html')}
    if not set(ROUTES)<=actual or actual-set(ROUTES)-{'404.html'}:raise SystemExit(f'Unexpected preview scope {actual}')
    if SITE.exists():shutil.rmtree(SITE)
    shutil.copytree(RAW,SITE)
    (SITE/'sitemap.xml').unlink(missing_ok=True)
    for src,dst in [('home/cv-r14-home.css','cv-r14-home.css'),('home/cv-r14-home.js','cv-r14-home.js'),('editorial/editorial.css','cv14-editorial.css'),('purchase/purchase-representative.css','cv14-purchase.css'),('purchase/purchase.js','cv14-purchase.js'),('purchase/cash-results.js','cv14-cash-results.js'),('representative/home.css','cv-representative-home.css'),('representative/home.js','cv-representative-home.js'),('representative/vehicle.css','cv-representative-vehicle.css'),('representative/vehicle.js','cv-representative-vehicle.js')]:
        shutil.copyfile(HERE.parent/src,SITE/dst)
    common=(HERE.parent/'common.css').read_text()
    # Never apply the old brightness filter to certified vehicle artwork.
    common='\n'.join(x for x in common.splitlines() if not ('hero :is(img[src*=' in x and 'filter:' in x))
    (SITE/'cv14-common.css').write_text(common)
    h=module('rep_home',HERE/'home.py');e=module('rep_editorial',HERE.parent/'editorial/transform.py');article=module('rep_article',HERE.parent/'editorial/representative-family.py')
    header='<header class="cv14-site-nav" aria-label="CarVista ナビゲーション"><a class="cv14-brand" href="/" aria-label="CarVista ホーム">CarVista</a><nav aria-label="主要メニュー"><a href="/#all-cars">車種を探す</a><a href="/choose-two-vehicles.html">比較・購入</a></nav></header>'
    for route,kind in ROUTES.items():
        p=SITE/route;s=p.read_text()
        if kind=='home':
            s=h.transform(s);s=attach(s,['cv-representative-home.css'],['cv-representative-home.js'])
        else:
            if kind=='vehicle':
                s,res=e.transform(s)
                if res['status'] not in {'transformed','already-transformed'}:raise ValueError(res)
                s=vehicle_tail(s);s=attach(s,['cv14-common.css','cv-representative-vehicle.css'],['cv-representative-vehicle.js'])
            elif kind=='purchase':
                s=attach(s,['cv14-common.css','cv14-purchase.css'],['cv14-purchase.js','cv14-cash-results.js'])
            else:
                s=article.transform(s);s=attach(s,['cv14-common.css'])
            s=re.sub(r'(<body\b[^>]*)(>)',lambda m:m.group(1)+f' data-cv-representative="{kind}">'+header,s,count=1,flags=re.I)
        p.write_text(s)
    print(json.dumps({'reviewOnly':True,'releaseAllowed':False,'routes':list(ROUTES),'assets':'approved public files copied without mutation'},ensure_ascii=False))
if __name__=='__main__':main()
