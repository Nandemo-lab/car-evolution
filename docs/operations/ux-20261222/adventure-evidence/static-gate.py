from pathlib import Path
from lxml import html
from urllib.parse import urlsplit,urljoin
import collections,csv,hashlib,json,xml.etree.ElementTree as E
root=Path('exact-checkout');b=root/'staged-phase2-local';a=root/'staged-adventure-final-local';out=Path('audit/adventure-final-static');raw=root/'base-c8c691e/dist'
urlset=lambda p:[n.text for n in E.parse(p).iter() if n.tag.endswith('loc')]
route=lambda u:urlsplit(u).path or '/'
path=lambda u:route(u).lstrip('/') or 'index.html'
public=set(urlset(Path('sitemap.xml')));public_paths={path(x) for x in public};held={path(x) for x in set(urlset(raw/'sitemap.xml'))-public}
locks={path(x['path']) for x in json.load(open('prod/docs/operations/seo-growth-27-lock-review-20261220.json'))['lockReview']}
expected_e={x['path'] for x in json.load(open('audit/phase2-editorial.json'))['pages'] if x['status']=='candidate' and x['scope']=='release_candidate' and x['target'].get('apply_ready')}
expected_v={x['path']:x['candidate']['kind'] for x in json.load(open('audit/phase2-visual.json'))['entries'] if x['status']=='ready-candidate'}
meta={}; markers={};css_routes_before=set();css_routes_after=set();css_hashes=collections.Counter();css_bytes=collections.Counter();main_markers_after=collections.Counter(); held_hrefs=[];diff=[];lock_assets=[];lock_asset_diffs=[];rows=[]
for p in sorted(public_paths):
 old=(b/p).read_bytes(); new=(a/p).read_bytes();d0=html.document_fromstring(old);d1=html.document_fromstring(new)
 current={}
 for d,seen in [(d0,css_routes_before),(d1,css_routes_after)]:
  css=d.xpath('//style[@data-cv-ux-style]');
  if any('CarVista Driving Adventure' in (e.text or '') for e in css):
   seen.add(p)
   if d is d1:
    css_hashes.update(hashlib.sha256((e.text or '').encode()).hexdigest() for e in css);css_bytes.update(len((e.text or '').encode()) for e in css)
    main_markers_after.update(e.get('data-cv-ux') or 'missing' for e in d.xpath('//main'))
 for name in ['data-affiliate-page-disclosure','data-managed-affiliate-root','data-cv-phase2-editorial','data-cv-phase2-visual','data-referral','data-partner']:
  e0=d0.xpath('//*[@'+name+']');e1=d1.xpath('//*[@'+name+']');current[name]={'before':len(e0),'after':len(e1),'types':dict(collections.Counter(e.get(name) for e in e1))}
 markers[p]=current
 for h in d1.xpath('//a[@href]/@href'):
  url=urlsplit(urljoin('https://carvista.jp/'+('' if p=='index.html' else p),h))
  if url.netloc=='carvista.jp' and path(url.path) in held:held_hrefs.append([p,h])
 if p in locks:
  if old!=new:diff.append(p)
  for ref in set(d0.xpath('//script[@src]/@src|//link[@href]/@href|//img[@src]/@src')):
   u=urlsplit(urljoin('https://carvista.jp/'+p,ref))
   if u.netloc=='carvista.jp' and u.path.startswith('/assets/'):
    f=u.path.lstrip('/');lock_assets.append([p,f])
    if not (b/f).is_file() or not (a/f).is_file() or (b/f).read_bytes()!=(a/f).read_bytes():lock_asset_diffs.append([p,f])
 actual_e=current['data-cv-phase2-editorial']['after'];actual_v=current['data-cv-phase2-visual']['after'];rows.append({'path':p,'seo_lock':p in locks,'editorial_expected':p in expected_e,'editorial_nodes':actual_e,'visual_expected_kind':expected_v.get(p,''),'visual_nodes':actual_v,'visual_types':json.dumps(current['data-cv-phase2-visual']['types']),'ad_disclosures_before':current['data-affiliate-page-disclosure']['before'],'ad_disclosures_after':current['data-affiliate-page-disclosure']['after'],'ad_managed_roots_before':current['data-managed-affiliate-root']['before'],'ad_managed_roots_after':current['data-managed-affiliate-root']['after'],'legacy_referral_before':current['data-referral']['before'],'legacy_referral_after':current['data-referral']['after'],'legacy_partner_before':current['data-partner']['before'],'legacy_partner_after':current['data-partner']['after']})
actual_e={p for p,m in markers.items() if m['data-cv-phase2-editorial']['after']};actual_v={p for p,m in markers.items() if m['data-cv-phase2-visual']['after']};
counts={n:{'before':sum(m[n]['before'] for m in markers.values()),'after':sum(m[n]['after'] for m in markers.values()),'before_pages':sum(bool(m[n]['before']) for m in markers.values()),'after_pages':sum(bool(m[n]['after']) for m in markers.values())} for n in next(iter(markers.values()))}
visual_kind_nodes=collections.Counter();visual_kind_pages=collections.Counter()
for p in actual_v:
 v=markers[p]['data-cv-phase2-visual']['types'];visual_kind_nodes.update(v);visual_kind_pages.update(v.keys())
actual_html={str(p.relative_to(a)) for p in a.rglob('*.html')}
support_files=['404.html','robots.txt','ads.txt','_headers','_redirects']
summary={'candidate_source_sha':json.loads((root/'phase3-stage-final.log').read_text())['candidateSha']+' (stage log provenance)','scope':'Independent static reading of provided staged build; no deployment or active ads/browser network; source SHA not independently retrieved in this gate.','sitemap_public_count':len(public),'sitemap_staged_count':len(urlset(a/'sitemap.xml')),'sitemap_url_set_match':set(urlset(a/'sitemap.xml'))==public,'sitemap_order_match':urlset(a/'sitemap.xml')==urlset(Path('sitemap.xml')),'base_staged_sitemap_bytes_match':(a/'sitemap.xml').read_bytes()==(b/'sitemap.xml').read_bytes(),'held_count':len(held),'held_html_present':sorted(held & actual_html),'held_links_found':held_hrefs,'missing_public_html':sorted(public_paths-actual_html),'unexpected_html_besides_404':sorted(actual_html-public_paths-{'404.html'}),'locked_count':len(locks),'locked_html_byte_differences':diff,'locked_direct_asset_refs':len(lock_assets),'locked_direct_asset_unique':len({x[1] for x in lock_assets}),'locked_direct_asset_differences':lock_asset_diffs,'support_file_byte_differences':[p for p in support_files if not (a/p).is_file() or not (b/p).is_file() or (a/p).read_bytes()!=(b/p).read_bytes()],'marker_counts':counts,'ad_marker_count_differences_pages':[p for p,m in markers.items() if any(m[n]['before']!=m[n]['after'] for n in ['data-affiliate-page-disclosure','data-managed-affiliate-root','data-referral','data-partner'])],'editorial_expected_pages':len(expected_e),'editorial_actual_pages':len(actual_e),'editorial_missing':sorted(expected_e-actual_e),'editorial_extra':sorted(actual_e-expected_e),'editorial_multiple_nodes_pages':[p for p in actual_e if markers[p]['data-cv-phase2-editorial']['after']!=1],'visual_expected_pages':len(expected_v),'visual_actual_pages':len(actual_v),'visual_missing':sorted(set(expected_v)-actual_v),'visual_extra':sorted(actual_v-set(expected_v)),'visual_kind_mismatch':[p for p in actual_v&set(expected_v) if set(markers[p]['data-cv-phase2-visual']['types'])!={expected_v[p]}],'visual_kind_nodes':dict(visual_kind_nodes),'visual_kind_pages':dict(visual_kind_pages),'preservation_gate_status':json.load(open(out/'preservation.json'))['status'],'limitations':'No hydrated DOM, placement rules runtime, ad creative requests, visual/graph fidelity, keyboard, scrolling, rendered CLS/LCP/INP or user tests. Static markers and source-distance text are not ad visibility or actual user experience.'}
assert len(public)==1018 and len(held)==25 and len(locks)==27
fail_keys=['held_html_present','held_links_found','missing_public_html','unexpected_html_besides_404','locked_html_byte_differences','locked_direct_asset_differences','support_file_byte_differences','ad_marker_count_differences_pages','editorial_missing','editorial_extra','editorial_multiple_nodes_pages','visual_missing','visual_extra','visual_kind_mismatch']
summary.update({'adventure_css_routes_before':len(css_routes_before),'adventure_css_routes_after':len(css_routes_after),'adventure_css_hashes':dict(css_hashes),'adventure_css_sizes_utf8':dict(css_bytes),'adventure_css_main_kind':dict(main_markers_after),'adventure_css_unexpected_routes':sorted(css_routes_after & locks),'adventure_css_missing_unlocked':sorted(public_paths-locks-css_routes_after),'adventure_css_held':sorted(css_routes_after & held)})
fail_keys.extend(['adventure_css_unexpected_routes','adventure_css_missing_unlocked','adventure_css_held'])
summary['status']='PASS' if summary['sitemap_url_set_match'] and summary['base_staged_sitemap_bytes_match'] and all(not summary[k] for k in fail_keys) and summary['preservation_gate_status']=='PASS' else 'FAIL'
(out/'final-gate.json').write_text(json.dumps(summary,indent=2,ensure_ascii=False)+'\n')
with (out/'page-marker-gate.csv').open('w',encoding='utf-8-sig',newline='') as f:
 w=csv.DictWriter(f,fieldnames=list(rows[0]));w.writeheader();w.writerows(rows)
print(json.dumps(summary,indent=2,ensure_ascii=False))
assert summary['status']=='PASS'
