"""Synthetic future publication receipt; never an actual production result."""
import importlib.util,io,json,hashlib,os,unittest,zipfile
from pathlib import Path
from datetime import datetime,timezone
ROOT=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location("pin",ROOT/"scripts/carvista-night-next-operations-pin.py")
p=importlib.util.module_from_spec(spec);spec.loader.exec_module(p)
FIX=os.getenv("CARVISTA_CURRENT_PIN_FIXTURE")
@unittest.skipUnless(FIX,"optional previous exact pin retrieved from main")
class Pin(unittest.TestCase):
    def setUp(self):
        self.pin=json.loads(Path(FIX).read_bytes())
        self.now=datetime(2026,12,22,tzinfo=timezone.utc)
        self.run={"id":123,"head_sha":"a"*40,"head_branch":"main","event":"workflow_dispatch","status":"completed","conclusion":"success","run_attempt":1,"path":p.WORKFLOW,"repository":{"full_name":p.REPO},"head_repository":{"full_name":p.REPO}}
        version="22222222-2222-2222-2222-222222222222"
        deploy="33333333-3333-3333-3333-333333333333"
        r={"site":"carvista.jp","sourceSha":p.qa.SOURCE,"previousSourceSha":p.qa.PREVIOUS,"workflowSha":"a"*40,"runId":"123","attempt":"1","worker":"carvista-static","previousVersion":p.qa.ROLLBACK,"newVersion":version,"newDeploymentId":deploy,"publicUrls":1018,"heldUrls":25,"adSlots":64,"inspectionSlots":0,"packageHash":p.qa.PACKAGE,"publishedPathsSha256":p.qa.PATH_HASH,"affiliateSourceBlobSha":p.BLOB,"postDeployChecksPassed":True,"requiresSuccessfulWorkflowConclusion":True,"normalizationDetermined":False,"realAdClicksFromQa":0,"realAdImpressionsFromQa":0,"fullLiveVerificationCompletedAtUtc":"2026-12-21T00:01:00+00:00"}
        f=io.BytesIO()
        with zipfile.ZipFile(f,"w") as z:
            z.writestr("publication-observation-receipt.json",json.dumps(r))
            z.writestr("worker-final.json",json.dumps({"worker":"carvista-static","version":version,"percentage":100,"versionAvailable":True,"deploymentId":deploy}))
        self.zip=f.getvalue()
        self.artifact={"name":p.ARTIFACT,"expired":False,"expires_at":"2026-12-28T00:00:00Z","digest":"sha256:"+hashlib.sha256(self.zip).hexdigest(),"workflow_run":{"id":123,"head_sha":"a"*40}}
    def call(self):return p.proposed_pin(self.pin,self.run,self.artifact,self.zip,self.now)
    def test_exact_pin_advances_only_three_fields(self):
        r=self.call()
        self.assertEqual(r["sourceSha"],p.qa.SOURCE)
        self.assertEqual({k for k in r if r[k]!=self.pin[k]},{"sourceSha","releaseEvidence","confirmedAt"})
    def test_wrong_placement_path_rejected(self):
        self.pin["approvedValuationPaths"][0]="/unknown.html"
        with self.assertRaises(ValueError):self.call()
    def test_failed_or_mismatched_run_rejected(self):
        self.run["conclusion"]="failure"
        with self.assertRaises(ValueError):self.call()
        self.run["conclusion"]="success";self.artifact["workflow_run"]["id"]=456
        with self.assertRaises(ValueError):self.call()
    def test_changed_zip_rejected(self):
        self.zip+=b"extra"
        with self.assertRaises(ValueError):self.call()
