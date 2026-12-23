#!/usr/bin/env python3
import importlib.util,pathlib,unittest,copy
S=importlib.util.spec_from_file_location('release',pathlib.Path(__file__).with_name('asset-first-release.py'));m=importlib.util.module_from_spec(S);S.loader.exec_module(m)
A=m.ORIGINAL;B='11111111-1111-1111-1111-111111111111';C='22222222-2222-2222-2222-222222222222';D='33333333-3333-3333-3333-333333333333'
def state(**kw):
 s={'original':A,'bridgeAttempted':False,'candidateAttempted':False,'rollbackAttempted':False};s.update(kw);return s
def yes(v,message):return (v,message) in ((B,'B'),(C,'C'))
def bridge(**kw):
 s=state(bridgeAttempted=True,bridgeMessage='B',bridgeVersion=B);s.update(kw);return s
def candidate(**kw):
 s=bridge(bridgeConfirmed=True,candidateAttempted=True,candidateMessage='C',candidateVersion=C);s.update(kw);return s
class Faults(unittest.TestCase):
 def test_no_attempt(self):self.assertEqual(m.rollback_decision(state(),A,yes),(A,False))
 def test_unrelated_before_attempt(self):
  with self.assertRaises(ValueError):m.rollback_decision(state(),D,yes)
 def test_bridge_command_failed_no_write(self):self.assertEqual(m.rollback_decision(bridge(),A,yes),(A,False))
 def test_bridge_active_failure(self):self.assertEqual(m.rollback_decision(bridge(),B,yes),(A,True))
 def test_bridge_unknown_version_but_attributed(self):
  s=bridge();s.pop('bridgeVersion');self.assertEqual(m.rollback_decision(s,B,yes),(A,True))
 def test_bridge_foreign(self):
  with self.assertRaises(ValueError):m.rollback_decision(bridge(),D,yes)
 def test_bridge_message_drift(self):
  with self.assertRaises(ValueError):m.rollback_decision(bridge(),B,lambda *_:False)
 def test_candidate_admission_needs_bridge(self):self.assertFalse(m.can_publish_candidate(bridge()))
 def test_candidate_admission_valid(self):self.assertTrue(m.can_publish_candidate(bridge(bridgeConfirmed=True)))
 def test_attempt_consumed(self):self.assertFalse(m.can_publish_candidate(candidate()))
 def test_candidate_failed_no_write(self):self.assertEqual(m.rollback_decision(candidate(),B,yes),(B,False))
 def test_candidate_active_failure(self):self.assertEqual(m.rollback_decision(candidate(),C,yes),(B,True))
 def test_candidate_unknown_version_but_attributed(self):
  s=candidate();s.pop('candidateVersion');self.assertEqual(m.rollback_decision(s,C,yes),(B,True))
 def test_candidate_never_returns_original(self):
  with self.assertRaises(ValueError):m.rollback_decision(candidate(),A,yes)
 def test_candidate_foreign(self):
  with self.assertRaises(ValueError):m.rollback_decision(candidate(),D,yes)
 def test_candidate_message_drift(self):
  with self.assertRaises(ValueError):m.rollback_decision(candidate(),C,lambda *_:False)
 def test_rollback_once(self):
  with self.assertRaises(ValueError):m.rollback_decision(candidate(rollbackAttempted=True),C,yes)
 def test_candidate_without_verified_bridge(self):
  with self.assertRaises(ValueError):m.rollback_decision(candidate(bridgeConfirmed=False),C,yes)
 def test_bad_uuid(self):
  with self.assertRaises(ValueError):m.rollback_decision(candidate(),'invalid',yes)
if __name__=='__main__':unittest.main(verbosity=2)
