#!/usr/bin/env python3
import importlib.util,pathlib,tempfile,unittest
spec=importlib.util.spec_from_file_location('gate',pathlib.Path(__file__).with_name('heritage-admission.py'))
gate=importlib.util.module_from_spec(spec);spec.loader.exec_module(gate)
class SafetyTests(unittest.TestCase):
 def test_bad_routes(self):
  for bad in ('//example.com','/../file','/a/../file','/a?x=1','/a#part','/a\\b','x'):
   with self.subTest(bad=bad),self.assertRaises(gate.Rejected):gate.rel(bad)
 def test_root(self):self.assertEqual(gate.rel('/'),'index.html')
 def test_duplicate(self):
  with self.assertRaises(gate.Rejected):gate.unique(['/a','/a'],2,'test')
 def test_missing(self):
  with self.assertRaises(gate.Rejected):gate.exact_keys([1],{1,2},'test')
 def test_wrong_keys(self):
  with self.assertRaises(gate.Rejected):gate.exact_keys([1,3],{1,2},'test')
 def test_duplicate_exact_keys(self):
  with self.assertRaises(gate.Rejected):gate.exact_keys([1,1,2],{1,2},'test')
 def test_worker_drift_fails_before_inputs(self):
  with self.assertRaisesRegex(gate.Rejected,'worker pin drift'):gate.run(None,None,None,None,None,'unrelated',gate.MAIN)
 def test_main_drift_fails_before_inputs(self):
  with self.assertRaisesRegex(gate.Rejected,'main drift'):gate.run(None,None,None,None,None,gate.WORKER,'drift')
 def test_receipt_corruption(self):
  with tempfile.TemporaryDirectory() as d:
   p=pathlib.Path(d)/'archive.zip';p.write_bytes(b'tampered')
   with self.assertRaisesRegex(gate.Rejected,'receipt SHA256 mismatch'):gate.verify_receipt(p)
 def test_inventory_content(self):
  with tempfile.TemporaryDirectory() as d:
   p=pathlib.Path(d);(p/'file').write_text('original')
   a=gate.inventory(p);(p/'file').write_text('modified');self.assertNotEqual(a,gate.inventory(p))
 def test_inventory_symlink(self):
  with tempfile.TemporaryDirectory() as d:
   p=pathlib.Path(d);(p/'file').write_text('original');(p/'alias').symlink_to(p/'file')
   with self.assertRaisesRegex(gate.Rejected,'symlink'):gate.inventory(p)
 def test_manifest_exclusion(self):
  with tempfile.TemporaryDirectory() as d:
   p=pathlib.Path(d);(p/'file').write_text('original');a=gate.inventory(p)
   (p/'phase-n-release-manifest.json').write_text('changed');self.assertEqual(a,gate.inventory(p))
if __name__=='__main__':unittest.main(verbosity=2)
