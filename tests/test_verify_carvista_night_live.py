"""Local static integration and historical-report fixtures, never a live run."""
import importlib.util,json,os,subprocess,tempfile,unittest,zipfile
from pathlib import Path
from unittest.mock import patch
ROOT=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location("live",ROOT/"scripts/verify-carvista-night-live.py")
g=importlib.util.module_from_spec(spec);spec.loader.exec_module(g)
FIX=os.getenv("CARVISTA_QA_EVIDENCE_DIR")

class Static(unittest.TestCase):
    def test_workflow_manual_only_and_protected(self):
        raw=(ROOT/".github/workflows/carvista-night-protected-production.yml").read_text()
        self.assertIn("  workflow_dispatch:",raw)
        for trigger in ("push:","pull_request:","schedule:","workflow_run:"):
            self.assertNotIn("  "+trigger,raw)
        self.assertIn("environment: carvista-production",raw)
        self.assertIn("needs: preapproval",raw)
        self.assertIn("group: carvista-static-production",raw)
        self.assertIn("cancel-in-progress: false",raw)
        self.assertEqual(raw.count("ref: 7f541b8054e04752da6924e9f15b6b2e7e9e6797"),2)
        self.assertIn("same-run-handoff.json",raw)
        self.assertIn("receipt-verify",raw)
        self.assertIn("CLOUDFLARE_API_TOKEN",raw.split("  deploy:")[1])
        self.assertNotIn("CLOUDFLARE_API_TOKEN",raw.split("  deploy:")[0])
        self.assertIn("carvista-deployment-attempted",raw)
    def test_syntax_and_safe_renderers(self):
        for file in ["carvista-night-rebuild-receipt.sh","carvista-night-preapproval-assemble.sh","carvista-night-live-checks.sh"]:
            subprocess.run(["bash","-n",str(ROOT/"scripts"/file)],check=True)
        for file in ["carvista-night-worker-read.mjs","carvista-night-capture-baseline.mjs","night-live-release-static.mjs","night-live-release-transport.mjs"]:
            subprocess.run(["node","--check",str(ROOT/"scripts"/file)],check=True)
        self.assertIn("redirect: 'error'",(ROOT/"scripts/night-live-release-transport.mjs").read_text())
    def test_dist_never_contains_audit_manifest(self):
        raw=(ROOT/"scripts/carvista-night-live-checks.sh").read_text()
        self.assertIn('test ! -e "$candidate/release-staged/phase-n-release-manifest.json"',raw)
        self.assertIn('audit="$evidence/audit-manifest"',raw)
        self.assertNotIn("cp \"$evidence/phase-n-release-manifest.json\" \"$candidate/release-staged",raw)

@unittest.skipUnless(FIX,"optional actual archived QA fixture")
class Fixture(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory(); self.addCleanup(self.tmp.cleanup)
        self.root=Path(self.tmp.name)
        with zipfile.ZipFile(Path(FIX)/"qa.zip") as z:
            for target,src in {"images-canonical":"worker-images-canonical","http":"worker-http","browser":"worker-browser","ads":"worker-ads","legacy-ads":"worker-legacy-ads","aliases":"worker-aliases"}.items():
                row=json.loads(z.read(src+".json"))
                if "origin" in row: row["origin"]="https://carvista.jp" # synthetic only
                (self.root/(target+".json")).write_text(json.dumps(row))
        (self.root/"official.json").write_text(json.dumps({"origin":"https://carvista.jp","selectedMobileConditions":0,"officialRenderedPages":7,"failures":0,"externalRequestsBlocked":True,"externalRequestsAllowed":0,"realAdClicks":0,"realImpressions":0}))
    def test_baseline_fixture(self):
        g.check_reports(self.root,"baseline")
    def test_missing_or_tampered_counts_rejected(self):
        path=self.root/"ads.json";ad=json.loads(path.read_bytes());ad["authorizedInspectionPages"]=1;path.write_text(json.dumps(ad))
        with self.assertRaises(ValueError):g.check_reports(self.root,"baseline")
    def test_http_failures_rejected(self):
        path=self.root/"http.json";r=json.loads(path.read_bytes());r["failureCount"]=1;path.write_text(json.dumps(r))
        with self.assertRaises(ValueError):g.check_reports(self.root,"predeploy")
    def test_ad_communication_rejected(self):
        path=self.root/"legacy-ads.json";r=json.loads(path.read_bytes());r["externalRequestsAllowed"]=1;path.write_text(json.dumps(r))
        with self.assertRaises(ValueError):g.check_reports(self.root,"restored")
