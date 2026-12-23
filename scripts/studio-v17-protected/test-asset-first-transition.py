#!/usr/bin/env python3
"""Fault injection for read-only transition. No network, no credentials."""
import gzip,importlib.util,json,pathlib,tempfile,unittest
from unittest.mock import patch
s=importlib.util.spec_from_file_location('asset',pathlib.Path(__file__).with_name('asset-first.py'));m=importlib.util.module_from_spec(s);s.loader.exec_module(m)
NAMES=[r[0] for r in m.CONTRACT['newImages']+m.CONTRACT['changedHTML']]
IMG=m.CONTRACT['newImages'][0][0]
HTML=m.CONTRACT['changedHTML'][0][0]
class Transition(unittest.TestCase):
 def setUp(self):
  self.tmp=tempfile.TemporaryDirectory();self.root=pathlib.Path(self.tmp.name);self.out=self.root/'out.json'
  self.clock=0
 def tearDown(self):self.tmp.cleanup()
 def run_case(self,src,dst,behavior,cycles=3,deadline=100):
  counter={'calls':0}
  def fake(origin,n,target,previous):
   k=counter['calls']//85;counter['calls']+=1
   status,val=behavior(k,n)
   return {'path':'/'+n,'status':status,'classification':val}
  def sleep(n):self.clock+=n
  with patch.object(m,'check_inventories',return_value={}),patch.object(m.live,'inventory',return_value={}),patch.object(m.live,'payload_hash',return_value=m.B),patch.object(m,'classify',side_effect=fake),patch.object(m.time,'sleep',side_effect=sleep),patch.object(m.time,'monotonic',side_effect=lambda:self.clock):
   return m.transition(self.root,src,dst,self.out,'http://127.0.0.1:1',wait=20,cycles=cycles,deadline=deadline)
 def test_bridge_old_404_transient_then_exact(self):
  self.run_case('baseline','bridge',lambda k,n:(404,'previous') if k<1 and n==IMG else (200,'target'))
  self.assertEqual(json.loads(self.out.read_text())['consecutiveExactRounds'],3)
 def test_candidate_prior_html_transient_then_exact(self):
  self.run_case('bridge','candidate',lambda k,n:(200,'previous') if k<1 and n==HTML else (200,'target'))
  self.assertEqual(len(json.loads(self.out.read_text())['scans']),4)
 def test_missing_image_fails_even_if_prior_recognized_during_candidate(self):
  with self.assertRaisesRegex(ValueError,'asset unavailable'):self.run_case('bridge','candidate',lambda k,n:(404,'previous') if n==IMG else (200,'target'))
 def test_rollback_same_asset_requirement(self):
  with self.assertRaisesRegex(ValueError,'asset unavailable'):self.run_case('candidate','bridge',lambda k,n:(404,'previous') if n==IMG else (200,'target'))
 def test_unknown_fails_immediately(self):
  with self.assertRaisesRegex(ValueError,'unknown'):self.run_case('baseline','bridge',lambda k,n:(500,'unknown') if n==IMG else (200,'target'))
  self.assertEqual(len(json.loads(self.out.read_text())['scans']),1)
 def test_streak_reset(self):
  self.run_case('bridge','candidate',lambda k,n:(200,'previous') if k==1 and n==HTML else (200,'target'))
  self.assertEqual(len(json.loads(self.out.read_text())['scans']),5)
 def test_deadline_no_success(self):
  with self.assertRaisesRegex(ValueError,'bounded'):self.run_case('bridge','candidate',lambda k,n:(200,'previous') if n==HTML else (200,'target'),deadline=60)
 def test_c_to_a_forbidden(self):
  with self.assertRaisesRegex(ValueError,'invalid transition'):self.run_case('candidate','baseline',lambda k,n:(200,'target'))
 def test_bad_mime(self):
  with patch.object(m.live,'http',return_value=(200,{'content-type':'text/plain'},b'webp')):
   with self.assertRaisesRegex(ValueError,'MIME'):m.classify('http://127.0.0.1:1',IMG,{},{})
 def test_exact_asset_hash(self):
  h=m.live.sha(b'webp');inv={IMG:(4,h)}
  with patch.object(m.live,'http',return_value=(200,{'content-type':'image/webp'},b'webp')):
   self.assertEqual(m.classify('http://127.0.0.1:1',IMG,inv,inv)['classification'],'target')
 def test_undeclared_body(self):
  inv={IMG:(4,m.live.sha(b'webp'))}
  with patch.object(m.live,'http',return_value=(200,{'content-type':'image/webp'},b'fake')):
   self.assertEqual(m.classify('http://127.0.0.1:1',IMG,inv,inv)['classification'],'unknown')
if __name__=='__main__':unittest.main(verbosity=2)
