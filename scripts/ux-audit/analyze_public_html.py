#!/usr/bin/env python3
"""Static source audit, not a browser rendering or a user study."""
from pathlib import Path
from urllib.parse import urlparse, urljoin
from xml.etree import ElementTree as ET
from collections import Counter, defaultdict
import argparse, csv, hashlib, json, re, statistics, unicodedata
from lxml import html, etree
ROOT=Path(__file__).resolve().parent
HTML_ROOT=ROOT/'raw'
OUTPUT_DIR=ROOT
LOCKS_PATH=ROOT.parent.parent/'docs/operations/seo-growth-27-lock-review-20261220.json'
LOCKS={row['path'] for row in json.loads(LOCKS_PATH.read_text())['lockReview']}
assert len(LOCKS)==27
URLS=list(dict.fromkeys(e.text for e in ET.parse(ROOT/'sitemap.xml').iter() if e.tag.endswith('loc')))
def path_for(url): return HTML_ROOT/(urlparse(url).path.lstrip('/') or 'index.html')
def normalized(s):return re.sub(r'\s+','',unicodedata.normalize('NFKC',s or ''))
def element_tag(e):return str(e.tag).lower()
EXCLUDE={'script','style','noscript','template','svg','nav','footer'}
def hidden(e):
    return ('hidden' in e.attrib or e.get('aria-hidden')=='true' or re.search(r'(display\s*:\s*none|visibility\s*:\s*hidden)',e.get('style',''),re.I))
def text_content(e, visible=False):
    if not isinstance(e.tag,str) or element_tag(e) in EXCLUDE or hidden(e): return ''
    if visible and element_tag(e)=='details' and 'open' not in e.attrib:
        return ''.join(text_content(c,visible) for c in e if element_tag(c)=='summary')
    # retain significant tails even when excluded subtree
    return (e.text or '')+''.join(text_content(c,visible)+(c.tail or '') for c in e)
def scope_ok(e,m):
    for x in [e,*e.iterancestors()]:
        if x is m: return True
        if element_tag(x) in EXCLUDE or hidden(x): return False
    return False
def classify(url,m,forms):
    p=urlparse(url).path; mid=m.get('id',''); cls=m.get('class','')
    if p=='/':return '一覧・検索'
    if p.startswith('/cars/'): return '車種・世代'
    if p in {'/about.html','/contact.html','/privacy.html','/editorial-policy.html'}:return '運営・ポリシー'
    if 'choose-two-vehicles' in p or forms:return 'シミュレーター・入力機能'
    if 'comparison-page' in mid or p.startswith('/compare-'):return '車種・世代比較'
    if re.search(r'(^|[-/])(cost|sell|sale|repair|insurance|maintenance|ownership|loan|price)([-.]|$)',p):return '維持費・売却・中古車ガイド'
    if '-' in p and '-vs-' in p:return '車種・グレード比較ガイド'
    if re.search(r'(^|[-/])(used|warranty|estimate|inspection|trade-in)([-.]|$)',p):return '維持費・売却・中古車ガイド'
    return '購入判断ガイド'
def main_scope(doc):
    found=doc.xpath('//main')
    return found[0] if found else (doc.xpath('//body') or [doc])[0]
def canonical(doc):
    return [x.get('href','') for x in doc.xpath('//link[@rel="canonical"]')]
def digest(obj):
    return hashlib.sha256(json.dumps(obj,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()).hexdigest()
def audit(url):
    p=path_for(url)
    if not p.exists():return {'url':url,'status':'missing'},[]
    try: doc=html.parse(str(p),parser=html.HTMLParser(encoding='utf-8')).getroot()
    except Exception as e:return {'url':url,'status':'parse_error','error':str(e)},[]
    m=main_scope(doc)
    nodes=lambda xpath:[x for x in m.xpath(xpath) if scope_ok(x,m)]
    forms=nodes('.//form')
    types=classify(url,m,forms)
    paragraphs=[normalized(text_content(x)) for x in nodes('.//p|.//li[not(.//p or .//li)]')]; paragraphs=[x for x in paragraphs if x]
    paragraphcounts=Counter(x for x in paragraphs if len(x)>=20)
    duplicate=sum((count-1)*len(word) for word,count in paragraphcounts.items())
    headingnodes=nodes('.//h1|.//h2|.//h3|.//h4|.//h5|.//h6')
    headings=[normalized(text_content(x)) for x in headingnodes]
    images=nodes('.//img'); tables=nodes('.//table')
    details=nodes('.//details'); figures=nodes('.//figure')
    # Primary feature target is a heuristic: first form (highest priority), else first table or figure.
    targets=forms or nodes('.//table|.//figure') or images
    target=targets[0] if targets else None
    before=0; beforeh=0
    if target is not None:
        reached=False
        def prefix(node):
            nonlocal reached,beforeh
            if node is target:
                reached=True
                return ''
            if not isinstance(node.tag,str) or element_tag(node) in EXCLUDE or hidden(node):return ''
            if re.fullmatch(r'h[1-6]',element_tag(node)):beforeh+=1
            result=node.text or ''
            for child in node:
                result+=prefix(child)
                if reached:break
                result+=child.tail or ''
            return result
        before=len(normalized(prefix(m)))
    urls=[]
    for a in doc.xpath('//a[@href]'):
        href=a.get('href','')
        if href.startswith(('#','javascript:','mailto:','tel:')):continue
        urls.append(urljoin(url,href))
    internal=sorted(set(x for x in urls if urlparse(x).netloc=='carvista.jp'))
    external=sorted(set(x for x in urls if urlparse(x).netloc!='carvista.jp'))
    schemas=[]; invalid=0
    for s in doc.xpath('//script[@type="application/ld+json"]'):
        try:schemas.append(json.loads(s.text or ''))
        except (ValueError,TypeError): invalid+=1
    ad_nodes=doc.xpath('//*[@data-managed-affiliate-root or @data-affiliate-page-disclosure or @data-affiliate-slot or @data-ad-slot or @data-affiliate-campaign or @data-managed-affiliate or contains(concat(" ",normalize-space(@class)," ")," affiliate-page-disclosure ") or contains(concat(" ",normalize-space(@class)," ")," managed-affiliate ")]')
    whole=normalized(text_content(m)); collapsed=normalized(text_content(m,True))
    h1=[x for x in headingnodes if element_tag(x)=='h1']
    # This count is only a lexical warning flag; not a finding of redundancy.
    caution=sum(1 for s in paragraphs if re.search('保証|注意|確認|照合|参考|実車|同じ縮尺|推定|未確認',s))
    can=canonical(doc)
    title=(doc.xpath('//title/text()') or [''])[0]
    return dict(url=url,status='ok',seo_observation_lock=urlparse(url).path in LOCKS,page_kind=types,main_id=m.get('id',''),main_class=m.get('class',''),main_chars=len(whole),initial_source_chars=len(collapsed),paragraph_count=len(paragraphs),long_paragraphs=sum(len(x)>180 for x in paragraphs),duplicate_exact_paragraph_chars=duplicate,caution_lexical_paragraphs=caution,h1_count=len(h1),h1=' | '.join(normalized(text_content(x)) for x in h1),h2_count=sum(element_tag(x)=='h2' for x in headingnodes),heading_order=' > '.join(headings[:12]),img_count=len(images),image_srcset_sha256=digest(sorted(set(x.get('src','') for x in doc.xpath('//img') if x.get('src')))),img_alt_missing=sum(not x.get('alt','').strip() for x in images),figure_count=len(figures),table_count=len(tables),table_missing_th=sum(not x.xpath('.//th') for x in tables),svg_count=len(m.xpath('.//svg')),details_count=len(details),forms=len(forms),form_controls=len(nodes('.//select|.//input|.//textarea')),primary_feature_tag=element_tag(target) if target is not None else '',primary_feature_id=target.get('id','') if target is not None else '',chars_before_primary_feature=before if target is not None else None,headings_before_primary_feature=beforeh if target is not None else None,canonicals=' | '.join(can),canonical_exact=can==[url],title=title,internal_links=len(internal),external_links=len(external),internal_linkset_sha256=digest(internal),external_linkset_sha256=digest(external),jsonld_count=len(schemas),jsonld_invalid=invalid,jsonld_sha256=digest(schemas),static_affiliate_marker_count=len(ad_nodes),static_managed_affiliate_roots=len(doc.xpath('//*[@data-managed-affiliate-root]')),static_affiliate_page_disclosures=len(doc.xpath('//*[@data-affiliate-page-disclosure]')),scroll_distance='not measured: static only',first_view_comprehension='not measured: user test required',mobile_interaction='not measured: static only',web_vitals='not measured: static only',ad_intrusiveness='not measured: static only',html_sha256=hashlib.sha256(p.read_bytes()).hexdigest(),html_bytes=p.stat().st_size),paragraphs
def main():
    global HTML_ROOT, OUTPUT_DIR
    ap=argparse.ArgumentParser();ap.add_argument('--partial',action='store_true');ap.add_argument('--html-root',type=Path,default=HTML_ROOT);ap.add_argument('--output-dir',type=Path,default=OUTPUT_DIR);args=ap.parse_args()
    HTML_ROOT=args.html_root;OUTPUT_DIR=args.output_dir;OUTPUT_DIR.mkdir(parents=True,exist_ok=True)
    rows=[]; counts=Counter(); by_page={}
    for u in URLS:
        row,paras=audit(u);rows.append(row);by_page[u]=paras;counts.update(set(x for x in paras if len(x)>=25))
    shared={t for t,c in counts.items() if c>=20};threshold=20
    for r in rows:
        if r['status']=='ok':
            r['shared_exact_paragraph_chars_20pages']=sum(len(s) for s in by_page[r['url']] if s in shared)
            flags=[]
            if r['main_chars']>2500: flags.append('long_source_main_over_2500_chars')
            if r['forms'] and r['chars_before_primary_feature']>800: flags.append('form_late_over_800_source_chars')
            if not(r['img_count'] or r['figure_count'] or r['svg_count'] or r['table_count']) and r['page_kind']!='運営・ポリシー':flags.append('no_static_visual_candidate')
            if r['duplicate_exact_paragraph_chars']: flags.append('in_page_exact_repeat')
            if r['shared_exact_paragraph_chars_20pages']>150:flags.append('shared_text_over_150_chars')
            if not r['canonical_exact'] or r['h1_count']!=1 or r['jsonld_invalid']:flags.append('metadata_review')
            if r['img_alt_missing']:flags.append('check_empty_missing_alt_for_intent')
            r['review_flags']=';'.join(flags)
    # CSV remains one row for every sitemap URL including missing/unparseable.
    fields=list(dict.fromkeys(k for r in rows for k in r))
    with (OUTPUT_DIR/'page-audit.csv').open('w',encoding='utf-8-sig',newline='') as f:
        w=csv.DictWriter(f,fieldnames=fields);w.writeheader();w.writerows(rows)
    with (OUTPUT_DIR/'page-audit.jsonl').open('w',encoding='utf-8') as f:
        for r in rows:f.write(json.dumps(r,ensure_ascii=False)+'\n')
    groups=defaultdict(list)
    for r in rows:
        if r['status']=='ok':groups[r['page_kind']].append(r)
    def group_stats(group):
        vals=[r['main_chars'] for r in group]
        fvals=[r['chars_before_primary_feature'] for r in group if r['chars_before_primary_feature'] is not None]
        return {'pages':len(group),'total_main_chars':sum(vals),'median_main_chars':statistics.median(vals),'max_main_chars':max(vals),'total_exact_duplicate_chars':sum(r['duplicate_exact_paragraph_chars'] for r in group),'total_cross_page_shared_exact_chars':sum(r['shared_exact_paragraph_chars_20pages'] for r in group),'without_figures_tables_or_images':sum(not (r['figure_count'] or r['table_count'] or r['img_count'] or r['svg_count']) for r in group),'with_forms':sum(r['forms']>0 for r in group),'median_chars_before_first_feature':statistics.median(fvals) if fvals else None,'canonical_mismatch':sum(not r['canonical_exact'] for r in group),'locked_pages':sum(r['seo_observation_lock'] for r in group),'static_affiliate_roots':sum(r['static_managed_affiliate_roots'] for r in group),'invalid_jsonld_blocks':sum(r['jsonld_invalid'] for r in group),'h1_not_one':sum(r['h1_count']!=1 for r in group),'images_with_empty_or_missing_alt':sum(r['img_alt_missing'] for r in group)}
    ok=[r for r in rows if r['status']=='ok']
    summary={'method':'Read-only static server response; not JS/CSS rendered. No visual, timing, ads, or usability claims. Characters normalized NFKC with whitespace removed; exclude nav/footer/script/style/svg/template/noscript, hidden markup. Source-open details count main_chars; initial_source_chars closes unopen details. Exact duplicate min20 chars repeated within same page. Shared exact >=25 chars across >=20 distinct pages; shared wording is not automatically redundant. Primary feature first main form, else first table/figure in DOM order, else first image; source chars before that element are not scroll distance. Classifications are heuristics.','sitemap_count':len(URLS),'parsed':len(ok),'failed_or_missing':[r for r in rows if r['status']!='ok'],'groups':{k:group_stats(v) for k,v in groups.items()},'overall':group_stats(ok) if ok else {},'shared_paragraphs_distinct':len(shared),'shared_paragraph_examples':[{'chars':len(s),'occurrence_pages':c,'paragraph':s} for s,c in counts.most_common(20) if s in shared],'highest_main_chars':[{'url':r['url'],'chars':r['main_chars'],'kind':r['page_kind']} for r in sorted(ok,key=lambda r:r['main_chars'],reverse=True)[:20]],'forms_farthest':[{'url':r['url'],'chars_before_form':r['chars_before_primary_feature'],'h_before_form':r['headings_before_primary_feature']} for r in sorted((r for r in ok if r['forms']),key=lambda r:r['chars_before_primary_feature'],reverse=True)[:20]]}
    review=[r for r in ok if r['review_flags']]
    review.sort(key=lambda r:(r['url']!='https://carvista.jp/choose-two-vehicles.html', not (r['forms'] and (r['chars_before_primary_feature'] or 0)>800), -(r['chars_before_primary_feature'] or 0) if r['forms'] else 0, -r['main_chars']))
    with (OUTPUT_DIR/'priority-review.csv').open('w',encoding='utf-8-sig',newline='') as f:
        keys=['url','page_kind','seo_observation_lock','review_flags','main_chars','initial_source_chars','forms','chars_before_primary_feature','headings_before_primary_feature','table_count','img_count','figure_count','duplicate_exact_paragraph_chars','shared_exact_paragraph_chars_20pages']
        writer=csv.DictWriter(f,fieldnames=keys,extrasaction='ignore')
        writer.writeheader();writer.writerows(review)
    summary['review_flag_counts']=dict(Counter(flag for r in review for flag in r['review_flags'].split(';') if flag))
    (OUTPUT_DIR/'audit-summary.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2),'utf-8')
    print(json.dumps({k:v for k,v in summary.items() if k not in ('failed_or_missing','shared_paragraph_examples','highest_main_chars','forms_farthest')},ensure_ascii=False,indent=2))
    if not args.partial: assert len(ok)==len(URLS), f'Incomplete audit: {len(ok)} / {len(URLS)}'
if __name__=='__main__':main()
