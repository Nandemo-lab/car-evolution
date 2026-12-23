#!/usr/bin/env python3
"""Read-only inventory check: fail on unreviewed writer, altered stub or workflow."""
import argparse,hashlib,json,pathlib
MANIFEST_SHA256='62dbb3fa776e7cb1bd7cec7a3201bd50fdb3943dfbf333fac5ba2619aff59fb3'
def inspect(root,manifest):
 root=pathlib.Path(root);raw=pathlib.Path(manifest).read_bytes()
 if hashlib.sha256(raw).hexdigest()!=MANIFEST_SHA256:raise ValueError('workflow approval manifest changed')
 data=json.loads(raw);expected=data['workflowSha256'];retired=set(data['retired'])
 files={p.name:p for p in (root/'.github/workflows').iterdir() if p.is_file() and p.suffix in ('.yaml','.yml')}
 if len(retired)!=24 or set(files)!=set(expected) or data['activeWriterAllowed']!=[]:raise ValueError('unexpected production workflow inventory')
 for name,p in files.items():
  s=p.read_bytes()
  if hashlib.sha256(s).hexdigest()!=expected[name]:raise ValueError('unreviewed workflow change: '+name)
  if any(token in s for token in (b'CARVISTA_CF_DEPLOY_TOKEN',b'CF_API_TOKEN',b'wrangler deploy',b'wrangler versions deploy',b'wrangler rollback')) or b'environment: carvista-production' in s:
   raise ValueError('unexpected production credential or writer '+name)
  if name in retired:
   if any(t in s for t in (b'secrets.',b'environment:',b'push:',b'actions/checkout',b'wrangler')) or b'exit 1' not in s:raise ValueError('retired workflow regained executable writer '+name)
 return {'pass':True,'retired':len(retired),'workflows':len(files),'activeWriterAllowed':[]}
if __name__=='__main__':
 pa=argparse.ArgumentParser();pa.add_argument('--root',type=pathlib.Path,default=pathlib.Path(__file__).resolve().parents[1]);a=pa.parse_args()
 print(json.dumps(inspect(a.root,a.root/'docs/operations/studio-retired-production-workflows-20261224.json')))
