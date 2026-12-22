#!/usr/bin/env python3
"""Compare two output folders from analyze_public_html.py; do not infer live Web Vitals."""
from pathlib import Path
import argparse,json,csv,statistics
p=argparse.ArgumentParser();p.add_argument('before',type=Path);p.add_argument('after',type=Path);p.add_argument('--out',type=Path,required=True);p.add_argument('--require-lock-html-equality',action='store_true');args=p.parse_args()
def load(root):return {r['url']:r for r in (json.loads(line) for line in (root/'page-audit.jsonl').read_text().splitlines())}
a,b=load(args.before),load(args.after)
common=sorted(set(a)&set(b));out=[]
for u in common:
    x,y=a[u],b[u]
    row={'url':u,'kind':x.get('page_kind'),'before_status':x['status'],'after_status':y['status']}
    if not(x['status']==y['status']=='ok'):out.append(row);continue
    row['seo_lock']=x['seo_observation_lock']
    for k in ('main_chars','initial_source_chars','duplicate_exact_paragraph_chars','chars_before_primary_feature','forms','table_count','figure_count','img_count','static_managed_affiliate_roots'):
        row['before_'+k]=x[k];row['after_'+k]=y[k]
        if x[k] is not None and y[k] is not None:row['change_'+k]=y[k]-x[k]
    for k in ('canonicals','title','jsonld_sha256','internal_linkset_sha256','external_linkset_sha256','image_srcset_sha256','static_managed_affiliate_roots','static_affiliate_page_disclosures','html_sha256'):
        row['same_'+k]=x[k]==y[k]
    out.append(row)
valid=[r for r in out if r['before_status']==r['after_status']=='ok']
summary={'before_urls':len(a),'after_urls':len(b),'before_only':sorted(set(a)-set(b)),'after_only':sorted(set(b)-set(a)),'valid_comparison_pages':len(valid),'incomplete_pages':[r['url'] for r in out if r not in valid],'metric_total':{},'metadata_differences':{}}
for k in ('main_chars','initial_source_chars','duplicate_exact_paragraph_chars'):
    before=sum(r['before_'+k] for r in valid);after=sum(r['after_'+k] for r in valid)
    summary['metric_total'][k]={'before':before,'after':after,'change_percent':round((after-before)*100/before,2) if before else None}
for k in ('canonicals','title','jsonld_sha256','internal_linkset_sha256','external_linkset_sha256','image_srcset_sha256','static_managed_affiliate_roots','static_affiliate_page_disclosures'):
    summary['metadata_differences'][k]=[r['url'] for r in valid if not r['same_'+k]]
summary['lock_html_differences']=[r['url'] for r in valid if r['seo_lock'] and not r['same_html_sha256']]
summary['source_first_feature_median']={'before':statistics.median([r['before_chars_before_primary_feature'] for r in valid if r['before_chars_before_primary_feature'] is not None]) if any(r['before_chars_before_primary_feature'] is not None for r in valid) else None,'after':statistics.median([r['after_chars_before_primary_feature'] for r in valid if r['after_chars_before_primary_feature'] is not None]) if any(r['after_chars_before_primary_feature'] is not None for r in valid) else None}
summary['method_limit']='Metadata hash differences require review; match does not verify visual, JS behavior, shared CSS, ad slot count, SEO ranking, Web Vitals or user comprehension.'
args.out.mkdir(parents=True,exist_ok=True)
(args.out/'comparison.json').write_text(json.dumps(summary,indent=2,ensure_ascii=False))
fields=list(dict.fromkeys(k for r in out for k in r))
with (args.out/'page-comparison.csv').open('w',encoding='utf-8-sig',newline='') as f:
    w=csv.DictWriter(f,fieldnames=fields);w.writeheader();w.writerows(out)
print(json.dumps({**summary,'metadata_differences':{k:len(v) for k,v in summary['metadata_differences'].items()}},ensure_ascii=False,indent=2))
assert not summary['before_only'] and not summary['after_only'] and len(valid)==len(common),'Incomplete or unequal URL sets'
assert not summary['metadata_differences']['canonicals'] and not summary['metadata_differences']['jsonld_sha256'] and not summary['metadata_differences']['static_managed_affiliate_roots'],'SEO/advertising marker drift detected'
if args.require_lock_html_equality:assert not summary['lock_html_differences'],'Locked HTML differs'
