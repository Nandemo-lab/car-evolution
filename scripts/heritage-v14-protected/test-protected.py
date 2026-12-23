import copy,importlib.util,os,pathlib,tempfile,unittest
DIR=pathlib.Path(__file__).resolve().parent
def load(name,filename):
 spec=importlib.util.spec_from_file_location(name,DIR/filename);mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod);return mod
p=load('proof','proof.py');cf=load('cf','cf-state.py');l=load('live','live-check.py')
class TestProtected(unittest.TestCase):
 def test_worker_only(self):
  original=cf.get
  try:
   cf.get=lambda path:{'deployments':[{'versions':[{'percentage':100,'version_id':p.WORKER}]}]}
   self.assertEqual(cf.active(),p.WORKER)
   cf.get=lambda path:{'deployments':[{'versions':[{'percentage':90,'version_id':p.WORKER}]}]}
   with self.assertRaises(ValueError):cf.active()
   cf.get=lambda path:{'deployments':[{'versions':[{'percentage':50,'version_id':p.WORKER},{'percentage':50,'version_id':p.WORKER}]}]}
   with self.assertRaises(ValueError):cf.active()
  finally:cf.get=original
 def test_live_gate(self):
  http={'origin':'https://carvista.jp','mode':'candidate','payload':p.GA,'source':p.SOURCE,'pass':True,'failures':[],'observations':1619,'public':1018,'assets':575,'held':25,'privateManifest':404,'verifiedEdgeBeaconCount':1044,'edgeBeaconSha256':p.EDGE_BEACON,'redirects':[{'pass':True,'status':308}]*4}
  browser={'origin':'https://carvista.jp','mode':'candidate','pass':True,'failures':[],'observations':136,'ads_per_width':{'390':64,'1440':64},'interaction_checks':28,'external_requests_allowed':0,'real_ad_clicks':0,'ga_proof':{'configuration':True,'compare_event':True,'blocked_ga_requests':1,'actual_ga_transmissions':0}}
  p.live(http,browser,'candidate')
  for key,val in [('observations',1618),('payload',p.BASE_DIGEST),('privateManifest',200),('public',1017),('held',24),('verifiedEdgeBeaconCount',1043),('edgeBeaconSha256','bad'),('origin','http://127.0.0.1:4191')]:
   bad=copy.deepcopy(http);bad[key]=val
   with self.assertRaises(ValueError):p.live(bad,browser,'candidate')
  for key,val in [('ads_per_width',{'390':63,'1440':64}),('real_ad_clicks',1),('external_requests_allowed',1),('interaction_checks',27)]:
   bad=copy.deepcopy(browser);bad[key]=val
   with self.assertRaises(ValueError):p.live(http,bad,'candidate')
  bad=copy.deepcopy(browser);bad['ga_proof']['compare_event']=False
  with self.assertRaises(ValueError):p.live(http,bad,'candidate')
 def test_exact_edge_logic(self):
  beacon=b'<script defer src="https://static.cloudflareinsights.com/beacon.min.js/fixture"></script>\n'
  raw=b'<html><body>content'+beacon+b'</body></html>'
  expected=b'<html><body>content</body></html>'
  self.assertEqual(l.strip_verified_edge_beacon(raw,l.sha(beacon),len(beacon)),expected)
  for bad in (raw.replace(b'fixture',b'modified'),raw.replace(beacon,beacon+beacon),raw.replace(beacon,b''),raw.replace(beacon,b'<script src="https://example.com/invalid"></script>')):
   with self.assertRaises(ValueError):l.strip_verified_edge_beacon(bad,l.sha(beacon),len(beacon))
 def test_edge_archive(self):
  archive=os.environ.get('CARVISTA_DIAGNOSTIC_ZIP')
  if not archive:self.skipTest('supply exact diagnostic archive')
  p.edge_diagnostic(pathlib.Path(archive))
 def test_receipt_archive(self):
  archive=os.environ.get('CARVISTA_OFFICIAL_ZIP')
  if not archive:self.skipTest('supply exact existing archive')
  with tempfile.TemporaryDirectory() as d:
   p.official(pathlib.Path(archive),pathlib.Path(d))
   self.assertEqual(l.payload_hash(l.load_inventory(pathlib.Path(d)/'ga-stage-inventory.json.gz')),p.GA)
   self.assertEqual(l.payload_hash(l.load_inventory(pathlib.Path(d)/'baseline-stage-inventory.json.gz')),p.BASE_DIGEST)
   altered=pathlib.Path(d)/'bad.zip';altered.write_bytes(b'invalid')
   with self.assertRaises(ValueError):p.official(altered,pathlib.Path(d))
if __name__=='__main__':unittest.main(verbosity=2)
