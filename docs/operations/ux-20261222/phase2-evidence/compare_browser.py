#!/usr/bin/env python3
"""Contrast complete, same-viewport offline Chromium ledgers per path/type."""
import argparse, collections, csv, json, math, statistics, sys
from pathlib import Path
from urllib.parse import urlsplit

METRICS=[
 'main_text_chars','scroll_height','first_control_y','first_answer_y','h1_y',
 'first_view_text_chars','controls_in_view','tappable_under_44','horizontal_overflow',
 'lcp_lab_ms','cls_lab_sum','cls_lab_max_session','dom_content_loaded_ms','load_event_ms',
 'actual_ad_anchors','visible_ad_anchors','actual_ad_anchors_first_view','managed_roots','disclosure_visible'
]
AD_METRICS=['actual_ad_anchors','visible_ad_anchors','managed_roots','disclosure_visible']

def read(path):
 records=[]
 for line in path.read_text().splitlines():
  if line:records.append(json.loads(line))
 by={x['path']:x for x in records}
 if len(records)!=len(by):raise ValueError(f'duplicate ledger path: {path}')
 return by

def groups(path):
 if not path.exists():return {}
 with path.open(encoding='utf-8-sig') as f:return {urlsplit(r['url']).path or '/':r['page_kind'] for r in csv.DictReader(f)}

def pct(b,a):return round((a-b)/b*100,2) if b else None

def n(v):return isinstance(v,(int,float)) and not isinstance(v,bool) and math.isfinite(v)

def p90(xs):
 return round(statistics.quantiles(xs,n=10,method='inclusive')[-1],2) if len(xs)>1 else (xs[0] if xs else None)

def metrics(pairs):
 out={}
 for m in METRICS:
  matched=[(b[m],a[m]) for b,a in pairs if n(b.get(m)) and n(a.get(m))]
  if not matched:
   out[m]={'matched':0}; continue
  bv=[b for b,a in matched];av=[a for b,a in matched]
  out[m]={
   'matched':len(matched),'before_sum':round(sum(bv),3),'after_sum':round(sum(av),3),
   'sum_change_percent':pct(sum(bv),sum(av)),
   'before_median':round(statistics.median(bv),3),'after_median':round(statistics.median(av),3),
   'before_p90':p90(bv),'after_p90':p90(av),
   'decreased':sum(a<b for b,a in matched),'unchanged':sum(a==b for b,a in matched),'increased':sum(a>b for b,a in matched)
  }
 return out

def main(args):
 before,after=read(args.before),read(args.after)
 types=groups(args.groups);common=sorted(set(before)&set(after))
 pgroup=collections.defaultdict(list);rows=[];ad_changes=[];new_failures=[];coverage_issues=[]
 for path in common:
  b,a=before[path],after[path]
  if b.get('viewport_width')!=390 or a.get('viewport_width')!=390:coverage_issues.append(path)
  typ=types.get(path,'unclassified');pgroup[typ].append((b,a))
  ad={m:[b.get(m),a.get(m)] for m in AD_METRICS if b.get(m)!=a.get(m)}
  if ad:ad_changes.append({'path':path,'changed':ad})
  fail=sorted(set(a.get('failures',[]))-set(b.get('failures',[])))
  if fail:new_failures.append({'path':path,'new_failures':fail})
  row={'path':path,'page_type':typ,'before_failures':';'.join(b.get('failures',[])),'after_failures':';'.join(a.get('failures',[]))}
  for m in METRICS:
   row['before_'+m]=b.get(m);row['after_'+m]=a.get(m)
   if n(b.get(m)) and n(a.get(m)):row['delta_'+m]=round(a[m]-b[m],3)
  rows.append(row)
 failures_before=sum(bool(x.get('failures')) for x in before.values());failures_after=sum(bool(x.get('failures')) for x in after.values())
 report={
  'scope':'same staged 390x844 Chromium virtual-origin route fulfilled lab sweeps. No real-world network or user timing. First-answer/first-control positions are heuristic selectors; NULL means selector unavailable; LCP/CLS short lab observations, INP not measured.',
  'before_pages':len(before),'after_pages':len(after),'paired_pages':len(common),
  'missing_in_after':sorted(set(before)-set(after)),'missing_in_before':sorted(set(after)-set(before)),
  'unexpected_viewport_or_navigation_failure':coverage_issues,
  'pages_with_gate_failures_before':failures_before,'pages_with_gate_failures_after':failures_after,
  'new_gate_failures':new_failures,'ad_visibility_or_count_regressions_or_changes':ad_changes,
  'global':metrics([(before[p],after[p]) for p in common]),
  'page_types':{k:{'pages':len(v),'metrics':metrics(v)} for k,v in sorted(pgroup.items())}
 }
 complete=len(before)==len(after)==len(common)==1018
 report['status']='PASS' if complete and not coverage_issues and not new_failures and not ad_changes and not failures_after else 'REVIEW'
 args.output.mkdir(parents=True,exist_ok=True)
 (args.output/'comparison.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
 with (args.output/'paired-pages.csv').open('w',newline='',encoding='utf-8-sig') as f:
  fields=['path','page_type','before_failures','after_failures']+[prefix+m for m in METRICS for prefix in ('before_','after_','delta_')]
  w=csv.DictWriter(f,fieldnames=fields);w.writeheader();w.writerows(rows)
 print(json.dumps({k:v for k,v in report.items() if k not in ['page_types','global']},ensure_ascii=False,indent=2))
 print(json.dumps(report['global'],ensure_ascii=False,indent=2))
 return 0 if report['status']=='PASS' else 1

if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__)
 p.add_argument('--before',required=True,type=Path);p.add_argument('--after',required=True,type=Path)
 p.add_argument('--groups',type=Path,default=Path(__file__).resolve().parent.parent/'page-audit.csv')
 p.add_argument('--output',required=True,type=Path)
 sys.exit(main(p.parse_args()))
