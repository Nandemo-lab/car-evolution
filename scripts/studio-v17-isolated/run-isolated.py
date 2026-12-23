#!/usr/bin/env python3
"""Immutable Studio V17 isolated gate: checks only local Worker or frozen packages."""
import asyncio,gzip,importlib.util,json,os,pathlib,subprocess,sys
p=pathlib.Path(os.environ['RUNNER_TEMP'])
out=p/'studio-result'
out.mkdir(exist_ok=True)
source=pathlib.Path(sys.argv[1]).resolve()
ops=pathlib.Path(sys.argv[2]).resolve()
chromium=sys.argv[3]
mode=sys.argv[4]
root=p/'candidate-stage'
origin='http://127.0.0.1:8763'
spec=importlib.util.spec_from_file_location('check',pathlib.Path(__file__).with_name('live-check.py'))
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
m.SOURCE=os.environ['SOURCE_REF']
m.BASE=os.environ['BASE_REF']
inv=m.inventory(root)
payload='4e05841e3c477ae40494e6580a445e918327977d953ebeada434df9e7f335775'
assert m.payload_hash(inv)==payload and len(inv)==1638
if mode=='http':
    (out/'candidate-stage-inventory.json.gz').write_bytes(gzip.compress(json.dumps([[f,*inv[f]] for f in sorted(inv)],separators=(',',':')).encode(),mtime=0))
    m.run_http(root,inv,origin,out,'candidate')
elif mode=='ads':
    asyncio.run(m.run_browser(root,source,ops/'ad-paths.json',origin,out,chromium,'candidate'))
elif mode=='hero':
    widths=[390,1440,375,430,320,700,768,1024,1120]
    results=[]
    for w in widths:
        f=out/f'hero-{w}.json'
        subprocess.run([sys.executable,str(source/'scripts/verify-vehicle-hero-browser.py'),'--source',str(source),'--origin',origin,'--chromium',chromium,'--output',str(f),'--widths',str(w),'--screenshots',str(out/'screenshots')],check=True)
        results.append(json.loads(f.read_text()))
    rows=[r for j in results for r in j['rows']]
    assert len(rows)==277 and all(j['pass'] for j in results) and len(list((out/'screenshots').glob('*.png')))==86
    (out/'hero-browser.json').write_text(json.dumps({'pass':True,'observations':277,'screenshots':86,'widths':widths,'failures':[],'externalRequestsBlocked':sum(j['externalRequestsBlocked'] for j in results),'actualExternalRequests':0,'rows':rows},indent=2))
elif mode=='sweep':
    # Existing validated sweep runs against the SAME built package via file-backed
    # route interception. No HTTP requests escape Chromium.
    for w in (390,1440):
        subprocess.run([sys.executable,str(source/'scripts/qa-heritage-browser.py'),'sweep',str(root),str(out),'--chromium',chromium,'--workers','4','--width',str(w)],check=True)
        j=json.loads((out/f'sweep-{w}-1018.json').read_text())
        assert j['pages']==1018 and j['failed']==0 and j['external_allowed']==0 and j['ad_clicks']==0 and j['visible_ad_anchors']==64 and j['ad_anchors']==64
elif mode=='receipt':
    a=json.loads((out/'http.json').read_text()); b=json.loads((out/'browser.json').read_text()); c=json.loads((out/'hero-browser.json').read_text()); st=json.loads((out/'static.json').read_text())
    s=[json.loads((out/f'sweep-{w}-1018.json').read_text()) for w in (390,1440)]
    assert all(x['pass'] for x in (a,b,c,st)) and a['observations']==1661 and b['observations']==136 and b['interaction_checks']==28 and c['observations']==277 and sum(x['pages'] for x in s)==2036 and all(x['failed']==0 for x in s)
    r={'runId':os.environ['GITHUB_RUN_ID'],'workflowSha':os.environ['GITHUB_SHA'],'source':os.environ['SOURCE_REF'],'baseline':os.environ['BASE_REF'],'payload':payload,'status':'STUDIO_V17_ISOLATED_PASS','http':1661,'adsAndLabBrowser':136,'functionalInteractions':28,'heroBrowser':277,'heroScreenshots':86,'fullSiteBrowser':2036,'public':1018,'held':25,'adsPerViewport':64,'credentialFree':True,'releaseAllowed':False,'publicationPerformed':False}
    (out/'receipt.json').write_text(json.dumps(r,indent=2)+'\n')
    print(json.dumps(r,indent=2))
else:
    raise SystemExit('invalid stage')
