#!/usr/bin/env python3
"""Read-only admission and proof binder. No deployment or credential access."""
import argparse, datetime as dt, hashlib, json, os, pathlib, time, urllib.request, zipfile, gzip, re, stat
REPO='Nandemo-lab/car-evolution'
PARENT='871432816cb6f9c805ca5c52d9e64bee88b41a4c'
SOURCE='de64090f01a3f55bc449d6ba1bad2280bf117dc6'
BASE='391c0813e8c10af75e7298bd25c0e338e11e6a04'
WORKER='97fe08a2-6148-4bf7-ab95-2ea40a392e0a'
PAYLOAD='4e05841e3c477ae40494e6580a445e918327977d953ebeada434df9e7f335775'
BASE_PAYLOAD='bdd42a1cf1b8da3c3af78798a43319691170233909bee21c5ab3b36ff3bdbd27'
STAGE=51271942410
STAGE_WORKFLOW='e989f285c208b575e9d6bda59252beec441bf41d'
STAGE_BRANCH='ux/20261223-vehicle-hero-studio-v17'
EDGE_BEACON='a746035b354c9c2434238cb8f6f39c527d954c64656502f95bcf84c0fcba3de8'
AD_EXPIRY=int(dt.datetime(2026,12,30,23,9,tzinfo=dt.timezone.utc).timestamp())
CONTRACT=pathlib.Path(__file__).with_name('isolated-contract.json')
def require(ok,msg):
    if not ok:raise ValueError(msg)
def sha(b):return hashlib.sha256(b).hexdigest()
def read(p):return json.loads(p.read_text())
def request(path):
    req=urllib.request.Request('https://api.github.com/repos/'+REPO+path,headers={'Authorization':'Bearer '+os.environ['GH_TOKEN'],'Accept':'application/vnd.github+json','User-Agent':'CarVista Studio V17 protected proof'})
    with urllib.request.urlopen(req,timeout=20) as res:return json.load(res)
def contract():
    c=read(CONTRACT)
    require(c['runId']==STAGE and c['workflowSha']==STAGE_WORKFLOW and c['source']==SOURCE and c['payload']==PAYLOAD and c['artifactName']=='carvista-studio-v17-isolated-proof','isolated contract mismatch')
    require(type(c['artifactId']) is int and c['artifactId']>0 and re.fullmatch(r'[a-f0-9]{64}',c['archiveSHA256']),'unverified official artifact')
    return c
def environment():
    c=contract()
    require(os.environ['GITHUB_REPOSITORY']==REPO and os.environ['GITHUB_REF']=='refs/heads/main' and os.environ['GITHUB_EVENT_NAME']=='push' and os.environ['GITHUB_RUN_ATTEMPT']=='1','not the explicitly approved one-shot main push')
    e=read(pathlib.Path(os.environ['GITHUB_EVENT_PATH']))
    require(e['before']==PARENT and e['after']==os.environ['GITHUB_SHA'] and e['ref']=='refs/heads/main' and e['repository']['private'] is False,'event mismatch')
    require(os.environ['GITHUB_SHA']==request('/branches/main')['commit']['sha'],'main advanced; HOLD')
    require(request('')['private'] is False,'public standard runner only')
    run=request('/actions/runs/'+str(STAGE))
    require(run['id']==STAGE and run['head_sha']==STAGE_WORKFLOW and run['head_branch']==STAGE_BRANCH and run['event']=='push' and run['conclusion']=='success' and run['run_attempt']==1,'official isolated run not valid')
    art=request('/actions/artifacts/'+str(c['artifactId']))
    require(art['id']==c['artifactId'] and art['name']==c['artifactName'] and art['expired'] is False and art['digest']=='sha256:'+c['archiveSHA256'] and art.get('workflow_run',{}).get('id')==STAGE,'official artifact identity/expiry mismatch')
    require(time.time()<AD_EXPIRY,'ad review expired')
    return {'workflowSha':os.environ['GITHUB_SHA'],'runId':os.environ['GITHUB_RUN_ID'],'attempt':'1','source':SOURCE,'baseline':BASE,'rollbackWorker':WORKER,'payload':PAYLOAD,'baselinePayload':BASE_PAYLOAD,'isolatedRun':STAGE,'isolatedWorkflow':STAGE_WORKFLOW,'artifactId':c['artifactId'],'officialArchiveSHA256':c['archiveSHA256'],'edgeBeaconSHA256':EDGE_BEACON,'expiry':AD_EXPIRY}
def local_receipt(r):
    required={'runId':str(STAGE),'workflowSha':STAGE_WORKFLOW,'source':SOURCE,'baseline':BASE,'payload':PAYLOAD,'status':'STUDIO_V17_ISOLATED_PASS','http':1661,'adsAndLabBrowser':136,'functionalInteractions':28,'heroBrowser':277,'heroScreenshots':86,'fullSiteBrowser':2036,'public':1018,'held':25,'adsPerViewport':64,'credentialFree':True,'releaseAllowed':False,'publicationPerformed':False}
    require(all(r.get(k)==v for k,v in required.items()),'official isolated receipt mismatch')
def official(archive,out):
    c=contract()
    require(sha(archive.read_bytes())==c['archiveSHA256'],'official ZIP hash mismatch')
    out.mkdir(parents=True,exist_ok=True)
    with zipfile.ZipFile(archive) as z:
        require(z.testzip() is None,'corrupt ZIP')
        entries=z.infolist()
        require(len(entries)==len({x.filename for x in entries}),'duplicate archive members')
        require(all(not pathlib.PurePosixPath(x.filename).is_absolute() and '..' not in pathlib.PurePosixPath(x.filename).parts and '\\' not in x.filename and not stat.S_ISLNK(x.external_attr>>16) for x in entries),'unsafe archive member')
        r=json.loads(z.read('receipt.json'));local_receipt(r)
        a=json.loads(z.read('http.json'));b=json.loads(z.read('browser.json'));h=json.loads(z.read('hero-browser.json'));s=json.loads(z.read('static.json'))
        require(a['pass'] is True and a['origin']=='http://127.0.0.1:8763' and a['observations']==1661 and a['source']==SOURCE and a['payload']==PAYLOAD and not a['failures'],'isolated HTTP')
        require(b['pass'] is True and b['observations']==136 and b['interaction_checks']==28 and b['ads_per_width']=={'390':64,'1440':64} and b['external_requests_allowed']==b['real_ad_clicks']==0 and b['ga_proof']['configuration'] is False and b['ga_proof']['compare_event'] is False,'isolated browser')
        require(h['pass'] is True and h['observations']==277 and h['screenshots']==86 and not h['failures'] and h['actualExternalRequests']==0,'hero browser')
        for width in (390,1440):
            k=json.loads(z.read(f'sweep-{width}-1018.json'))
            require(k['pages']==1018 and k['failed']==0 and k['ad_anchors']==k['visible_ad_anchors']==64 and k['external_allowed']==k['ad_clicks']==0,'full sweep')
        require(s['pass'] is True and s['vehiclePages']==43 and s['public']==1018 and s['held']==25 and s['sourcePayloadBefore']==BASE_PAYLOAD and s['sourcePayloadAfter']==PAYLOAD and s['allOriginalAssetsByteExact'] and s['allNonVehiclePagesByteExact'] and s['allOtherVehicleBytesExactExceptGuardOrder'],'static candidate')
        inv=json.loads(gzip.decompress(z.read('candidate-stage-inventory.json.gz')))
        require(len(inv)==len({x[0] for x in inv})==1638,'inventory count')
        hh=hashlib.sha256()
        for p,n,d in sorted(inv,key=lambda x:pathlib.PurePosixPath(x[0]).parts):
            require(type(n) is int and n>=0 and re.fullmatch(r'[a-f0-9]{64}',d),'inventory entry')
            hh.update(f'{p}\t{n}\t{d}\n'.encode())
        require(hh.hexdigest()==PAYLOAD,'inventory hash')
        for name in ['receipt.json','candidate-stage-inventory.json.gz']:
            (out/name).write_bytes(z.read(name))
    print('Official Studio V17 archive admitted',STAGE,c['artifactId'])
def live(r,b,mode):
    candidate=mode=='candidate'
    require(r['origin']=='https://carvista.jp' and r['mode']==mode and r['payload']==(PAYLOAD if candidate else BASE_PAYLOAD) and r['source']==(SOURCE if candidate else BASE) and r['pass'] is True and not r['failures'] and r['observations']==(1661 if candidate else 1619) and r['public']==1018 and r['assets']==(617 if candidate else 575) and r['held']==25 and r['privateManifest']==404 and r['verifiedEdgeBeaconCount']==1044 and r['edgeBeaconSha256']==EDGE_BEACON and len(r['redirects'])==4 and all(x['pass'] and x['status']==308 for x in r['redirects']),'live HTTP gate')
    require(b['origin']=='https://carvista.jp' and b['mode']==mode and b['pass'] is True and not b['failures'] and b['observations']==(136 if candidate else 128) and b['ads_per_width']=={'390':64,'1440':64} and b['interaction_checks']==(28 if candidate else 0) and b['external_requests_allowed']==b['real_ad_clicks']==0,'live browser gate')
    if candidate:
        g=b['ga_proof'];require(g['configuration'] is True and g['compare_event'] is True and g['blocked_ga_requests']>0 and g['actual_ga_transmissions']==0,'canonical GA proof')
def proof_write(root):
    value=environment()
    local_receipt(read(root/'receipt.json'))
    live(read(root/'baseline-http.json'),read(root/'baseline-browser.json'),'baseline')
    files=['receipt.json','candidate-stage-inventory.json.gz','baseline-http.json','baseline-browser.json','baseline-http-rows.json','baseline-browser-rows.json']
    value.update({'checkedAt':int(time.time()),'files':{p:sha((root/p).read_bytes()) for p in files},'releaseAllowed':False,'publicationPerformed':False,'status':'SAME_RUN_PREAPPROVAL_PASS'})
    (root/'proof.json').write_text(json.dumps(value,indent=2)+'\n')
def proof_verify(root):
    value=environment();proof=read(root/'proof.json')
    require(all(proof.get(k)==v for k,v in value.items()),'different run or source')
    require(proof['status']=='SAME_RUN_PREAPPROVAL_PASS' and proof['releaseAllowed'] is False and proof['publicationPerformed'] is False and 0<=time.time()-proof['checkedAt']<=7200,'proof expired')
    expected={'receipt.json','candidate-stage-inventory.json.gz','baseline-http.json','baseline-browser.json','baseline-http-rows.json','baseline-browser-rows.json'}
    require(set(proof['files'])==expected,'proof file set')
    for p,h in proof['files'].items():require(sha((root/p).read_bytes())==h,'proof bytes drift '+p)
    local_receipt(read(root/'receipt.json'));live(read(root/'baseline-http.json'),read(root/'baseline-browser.json'),'baseline')
    print('Bound current same-run proof verified')
def main():
    p=argparse.ArgumentParser();s=p.add_subparsers(dest='command',required=True)
    for cmd in ('env','write','verify','live-candidate','live-baseline'):
        a=s.add_parser(cmd)
        if cmd!='env':a.add_argument('root',type=pathlib.Path)
    a=s.add_parser('official');a.add_argument('archive',type=pathlib.Path);a.add_argument('output',type=pathlib.Path)
    a=p.parse_args()
    if a.command=='env':print(json.dumps(environment()))
    elif a.command=='official':official(a.archive,a.output)
    elif a.command=='write':proof_write(a.root)
    elif a.command=='verify':proof_verify(a.root)
    else:live(read(a.root/'http.json'),read(a.root/'browser.json'),a.command.split('-')[1])
if __name__=='__main__':main()
