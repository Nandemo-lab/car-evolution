#!/usr/bin/env python3
"""Exact safety-test correction on the reviewed installation, no new secrets or deploy on push.
An input is not independently verified evidence; the protected required reviewer and
the operator's fresh real A8/Free/budget checks before dispatch are mandatory."""
import datetime as dt,json,os,pathlib,subprocess,sys
REPO='Nandemo-lab/car-evolution'
SOURCE='c39c1ee7fc26d88a85fa6cfd2340930a72eb65e2'
ORIGINAL='1ebb4e15c91b29ba0ddda92fa0cc59d747bb7c6f'
BASE='6c3db1a5e270ba33b72ba4739afd77b1e0a7a2c6'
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
 must(head==os.getenv('GITHUB_SHA') and parents==[head,BASE],'transport proof correction must be one commit on pinned reviewed installation')
 must('parent '+ORIGINAL in git('cat-file','-p',BASE).splitlines(),'reviewed correction parent mismatch')
 changes=git('diff','--name-only',BASE,head).splitlines();must(set(changes)=={PREFIX+'test-production-writer.py',PREFIX+'production-entry-check.py',PREFIX+'verify-public-plan.py'},'only exact transport-verifier and guard/test correction allowed')
 modified=git('diff','--diff-filter=M','--name-only',BASE,head).splitlines();must(set(modified)==set(changes),'only existing guard/test modified')
 print('PROTECTED_ENTRY_CONTRACT_PASS_NO_PUBLICATION_AUTHORITY')
if __name__=='__main__':
 try:main()
 except Exception as e:
  print('HOLD: entry check failed: '+(str(e) if type(e) is RuntimeError else type(e).__name__),file=sys.stderr);sys.exit(2)
