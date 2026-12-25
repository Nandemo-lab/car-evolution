#!/usr/bin/env python3
"""One exact new workflow installation commit, no new secrets or deployment on push.
An input is not independently verified evidence; the protected required reviewer and
the operator's fresh real A8/Free/budget checks before dispatch are mandatory."""
import datetime as dt,json,os,pathlib,subprocess,sys
REPO='Nandemo-lab/car-evolution'
SOURCE='c39c1ee7fc26d88a85fa6cfd2340930a72eb65e2'
BASE='253bc25bbd5e478275475e29416c20de6a0ee1f4'
PREFIX='scripts/monograph-protected-release-20261225/'
FLOW='.github/workflows/carvista-monograph-protected-20261225.yml'
FILES={'derive-c-guard.mjs','reconstruct-public.py','verify-public-plan.py','public-C-inventory-00.b64','public-C-inventory-01.b64','public-C-inventory-02.b64','production-writer.py','test-production-writer.py','browser-public-check.py','production-entry-check.py','package.json','package-lock.json'}
def must(v,msg):
 if not v:raise RuntimeError(msg)
def main():
 must(os.getenv('GITHUB_ACTIONS')=='true' and os.getenv('GITHUB_REPOSITORY')==REPO and os.getenv('GITHUB_REF')=='refs/heads/main' and os.getenv('GITHUB_EVENT_NAME')=='workflow_dispatch' and os.getenv('GITHUB_RUN_ATTEMPT')=='1','wrong run')
 must(os.getenv('GITHUB_WORKFLOW_REF')==REPO+'/'+FLOW+'@refs/heads/main','unexpected workflow')
 e=json.loads(pathlib.Path(os.environ['GITHUB_EVENT_PATH']).read_text());i=e['inputs']
 must(e['repository']['private'] is False and i['candidate']==SOURCE and i['owner_confirmation']=='OWNER_APPROVED_CARVISTA_MONOGRAPH_C39C1EE','owner confirmation input mismatch')
 must(i['ad_receipt_blob']=='eb7cc998aebb2a542215e86dde71c388708d8006','exact public A8 receipt blob')
 stamp=dt.datetime.fromisoformat(i['fresh_operator_check_utc'].replace('Z','+00:00'));now=dt.datetime.now(dt.timezone.utc)
 must(stamp.tzinfo is not None and 0<=(now-stamp).total_seconds()<=6*3600,'fresh authenticated A8 / Free / zero-budget operator check expired')
 # Stop before old live ad contract expires; re-authorize a new reviewed candidate if stale.
 must(now<dt.datetime.fromisoformat('2026-12-30T23:09:00+00:00'),'previous live ad review deadline passed')
 def git(*a):return subprocess.check_output(['git',*a],text=True).strip()
 head=git('rev-parse','HEAD');parents=git('rev-list','--parents','-n','1','HEAD').split()
 must(head==os.getenv('GITHUB_SHA') and parents==[head,BASE],'installation must be one reviewed commit on pinned unchanged main')
 changes=git('diff','--name-only',BASE,head).splitlines();must(set(changes)=={FLOW}|{PREFIX+f for f in FILES},'unexpected source or configuration changes')
 added=git('diff','--diff-filter=A','--name-only',BASE,head).splitlines();must(set(added)==set(changes),'no old files touched')
 print('PROTECTED_ENTRY_CONTRACT_PASS_NO_PUBLICATION_AUTHORITY')
if __name__=='__main__':
 try:main()
 except Exception as e:
  print('HOLD: entry check failed: '+(str(e) if type(e) is RuntimeError else type(e).__name__),file=sys.stderr);sys.exit(2)
