import importlib.util,pathlib,unittest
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
  with self.assertRaises(RuntimeError):w.guard()
if __name__=='__main__':unittest.main(verbosity=2)
