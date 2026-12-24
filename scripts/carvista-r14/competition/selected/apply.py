"""Five-route review-only composition. Assets are hard-linked but HTML is replaced,
not overwritten; no normal build or release workflow uses this candidate."""
from pathlib import Path
from lxml import html
import re, os, shutil, sys

BASE=Path(sys.argv[1]).resolve(); OUT=Path(sys.argv[2]).resolve(); HERE=Path(__file__).parent
routes={'index.html':'home','cars/voxy.html':'vehicle','cars/n-box.html':'vehicle','choose-two-vehicles.html':'purchase','voxy90-serena-c28-family-compare.html':'article'}
if BASE==OUT or OUT.exists():raise SystemExit('Output must be a fresh directory')
if not (BASE/'competition-b.css').exists():raise SystemExit('Expected chosen design B')
shutil.copytree(BASE,OUT,copy_function=os.link)
for name in ('selected.css','selected.js'):
 shutil.copyfile(HERE/name,OUT/name)
menu='<details class="cv-selected-menu"><summary aria-label="サイト内メニュー"><span></span><span></span><span></span></summary><nav aria-label="サイト内メニュー"><a href="/#model-finder">車名・型式で探す</a><a href="/#year-finder">年式から探す</a><a href="/#maker-filter">メーカーから探す</a><a href="/#home-evolution">歴代モデルを見比べる</a><a href="/choose-two-vehicles.html">2車種を比較</a></nav></details>'
for route,kind in routes.items():
 p=OUT/route;s=p.read_text()
 s=re.sub(r'(<body\b[^>]*)(>)',lambda m:m.group(1)+' data-cv-selected-design="'+kind+'">'+m.group(2)[1:],s,count=1,flags=re.I)
 # Reuse the original home menu implementation; append equivalent native
 # menu to the four other pages. All existing links remain.
 if kind!='home':
  header=re.search(r'<header class="cv14-site-nav".*?</header>',s,re.S)
  if not header:raise ValueError(route+' navigation missing')
  s=s[:header.end()-len('</header>')]+menu+s[header.end()-len('</header>'):]
 if kind=='article':
  match=re.search(r'<section class="family-visual"[^>]*>.*?</section>',s,re.S)
  if not match:raise ValueError('expected editorial comparison')
  node=html.fromstring(match.group())
  toggle=node.xpath('./label[@class="family-pair-toggle"]')[0]
  pair=node.xpath('./div[@id="family-car-pair"]')[0];pair.addnext(toggle)
  # Keep the production illustration disclaimer visible. Move long extra
  # explanatory paragraphs to genuinely optional expandable reading.
  extra=node.xpath('./p[not(@class="family-art-note")]')
  if extra:
   details=html.fragment_fromstring('<details class="cv-selected-article-context"><summary>比較条件と画像の注意事項</summary></details>')
   for n in extra:details.append(n)
   node.append(details)
  s=s[:match.start()]+html.tostring(node,encoding='unicode',method='html')+s[match.end():]
 s=s.replace('</head>','<link rel="stylesheet" href="/selected.css"></head>',1).replace('</body>','<script defer src="/selected.js"></script></body>',1)
 p.unlink();p.write_text(s)
print('Review only: selected B + shared five-route system; no publish')
