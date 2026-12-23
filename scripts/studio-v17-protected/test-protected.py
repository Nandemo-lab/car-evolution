import copy,importlib.util,json,pathlib,tempfile,unittest,zipfile,gzip,hashlib,yaml
DIR=pathlib.Path(__file__).resolve().parent
def load(name,filename):
    spec=importlib.util.spec_from_file_location(name,DIR/filename);mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod);return mod
p=load('proof','proof.py');cf=load('cf','cf-state.py');l=load('live','live-check.py')
class TestProtected(unittest.TestCase):
    def test_worker_attribution(self):
        orig=cf.get
        try:
            cf.get=lambda path:{'deployments':[{'versions':[{'percentage':100,'version_id':p.WORKER}]}]}
            self.assertEqual(cf.active(),p.WORKER)
            cf.get=lambda path:{'deployments':[{'versions':[{'percentage':99,'version_id':p.WORKER}]}]}
            with self.assertRaises(ValueError):cf.active()
            cf.get=lambda path:{'deployments':[{'versions':[{'percentage':50,'version_id':p.WORKER},{'percentage':50,'version_id':p.WORKER}]}]}
            with self.assertRaises(ValueError):cf.active()
        finally:cf.get=orig
    def sample(self,mode):
        c=mode=='candidate'
        h={'origin':'https://carvista.jp','mode':mode,'payload':p.PAYLOAD if c else p.BASE_PAYLOAD,'source':p.SOURCE if c else p.BASE,'pass':True,'failures':[],'observations':1661 if c else 1619,'public':1018,'assets':617 if c else 575,'held':25,'privateManifest':404,'verifiedEdgeBeaconCount':1044,'edgeBeaconSha256':p.EDGE_BEACON,'redirects':[{'pass':True,'status':308}]*4}
        b={'origin':'https://carvista.jp','mode':mode,'pass':True,'failures':[],'observations':136 if c else 128,'ads_per_width':{'390':64,'1440':64},'interaction_checks':28 if c else 0,'external_requests_allowed':0,'real_ad_clicks':0,'ga_proof':{'configuration':True,'compare_event':True,'blocked_ga_requests':1,'actual_ga_transmissions':0}}
        return h,b
    def test_candidate_and_baseline_gates(self):
        for mode in ('candidate','baseline'):
            h,b=self.sample(mode);p.live(h,b,mode)
            for key,val in [('observations',1600),('payload','bad'),('privateManifest',200),('public',1017),('held',24),('verifiedEdgeBeaconCount',1043),('edgeBeaconSha256','bad'),('origin','http://127.0.0.1:8763')]:
                bad=copy.deepcopy(h);bad[key]=val
                with self.assertRaises(ValueError):p.live(bad,b,mode)
            for key,val in [('ads_per_width',{'390':63,'1440':64}),('real_ad_clicks',1),('external_requests_allowed',1),('interaction_checks',27)]:
                bad=copy.deepcopy(b);bad[key]=val
                with self.assertRaises(ValueError):p.live(h,bad,mode)
        h,b=self.sample('candidate');b['ga_proof']['compare_event']=False
        with self.assertRaises(ValueError):p.live(h,b,'candidate')
    def test_exact_beacon(self):
        beacon=b'<script defer src="https://static.cloudflareinsights.com/beacon.min.js/fixture"></script>\n'
        raw=b'<html><body>content'+beacon+b'</body></html>'
        self.assertEqual(l.strip_verified_edge_beacon(raw,l.sha(beacon),len(beacon)),b'<html><body>content</body></html>')
        for bad in (raw.replace(b'fixture',b'modified'),raw.replace(beacon,beacon+beacon),raw.replace(beacon,b''),raw.replace(beacon,b'<script src="https://example.com/invalid"></script>')):
            with self.assertRaises(ValueError):l.strip_verified_edge_beacon(bad,l.sha(beacon),len(beacon))
    def test_receipt_boundary(self):
        r={'runId':str(p.STAGE),'workflowSha':p.STAGE_WORKFLOW,'source':p.SOURCE,'baseline':p.BASE,'payload':p.PAYLOAD,'status':'STUDIO_V17_ISOLATED_PASS','http':1661,'adsAndLabBrowser':136,'functionalInteractions':28,'heroBrowser':277,'heroScreenshots':86,'fullSiteBrowser':2036,'public':1018,'held':25,'adsPerViewport':64,'credentialFree':True,'releaseAllowed':False,'publicationPerformed':False}
        p.local_receipt(r)
        for key,val in [('runId','0'),('source',p.BASE),('payload',p.BASE_PAYLOAD),('http',1660),('adsAndLabBrowser',135),('heroBrowser',276),('heroScreenshots',85),('fullSiteBrowser',2035),('releaseAllowed',True),('publicationPerformed',True)]:
            bad=copy.deepcopy(r);bad[key]=val
            with self.assertRaises(ValueError):p.local_receipt(bad)
    def test_inventory_modes(self):
        with tempfile.TemporaryDirectory() as d:
            pth=pathlib.Path(d)/'i.gz'
            for mode,n in [('baseline',1596),('candidate',1638)]:
                pth.write_bytes(gzip.compress(json.dumps([[f'{i}.html',0,'0'*64] for i in range(n)]).encode()))
                self.assertEqual(len(l.load_inventory(pth,mode)),n)
                with self.assertRaises(ValueError):l.load_inventory(pth,'candidate' if mode=='baseline' else 'baseline')
    def test_environment_boundary(self):
        y=yaml.safe_load((DIR/'production-draft.yml').read_text())
        self.assertEqual(y['jobs']['deploy-protected']['environment'],'carvista-production')
        self.assertEqual(y['jobs']['deploy-protected']['needs'],'same-run-preapproval')
        a=str(y['jobs']['same-run-preapproval'])
        self.assertNotIn('secrets.',a)
        self.assertNotIn('deploy.sh',a)
        self.assertIn(p.PARENT,y['jobs']['same-run-preapproval']['if'])
        self.assertIn(p.PARENT,y['jobs']['deploy-protected']['if'])
if __name__=='__main__':unittest.main(verbosity=2)
