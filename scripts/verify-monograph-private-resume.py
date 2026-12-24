#!/usr/bin/env python3
"""Admit immutable prior local tests plus new actual local art evidence, on a private runner.
No credentials, network, publication or production approval. A successful local receipt
does not establish real Cloudflare edge compatibility or protected deployment authority."""
import argparse,hashlib,json,pathlib,subprocess,sys,os
P=pathlib.Path
PIN={
 'wrangler-bridge-http.json':'0962c578eaeb0d3045bfddc56d1dd45a3601a9e00b2506ee6286fa944b2b97b6',
 'wrangler-final-http.json':'32e5ba97d0b6b995633e538c2f360241bf96d1a2fd5dc182dbae4c9a200baa30',
 'recovery.json':'9ae8ff168d05f5d93758cf97dcf0d263485c58b3a14ab66af68f72c7c73e14da',
 'longterm-input-lock-replay.json':'3eb6c369e22c5aa56f78bcfcffcf450aad627dc916932697015477a991544fce',
 'editorial-workflow-admission-replay.json':'3c77687ff105fdbac759e178f5f3c06c8d0136002aaa74456f837272895e2fb9',
 'wrangler-browser.json':'eee79714cb55d2ed6690417991dd4a312301e6945e212d51b987ce6cce6faa68',
 'composed-semantic.json':'c6a139ea8a38aaf2ccbfed5c7d69d54f423a7f2d6c36307544ed3d74c9e8d21a'
}
def req(q,m):
 if not q:raise SystemExit('HOLD: '+m)
def sha(p):
 with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
def main(a):
 req(os.environ.get('GITHUB_ACTIONS')!='true','this resume admission executes in private workspace only')
 root=P(__file__).resolve().parent.parent
 inputs={k:a.prior/k for k in PIN};inputs['recovery.json']=a.recovery
 receipts={}
 for k,p in inputs.items():
  req(p.is_file(),'missing previous receipt '+k)
  req(sha(p)==PIN[k],'historical receipt drift '+k);receipts[k]=json.loads(p.read_text())
 for mode in ('bridge','final'):
  r=receipts[f'wrangler-{mode}-http.json']
  req(r['mode']==mode and r['runtime']=='Wrangler 4.177.0 local / workerd 1.20261217.1' and r['observations']==r['passed']==1881 and len(r['rows'])==1881 and len({x['path'] for x in r['rows']})==1881 and all(x['pass'] is True for x in r['rows']) and not r['failures'] and r['public']==1018 and r['held']==25 and r['redirects']==4 and r['remote'] is False and r['productionWrites'] is False,'historical Worker receipt invalid')
 r=receipts['recovery.json'];req([(x['stage'],x['observations'],x['passed']) for x in r['steps']]==[('C',6,6),('bridge',171,171),('final',171,171),('bridge',171,171)] and all(len(x['rows'])==x['observations'] and all(y['pass'] is True for y in x['rows']) for x in r['steps']) and r['publicationPerformed'] is False and r['remoteEdge'] is False,'recovery evidence invalid')
 r=receipts['longterm-input-lock-replay.json'];req(r=={'targetPages':542,'exactMatch':542,'differences':[]},'design lock replay invalid')
 r=receipts['editorial-workflow-admission-replay.json'];req(r['status']=='HOLD_EDITORIAL_REVIEW' and len(r['rows'])==7 and all(x['publish'] is False for x in r['rows']) and r['existingPublicationCount']==1018 and r['visualPageCount']==542 and r['manualReReviewRequired'] is True and r['existingLedgerChanged'] is False and r['releaseAllowed'] is False and r['finalPayload']=='003e8ada28d0e38904d0f47c4ec3a7e5e455038ad7a6318bf6401e65e1108906','editorial evidence invalid')
 r=receipts['wrangler-browser.json'];req(r['externalRequestsAllowed']==0 and not r['pageErrors'],'browser evidence invalid')
 r=receipts['composed-semantic.json'];req(r['htmlCompared']==1019 and r['onlyVersionedGuardPathChanged'] is True and r['guardByteExact'] is True and not r['unexpectedDifferences'],'semantic evidence invalid')
 a.output.mkdir(parents=True,exist_ok=True)
 command=[sys.executable,str(root/'scripts/verify-monograph-release-contract.py'),'--baseline',str(a.baseline),'--bridge',str(a.composed/'bridge'),'--final',str(a.composed/'final'),'--preview',str(a.reference),'--floor',str(root/'docs/operations/studio-catalogue-release-floor.json'),'--config',str(root/'wrangler.deploy.jsonc'),'--config-sha','5671b9f62634754f9ed74a321fb87bc5cc1fb337c7bbc2ae9196b25b3d0ffcc3','--art',str(a.art),'--output',str(a.output/'contract.json')]
 p=subprocess.run(command,capture_output=True,text=True);req(p.returncode in (0,2),'contract rejection '+p.stderr)
 c=json.loads((a.output/'contract.json').read_text())
 result={'gate':'LOCAL_PREFLIGHT_COMPLETE_REMOTE_NOT_VERIFIED' if p.returncode==0 else 'HOLD_LOCAL_ART_REMAINS','historicalReceiptHashes':PIN,'httpVerified':3762,'recoveryVerified':519,'approvedDesignPages':542,'editorialCandidatesReviewRequired':7,'artExpected':c['artExpected'],'artPassed':c['artPassed'],'artFailed':c['artFailed'],'artMissing':c['artMissing'],'artRowsSha256':sha(a.art),'contractSha256':sha(a.output/'contract.json'),'resumedEvidence':True,'sameRemoteRun':False,'published':False,'releaseAllowed':False,'externalTransferPerformed':False}
 (a.output/'private-resume-receipt.json').write_text(json.dumps(result,indent=2)+'\n')
 print(json.dumps(result));sys.exit(p.returncode)
if __name__=='__main__':
 p=argparse.ArgumentParser()
 for k in ('baseline','composed','reference','prior','recovery','art','output'):p.add_argument('--'+k,type=P,required=True)
 main(p.parse_args())
