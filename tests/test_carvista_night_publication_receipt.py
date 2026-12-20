import importlib.util,json,os,tempfile,unittest
from datetime import datetime,timezone
from pathlib import Path
from unittest.mock import patch
ROOT=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location("pub",ROOT/"scripts/carvista-night-publication-receipt.py")
p=importlib.util.module_from_spec(spec);spec.loader.exec_module(p)
ENV={"GITHUB_SHA":"a"*40,"GITHUB_RUN_ID":"9999","GITHUB_REF":"refs/heads/main","GITHUB_RUN_ATTEMPT":"1"}
NEW="22222222-2222-2222-2222-222222222222"
def worker(ver,deploy):return {"worker":"carvista-static","version":ver,"percentage":100,"versionAvailable":True,"deploymentId":deploy}
class PublicationReceipt(unittest.TestCase):
    def setUp(self):
        d=tempfile.TemporaryDirectory();self.addCleanup(d.cleanup);self.root=Path(d.name)
        self.now=datetime(2026,12,21,16,0,tzinfo=timezone.utc)
        self.write("qa-reuse-receipt.json",{"source":p.qa.SOURCE,"packageHash":p.qa.PACKAGE,"workflowSha":ENV["GITHUB_SHA"],"runId":ENV["GITHUB_RUN_ID"],"attempt":"1","sameRunReconstructionVerified":True})
        self.write("worker-immediately-before.json",worker(p.qa.ROLLBACK,"11111111-1111-1111-1111-111111111111"))
        for n in ["worker-published.json","worker-final.json"]:self.write(n,worker(NEW,"33333333-3333-3333-3333-333333333333"))
        (self.root/"deployed-worker-version.txt").write_text(NEW)
        (self.root/"deploy-attempt-started-at.txt").write_text("2026-12-21T14:58:00Z")
        (self.root/"first-active-verified-at.txt").write_text("2026-12-21T15:01:00Z")
    def write(self,n,v):(self.root/n).write_text(json.dumps(v))
    def build(self):
        with patch.dict(os.environ,ENV),patch.object(p.live,"check_reports") as checks:
            r=p.make_receipt(self.root,self.now)
            checks.assert_called_once_with(self.root/"published","published")
            return r
    def test_actual_jst_boundary_and_no_normalization_claim(self):
        r=self.build();self.assertEqual(r["liveDay"],"2026-12-22");self.assertEqual(r["firstFullObservationDayJst"],"2026-12-23")
        self.assertEqual(r["routeScopeId"],"fixed-40");self.assertFalse(r["normalizationDetermined"])
        self.assertTrue(r["requiresSuccessfulWorkflowConclusion"])
    def test_wrong_worker_and_time_fail_closed(self):
        self.write("worker-final.json",worker(p.qa.ROLLBACK,"33333333-3333-3333-3333-333333333333"))
        with self.assertRaises(ValueError):self.build()
    def test_timestamp_reversal(self):
        (self.root/"first-active-verified-at.txt").write_text("2026-12-21T14:00:00Z")
        with self.assertRaises(ValueError):self.build()
