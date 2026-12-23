#!/usr/bin/env python3
"""Read-only admission regressions; optional actual evidence archive fixture."""
import importlib.util,json,pathlib,tempfile,unittest,unittest.mock as mock
HERE=pathlib.Path(__file__).parent
spec=importlib.util.spec_from_file_location('asset_first_proof',HERE/'asset-first-proof.py')
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
class Gate(unittest.TestCase):
 def setUp(self):
  self.c=m.contract()
  self.r={'status':'ASSET_FIRST_ISOLATED_PASS','runId':str(self.c['runId']),'workflowSha':self.c['workflowSha'],'source':self.c['source'],'baseline':self.c['baseline'],'A':m.first.A,'B':m.first.B,'C':m.first.C,'http':4941,'adBrowser':392,'mixedBrowser':344,'realAdClicks':0,'externalBrowserRequests':0,'publicationPerformed':False,'releaseAllowed':False}
 def test_valid_receipt(self):m.receipt(self.r,self.c)
 def test_bad_receipts(self):
  for k,v in [('http',4940),('adBrowser',391),('mixedBrowser',343),('realAdClicks',1),('publicationPerformed',True),('releaseAllowed',True),('source','unverified'),('B',m.first.A),('externalBrowserRequests',1),('runId','foreign')]:
   with self.subTest(k=k),self.assertRaises(ValueError):m.receipt({**self.r,k:v},self.c)
 def test_archive_wrong_digest(self):
  with tempfile.TemporaryDirectory() as d:
   p=pathlib.Path(d)/'invalid.zip';p.write_bytes(b'not the approved archive')
   with self.assertRaisesRegex(ValueError,'archive digest'):m.archive(p,pathlib.Path(d)/'out')
 def test_proof_file_drift_and_age(self):
  now=100000
  base={'freeCheckedAt':now-400}
  with tempfile.TemporaryDirectory() as d:
   p=pathlib.Path(d);files={n:m.old.sha(b'{}') for n in m.FILES}
   for n in files:(p/n).write_bytes(b'{}')
   s={**base,'checkedAt':now-500,'status':'ASSET_FIRST_SAME_RUN_PREAPPROVAL_PASS','releaseAllowed':False,'publicationPerformed':False,'files':files}
   def put(): (p/'asset-first-proof.json').write_text(json.dumps(s))
   with mock.patch.object(m,'env',return_value=base),mock.patch.object(m.time,'time',return_value=now),mock.patch.object(m.old,'local_receipt'),mock.patch.object(m.old,'live'),mock.patch.object(m,'receipt'):
    put();m.verify(p,True)
    (p/'receipt.json').write_bytes(b'changed')
    with self.assertRaisesRegex(ValueError,'bytes drift'):m.verify(p,True)
    (p/'receipt.json').write_bytes(b'{}')
    s['checkedAt']=now-4501;put()
    with self.assertRaisesRegex(ValueError,'proof age'):m.verify(p,True)
    s['checkedAt']=now-1;s['releaseAllowed']=True;put()
    with self.assertRaisesRegex(ValueError,'different run'):m.verify(p,True)
 def test_free_budget_bounded(self):
  now=self.c['freeCheckedAt']+60
  def request(path):
   if path.startswith('/actions/runs/'):return {'id':self.c['runId'],'head_sha':self.c['workflowSha'],'head_branch':m.BRANCH,'event':'push','conclusion':'success','run_attempt':1}
   return {'id':self.c['artifactId'],'name':m.NAME,'expired':False,'digest':'sha256:'+self.c['archiveSHA256'],'workflow_run':{'id':self.c['runId']}}
  with mock.patch.object(m.old,'environment',return_value={}),mock.patch.object(m.old,'request',side_effect=request),mock.patch.object(m.time,'time',return_value=now):
   m.env()
   for delta in ({'freeUsed':50001},{'freePlan':'Paid'},{'freeCheckedAt':now-7201},{'freeLimit':100001}):
    with self.subTest(delta=delta),mock.patch.object(m,'contract',return_value={**self.c,**delta}),self.assertRaisesRegex(ValueError,'free budget'):m.env()
if __name__=='__main__':unittest.main()
