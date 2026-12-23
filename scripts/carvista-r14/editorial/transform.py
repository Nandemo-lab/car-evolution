#!/usr/bin/env python3
"""R14 build-stage transformations for known CarVista templates.

This is intentionally deterministic: no external requests, no generated factual
copy, no dependency on filenames for type detection. Existing nodes are retained.
Only verified template families are eligible; interactive guide tools are delegated.
"""
from collections import Counter
from pathlib import Path
from lxml import html, etree
import argparse, json, re

CSS_HREF = '/cv14-editorial.css'
def norm(x): return ' '.join((x or '').split())
def cls(x,n): return n in (x.get('class') or '').split()
def addcls(x,n):
    if not cls(x,n): x.set('class', ' '.join(filter(None,[x.get('class'),n])))
def append_before(target,node):
    target.addprevious(node)
def elem(tag,**attr): return etree.Element(tag,{k.replace('_','-'):v for k,v in attr.items()})

def classify(d):
    m=d.xpath('//main')
    if len(m)!=1: return None,None
    m=m[0]; i=m.get('id','')
    if i=='car-page' and m.xpath('./section[@id="detail"]'):return 'vehicle',m
    if i in {'generation-comparison-page','comparison-page','land-cruiser-comparison-page','tanto-comparison-page'} or i.endswith('-facelift-page'):
        return 'comparison',m
    if cls(m,'sibling-guide') and not cls(m,'cv-comparison-workspace') and len(m.xpath('./header[contains(@class,"guide-hero")]'))==1 and len(m.xpath('./section[contains(concat(" ",normalize-space(@class)," ")," guide-answer ")]'))==1:
        if m.xpath('.//input|.//form|.//select|.//textarea|.//button'):return 'interactive-deferred',m
        return 'guide',m
    return None,m

def node_signature(d):
    # Semantic preservation is measured on source-derived nodes, not display CSS.
    # For each fact-bearing text-bearing leaf, keep the exact original content.
    text=[]
    for x in d.xpath('//body//*[not(self::script or self::style)]'):
        if x.get('data-cv14-added') is not None or x.xpath('ancestor::*[@data-cv14-added]'):continue
        if x.text and norm(x.text):text.append((x.tag,norm(x.text)))
        if x.tail and norm(x.tail):text.append(('tail',norm(x.tail)))
    selectors=('//head/title|//head/meta|//head/link[not(@href="/cv14-editorial.css")]|//script|//body//a|//body//img|//body//source|//body//iframe|//body//*[@id]|//body//form|//body//input|//body//button|//body//select|//body//textarea|//body//ins')
    protected=[]
    for x in d.xpath(selectors):
        if x.get("data-cv14-generated-id") is not None and x.tag=="section":continue
        if x.get('data-cv14-added') is not None or x.xpath('ancestor::*[@data-cv14-added]'):continue
        attrs=tuple(sorted((k,v) for k,v in x.attrib.items() if k not in {'class'} and not k.startswith('data-cv14-') and not (k=='id' and v.startswith('cv14-'))))
        protected.append((x.tag,attrs,norm(x.text_content()) if x.tag in {'title','script','a','button'} else ''))
    # Every original data-/ARIA-/id/event attribute remains, incl. callback targets.
    callbacks=[]
    for x in d.xpath('//body//*'):
        if x.get('data-cv14-added') is not None or x.xpath('ancestor::*[@data-cv14-added]'):continue
        attrs=tuple(sorted((k,v) for k,v in x.attrib.items() if (k.startswith(('data-','aria-','on')) or k=='id') and not k.startswith('data-cv14-') and not (k=='id' and v.startswith('cv14-'))))
        if attrs:callbacks.append((x.tag,attrs))
    return Counter(text),Counter(protected),Counter(callbacks)

def guide(m):
    answer=m.xpath('./section[contains(concat(" ",normalize-space(@class)," ")," guide-answer ")]')[0]
    addcls(answer,'cv14-conclusion')
    # Editorial spread groups the actual answer with its actual supporting visual.
    # We never fabricate a figure/metric, nor move a non-adjacent unrelated image.
    sibling=answer.getnext()
    adjacent_visual=sibling is not None and sibling.tag=='section' and bool(sibling.xpath('./figure|./picture|./div[.//img]'))
    summary=elem('div',class_='cv14-article-intro') # class_ needs correction below
    summary.attrib.pop('class-',None);summary.set('class','cv14-article-intro'+(' cv14-intro-with-visual' if adjacent_visual else ''))
    answer.addprevious(summary);summary.append(answer)
    if adjacent_visual:
        addcls(sibling,'cv14-lead-visual'); summary.append(sibling)
    hero=m.xpath('./header[contains(@class,"guide-hero")]')[0]
    leads=hero.xpath('./p')
    if len(leads)==1 and not leads[0].xpath('.//img|.//input|.//script'):
        context=leads[0];addcls(context,'cv14-guide-context');summary.addnext(context)
    # Mark real sections by content — tables get space, textual analysis gets a
    # readable measure; existing action/link/source sections are not discarded.
    chapters=[]
    for n,x in enumerate(m.xpath('./section')):
        if x.xpath('.//table'): addcls(x,'cv14-data-section')
        elif x.xpath('./figure|./picture|./div[.//img]'): addcls(x,'cv14-visual-section')
        elif x.xpath('.//ul[contains(@class,"sources")]'): addcls(x,'cv14-source-section')
        elif x.xpath('./div[contains(@class,"guide-actions")]'): addcls(x,'cv14-next-section')
        else: addcls(x,'cv14-prose-section')
        h=x.xpath('./h2[1]')
        if not h: continue
        target=x.get('id') or h[0].get('id')
        if not target: target=f'cv14-chapter-{n}'; x.set('id',target);x.set('data-cv14-generated-id','')
        chapters.append((target,norm(h[0].text_content())))
    # Long pages now expose a real in-page navigation, derived from their H2s.
    if len(chapters)>=4:
        nav=elem('nav',class_='cv14-chapters',aria_label='記事内の移動',data_cv14_added='')
        nav.attrib.pop('class-',None);nav.set('class','cv14-chapters')
        for target,name in chapters:
            a=elem('a',href='#'+target);a.text=name;nav.append(a)
        anchor=summary.getnext()
        if anchor is not None and cls(anchor,'cv14-guide-context'):anchor.addnext(nav)
        else:summary.addnext(nav)
    return {'lead_visual':adjacent_visual,'chapter_count':len(chapters)}

def vehicle(m):
    # Timeline remains the original application DOM; elevate interactive
    # generations above supplementary crawl-visible editorial copy. Existing
    # anchors/data/IDs and all fallback information remain present.
    fallback=m.xpath('./section[contains(@class,"static-crawl-fallback")]')
    timeline_list=m.xpath('./nav[@id="timeline"]'); timeline=timeline_list[0] if timeline_list else None
    detail=m.xpath('./section[@id="detail"]')[0]
    if timeline is not None:addcls(timeline,'cv14-generation-nav')
    addcls(detail,'cv14-live-detail')
    if fallback:
        x=fallback[0]
        # Keep a direct main child for existing CSS and application selectors.
        if list(m).index(x)<list(m).index(detail):detail.addnext(x)
        addcls(x,'cv14-vehicle-reference')
    # Place functional jump links before dynamic generation navigation without
    # duplicating any original content or moving the dynamic elements into wrappers.
    # The fixture's existing application already inserts its own functional action nav.
    # Do not display a second competing strip.
    if any('cv-ux-vehicle-actions' in (script.text or '') for script in m.getroottree().xpath('//script')):
        return {'relocated_reference':bool(fallback),'navigation':'existing'}
    nav=elem('nav',aria_label='車種ページの移動',data_cv14_added='')
    nav.set('class','cv14-vehicle-nav')
    endpoints=[('#timeline','歴代モデル'),('#detail','外観と特徴')] if timeline is not None else [('#detail','外観と特徴')]
    if m.xpath('./section[@id="compare"]'): endpoints.append(('#compare','画像比較'))
    for href,label in endpoints:
        a=elem('a',href=href);a.text=label;nav.append(a)
    (timeline if timeline is not None else detail).addprevious(nav)
    return {'relocated_reference':bool(fallback)}

def comparison(m):
    # Preserve dynamic target markup and its binding selectors. Mobile users
    # get switchable high-area images (existing script API, not new UI runtime).
    targets=m.xpath('.//*[@data-comparison-view-target]')
    toggles=m.xpath('.//*[@data-comparison-view]')
    has_new=False
    if len(targets)==1 and len(toggles)==0 and m.get('id')=='generation-comparison-page':
        target=targets[0]
        bar=elem('div',role='group',aria_label='比較画像の表示方法',data_cv14_added='')
        bar.set('class','comparison-view-toggle cv14-compare-toggle')
        for mode,label,pressed in [('pair','横並び','true'),('single','1台ずつ','false')]:
            b=elem('button',type='button',data_comparison_view=mode,aria_pressed=pressed);b.text=label;bar.append(b)
        hint=elem('p',aria_live='polite',data_cv14_added='');hint.set('class','comparison-view-hint');hint.text='2台を同時に見比べます'
        target.addprevious(bar);target.addprevious(hint);has_new=True
    # A compact disclosure that contains the actual recognition cues should
    # start open; the reader may still close it. Retain all original markup.
    for x in m.xpath('.//*[contains(@class,"lc-visual-points")]/details'):
        x.set('open','')
    # Put the existing short conclusion in the main reading flow, followed
    # immediately by its comparison visual. Detailed definitions/links follow
    # the visual instead of obscuring it on narrow screens. No text is lost.
    answers=m.xpath('./section[contains(concat(" ",normalize-space(@class)," ")," lc-answer ") or contains(concat(" ",normalize-space(@class)," ")," facelift-answer ") or contains(concat(" ",normalize-space(@class)," ")," comparison-answer ")]')
    if answers:
        ans=answers[0]; visuals=[x for x in m.xpath('./section') if x is not ans and x.xpath('.//img') and not x.xpath('.//dialog')]
        if visuals and ans.getnext() is visuals[0] and ans.xpath('./strong'):
            lead=visuals[0]
            detail=elem('section',data_cv14_generated_id='')
            detail.set('class','cv14-visual-context')
            # Preserve the actual conclusion label + strong; defer long explanations
            # and existing internal links, in original order, immediately after visual.
            for child in list(ans):
                if child.tag=='strong' or (child.tag=='p' and child is list(ans)[0]):continue
                detail.append(child)
            if len(detail):lead.addnext(detail)
    # Gather existing answer and image sections into a meaningful editorial
    # comparison spread while keeping them as direct main children.
    for x in m.xpath('./section'):
        if any(cls(x,n) for n in ('lc-answer','facelift-answer','comparison-answer')):addcls(x,'cv14-conclusion')
        if x.xpath('.//img') and not x.xpath('.//dialog'):addcls(x,'cv14-comparison-visual')
        if x.xpath('.//table'):addcls(x,'cv14-data-section')
    return {'added_existing_api_toggle':has_new}

def transform(source, href=CSS_HREF):
    """Returns (new_html, result); unrecognized or invariant-failing pages unchanged."""
    parser=html.HTMLParser(encoding='utf-8',remove_comments=False)
    try:d=html.document_fromstring(source,parser=parser)
    except (etree.ParserError,ValueError) as e:return source,{'status':'unchanged-parse','reason':str(e)}
    typ,m=classify(d)
    if typ not in {'guide','vehicle','comparison'}:return source,{'status':'not-in-scope','type':typ}
    if m.get('data-cv14-editorial'):return source,{'status':'already-transformed','type':typ}
    before=node_signature(d)
    addcls(m,'cv14-editorial');addcls(m,'cv14-'+typ);m.set('data-cv14-editorial',typ)
    info=globals()[typ](m)
    link=elem('link',rel='stylesheet',href=href)
    d.xpath('//head')[0].append(link)
    # Parse round trip before signing to verify delivered HTML, not in-memory tree.
    out=html.tostring(d,encoding='unicode',doctype='<!doctype html>',method='html')
    check=html.document_fromstring(out,parser=parser)
    after=node_signature(check)
    if before!=after:
        diffs=[{'missing':sum((a-b).values()),'added':sum((b-a).values())} for a,b in zip(before,after)]
        return source,{'status':'invariant-failure','type':typ,'differences':diffs}
    return out,{'status':'transformed','type':typ,**info,'semantic_invariants':'passed'}

def run(root,output):
    root=Path(root); output=Path(output); output.mkdir(exist_ok=True,parents=True)
    (output/'cv14-editorial.css').write_bytes(Path(__file__).with_name('editorial.css').read_bytes())
    results=[]
    for f in sorted(root.rglob('*.html')):
        relative=f.relative_to(root)
        content,res=transform(f.read_text(encoding='utf-8'))
        dst=output/relative;dst.parent.mkdir(exist_ok=True,parents=True);dst.write_text(content,encoding='utf-8')
        results.append({'path':str(relative),**res})
    return results

if __name__=='__main__':
    ap=argparse.ArgumentParser();ap.add_argument('input');ap.add_argument('output');ap.add_argument('--report',required=True);a=ap.parse_args()
    results=run(a.input,a.output);Path(a.report).write_text(json.dumps(results,ensure_ascii=False,indent=2))
    print(Counter((x['type'],x['status']) for x in results if 'type' in x))
