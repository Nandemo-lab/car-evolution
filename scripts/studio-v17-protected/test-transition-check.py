#!/usr/bin/env python3
"""Offline incident fixtures extracted from exact, digest-verified artifacts."""
import gzip,hashlib,importlib.util,json,pathlib,sys,unittest,zipfile
HERE=pathlib.Path(__file__).resolve().parent
spec=importlib.util.spec_from_file_location('transition',HERE/'transition-check.py')
t=importlib.util.module_from_spec(spec);spec.loader.exec_module(t)
PRE=pathlib.Path(sys.argv[1]) if len(sys.argv)>1 else None
RESULT=pathlib.Path(sys.argv[2]) if len(sys.argv)>2 else None
sys.argv=[sys.argv[0]]
def durable_fixtures():
 f=json.loads((HERE/'transition-incident-fixture.json').read_text())
 return ({n:tuple(v) for n,v in f['candidate'].items()},{n:tuple(v) for n,v in f['baseline'].items()},f['old404'],f['publishFailures'],f['rollbackFailures'])
def fixtures():
 if PRE is None and RESULT is None:return durable_fixtures()
 assert PRE is not None and RESULT is not None
 assert hashlib.sha256(PRE.read_bytes()).hexdigest()=='473e51dbf2d0596acd5a07a2c121c4bb303ab7f151ad49c6281e6bf1aea69179'
 assert hashlib.sha256(RESULT.read_bytes()).hexdigest()=='c0bf63fa76d893466718772afa9bac071a0a74382e7db6e76958300fb2a76197'
 with zipfile.ZipFile(PRE) as z:
  rows=json.loads(z.read('baseline-http-rows.json'))
  candidate={n:(size,h) for n,size,h in json.loads(gzip.decompress(z.read('candidate-stage-inventory.json.gz')))}
 baseline={r['path'].lstrip('/') or 'index.html':(r['bytes'],r['sha256']) for r in rows if r['status']==200}
 error=next(r for r in rows if r['status']==404)
 baseline['404.html']=(error['bytes'],error['sha256'])
 with zipfile.ZipFile(RESULT) as z:
  before=json.loads(z.read('live/http.json'))['failures']; after=json.loads(z.read('restored/http.json'))['failures']
 # The durable fixture retains only the 85 changed files and official 404.
 c,b,e,old,new=durable_fixtures()
 assert all(candidate[k]==v for k,v in c.items()) and all(baseline[k]==v for k,v in b.items())
 assert all(error[k]==v for k,v in e.items()) and old==before and new==after
 return candidate,baseline,error,before,after
class Tests(unittest.TestCase):
 def setUp(self):self.c,self.b,self.err,self.before,self.after=fixtures()
 def test_exact_incident_old_html_and_new_asset404(self):
  self.assertEqual(len(self.before),20)
  for r in self.before:
   name=r['path'].lstrip('/')
   if r['status']==404:
    self.assertEqual(r['rawSha256'],self.err['rawSha256'])
    size,h=self.err['bytes'],self.err['sha256']
   else:size,h=r['bytes'],r['sha256']
   self.assertEqual(t.classify_observed(name,r['status'],size,h,True,self.c,self.b),'previous',name)
 def test_exact_incident_rollback(self):
  self.assertEqual(len(self.after),3)
  for r in self.after:
   name=r['path'].lstrip('/')
   self.assertEqual(t.classify_observed(name,r['status'],r['bytes'],r['sha256'],True,self.b,self.c),'previous')
 def test_every_changed_path_both_directions(self):
  self.assertEqual(len(t.changed_paths(self.c,self.b)),85)
  for target,previous in ((self.c,self.b),(self.b,self.c)):
   for n in t.changed_paths(target,previous):
    self.assertEqual(t.classify_observed(n,*t.expected(target,n),True,target,previous),'target')
    self.assertEqual(t.classify_observed(n,*t.expected(previous,n),True,target,previous),'previous')
    self.assertEqual(t.classify_observed(n,*t.expected(target,n),False,target,previous),'unknown')
    st,sz,h=t.expected(target,n)
    self.assertEqual(t.classify_observed(n,st,sz,'0'*64,True,target,previous),'unknown')
    self.assertEqual(t.classify_observed(n,500,sz,h,True,target,previous),'unknown')
 def test_two_passes_after_mix(self):
  time=[0];records=[]
  def probe(n,a,b):return {'verdict':'previous' if time[0]==0 else 'target'}
  self.assertEqual(t.converge(self.c,self.b,probe,records.append,lambda s:time.__setitem__(0,time[0]+s),lambda:time[0]),3)
  self.assertEqual([r['counts']['target'] for r in records],[0,85,85])
 def test_reset_on_reappearance(self):
  time=[0]; records=[]
  def probe(n,a,b):return {'verdict':'previous' if time[0]==15 else 'target'}
  self.assertEqual(t.converge(self.c,self.b,probe,records.append,lambda s:time.__setitem__(0,time[0]+s),lambda:time[0]),4)
 def test_unknown_fails_immediately(self):
  time=[0];records=[]
  with self.assertRaisesRegex(ValueError,'unrecognized'):
   t.converge(self.c,self.b,lambda n,a,b:{'verdict':'unknown'},records.append,lambda s:time.__setitem__(0,time[0]+s),lambda:time[0])
  self.assertEqual(len(records),1);self.assertEqual(time[0],0)
 def test_unresolved_stops_on_deadline(self):
  time=[0];records=[]
  with self.assertRaisesRegex(ValueError,'deadline'):
   t.converge(self.c,self.b,lambda n,a,b:{'verdict':'previous'},records.append,lambda s:time.__setitem__(0,time[0]+s),lambda:time[0],deadline_seconds=30)
  self.assertEqual(len(records),2);self.assertEqual(time[0],30)
 def test_bad_scope_rejected(self):
  c=dict(self.c);c['other.html']=(123,'0'*64)
  with self.assertRaisesRegex(ValueError,'unexpected transition paths'):t.changed_paths(c,self.b)
if __name__=='__main__':unittest.main(verbosity=2)
