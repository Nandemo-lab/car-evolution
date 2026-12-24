"""Design-only home composition on the five-page sandbox, retaining the existing application controls and all catalogue references."""
import re, importlib.util
from pathlib import Path
from lxml import html, etree
HERE=Path(__file__).resolve().parent
spec=importlib.util.spec_from_file_location('home_old',HERE.parent/'home/transform.py'); old=importlib.util.module_from_spec(spec);spec.loader.exec_module(old)
def el(s): return html.fragment_fromstring(s)
def one(node,x):
    matches=node.xpath(x)
    if len(matches)!=1:raise ValueError(f'expected one {x}: {len(matches)}')
    return matches[0]
def byclass(cls):return f'.//*[contains(concat(" ",normalize-space(@class)," ")," {cls} ")]'
def transform(doc):
    s=old.transform_home(doc);m=re.search(r'<main\b[^>]*\bid=["\']home["\'][^>]*>.*?</main>',s,re.S); h=html.fromstring(m.group()); h.set('data-representative-home','')
    hero=one(h,byclass('cv14-hero-layout'));intro=one(hero,byclass('cv14-intro'));stage=one(hero,byclass('cv14-showcase'));copy=one(intro,byclass('home-hero-copy'));search=one(intro,byclass('cv14-searchbox'))
    # A single instructional line above a genuinely interactive visual exhibition, then the directory.
    title=one(copy,'.//h1'); title.clear(keep_tail=True);title.set('class','home-hero-title');title.text='クルマの進化が、';span=el('<span>見てわかる。</span>');title.append(span)
    description=one(copy,byclass('home-hero-desc'));description.text='歴代モデルの外観・年式・型式を、画像で見比べる。'
    act=intro.xpath(byclass('cv-home-actions'))
    if act:
        # Both destinations remain, but move off the dominant stage; no repeated primary CTA.
        for a in list(act[0]):
            if a.tag=='a' and a.get('href')=='#home-evolution':act[0].remove(a)
        search.append(act[0]);act[0].set('aria-label','関連ページ')
    # Move search out of intro to a dedicated full-width, scan-friendly strip below the image comparison.
    hero.addnext(search);search.set('class','cv14-searchbox cv5-discover')
    exhibit=one(stage,byclass('cv14-exhibit'));tabs=one(exhibit,byclass('cv14-model-tabs'));head=one(exhibit,byclass('cv14-exhibit-head'));pair=one(exhibit,byclass('cv14-exhibit-pair'));actions=one(exhibit,byclass('cv14-exhibit-actions')); controls=one(actions,byclass('cv14-exhibit-controls'));note=one(exhibit,byclass('cv14-exhibit-note'))
    # Choice controls are immediately adjacent to their visual effect, not below the entire gallery.
    rail=el('<div class="cv5-exhibit-rail"></div>');rail.append(tabs);rail.append(controls);exhibit.insert(0,rail)
    head.append(el('<button type="button" class="cv5-expand" aria-pressed="false" aria-label="比較画像を大きく見る">大きく見る</button>'))
    # Year hierarchy remains in the image frame; enlarge mode shows both sequentially with no cropped car.
    pair.set('id','cv5-pair');
    # Vehicle finder comes next; keep all original article and comparison content below.
    directory=one(h,'.//*[@id="all-cars"]'); compare=one(h,'.//*[@data-cv14-compare]'); directory.addnext(compare)
    markup=html.tostring(h,encoding='unicode',method='html').replace('viewbox=','viewBox=').replace('</source>','')
    return s[:m.start()]+markup+s[m.end():]
