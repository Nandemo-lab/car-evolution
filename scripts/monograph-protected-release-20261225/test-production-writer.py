import importlib.util,os,pathlib,unittest
from unittest.mock import patch
P=pathlib.Path(__file__).resolve().parent
sp=importlib.util.spec_from_file_location('writer',P/'production-writer.py');w=importlib.util.module_from_spec(sp);sp.loader.exec_module(w)
C=w.C; B='11111111-1111-1111-1111-111111111111'; F='22222222-2222-2222-2222-222222222222'; X='33333333-3333-3333-3333-333333333333'
def base(**kw):return dict({'original':C,'bridgeAttempted':False,'finalAttempted':False,'bridgeVerified':False,'bridgeVersion':B,'bridgeMessage':'B','finalMessage':'F'},**kw)
def attrib(v,m):return (v,m) in ((B,'B'),(F,'F'))
class Safety(unittest.TestCase):
 def decide(self,s,v):return w.rollback_decision(s,v,attrib)
 def test_no_attempt(self):self.assertEqual(self.decide(base(),C),(C,False))
 def test_no_attempt_foreign(self):
  with self.assertRaises(RuntimeError):self.decide(base(),X)
 def test_bridge_not_accepted(self):self.assertEqual(self.decide(base(bridgeAttempted=True),C),(C,False))
 def test_bridge_attributed(self):self.assertEqual(self.decide(base(bridgeAttempted=True),B),(C,True))
 def test_bridge_foreign(self):
  with self.assertRaises(RuntimeError):self.decide(base(bridgeAttempted=True),X)
 def test_final_not_accepted(self):self.assertEqual(self.decide(base(bridgeAttempted=True,finalAttempted=True,bridgeVerified=True),B),(B,False))
 def test_final_attributed(self):self.assertEqual(self.decide(base(bridgeAttempted=True,finalAttempted=True,bridgeVerified=True),F),(B,True))
 def test_final_never_C(self):
  with self.assertRaises(RuntimeError):self.decide(base(bridgeAttempted=True,finalAttempted=True,bridgeVerified=True),C)
 def test_final_foreign(self):
  with self.assertRaises(RuntimeError):self.decide(base(bridgeAttempted=True,finalAttempted=True,bridgeVerified=True),X)
 def test_final_no_bridge_proof(self):
  with self.assertRaises(RuntimeError):self.decide(base(bridgeAttempted=True,finalAttempted=True),F)
 def test_final_missing_bridge(self):
  with self.assertRaises(RuntimeError):self.decide(base(bridgeAttempted=True,finalAttempted=True,bridgeVerified=True,bridgeVersion=None),F)
 def test_wrong_original(self):
  with self.assertRaises(RuntimeError):self.decide(base(original=X),C)
 def test_invalid_version(self):
  with self.assertRaises(RuntimeError):self.decide(base(),'invalid')
 def test_guard_denies_local(self):
  # Explicitly emulate a local process even when this test runs within Actions.
  with patch.dict(os.environ,{},clear=True),self.assertRaises(RuntimeError):w.guard()
 def test_guard_denies_retry(self):
  env={'GITHUB_ACTIONS':'true','GITHUB_REPOSITORY':w.REPO,'GITHUB_REF':'refs/heads/main','GITHUB_EVENT_NAME':'workflow_dispatch','GITHUB_RUN_ATTEMPT':'2'}
  with patch.dict(os.environ,env,clear=True),self.assertRaisesRegex(RuntimeError,'not authorized protected main dispatch'):w.guard()
 def test_guard_denies_wrong_workflow(self):
  env={'GITHUB_ACTIONS':'true','GITHUB_REPOSITORY':w.REPO,'GITHUB_REF':'refs/heads/main','GITHUB_EVENT_NAME':'workflow_dispatch','GITHUB_RUN_ATTEMPT':'1','GITHUB_WORKFLOW_REF':'unexpected'}
  with patch.dict(os.environ,env,clear=True),self.assertRaisesRegex(RuntimeError,'workflow identity drift'):w.guard()
class ExactEdgeTransport(unittest.TestCase):
 def setUp(self):
  self.ref=b'<html><body>expected</body></html>';self.n=len(self.ref);self.h=w.verify.sha(self.ref)
  self.beacon=b'<script src="https://static.cloudflareinsights.com/beacon.min.js"></script>\n'
  self.actual=self.ref.replace(b'</body>',self.beacon+b'</body>')
 def match(self,data,ctype='text/html',remote=True):
  with patch.object(w.verify,'CF_BEACON_BYTES',len(self.beacon)),patch.object(w.verify,'CF_BEACON_SHA',w.verify.sha(self.beacon)):
   return w.verify.body_matches(data,self.n,self.h,ctype,remote)[0]
 def test_raw_exact(self):self.assertTrue(self.match(self.ref))
 def test_pinned_beacon_only(self):self.assertTrue(self.match(self.actual))
 def test_local_stays_strict(self):self.assertFalse(self.match(self.actual,remote=False))
 def test_non_html_stays_strict(self):self.assertFalse(self.match(self.actual,'application/json'))
 def test_mutated_content_denied(self):self.assertFalse(self.match(self.actual.replace(b'expected',b'changed!')))
 def test_changed_beacon_denied(self):self.assertFalse(self.match(self.actual.replace(b'.min.js',b'.bad.js')))
 def test_duplicate_beacon_denied(self):self.assertFalse(self.match(self.actual.replace(b'</body>',self.beacon+b'</body>')))
 def test_moved_beacon_denied(self):self.assertFalse(self.match(self.beacon+self.ref))
if __name__=='__main__':unittest.main(verbosity=2)
