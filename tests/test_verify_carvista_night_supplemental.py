"""Static reviewer guard and separate supplemental report contract tests."""
import importlib.util
import json
import os
from pathlib import Path
import subprocess
import tempfile
import unittest
import zipfile

ROOT=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location("supp",ROOT/"scripts/verify-carvista-night-supplemental.py")
s=importlib.util.module_from_spec(spec);spec.loader.exec_module(s)
PRE=os.environ.get("CARVISTA_QA_EVIDENCE_DIR")
FILES=["seo-hub-review","unplaced-entry-review","purchase-handoff-review","64-growth-review",
       "reviewed-routes-live","break-even-live","official-review","priority-review","evening-review"]


class StaticGuard(unittest.TestCase):
    def test_all_nine_reviewers_use_shared_guard_before_new_page(self):
        for name in FILES:
            with self.subTest(name=name):
                path=ROOT/"scripts"/("night-guarded-"+name+".mjs")
                raw=path.read_text()
                self.assertIn("serviceWorkers:'block'",raw)
                self.assertIn("./night-qa-guard-lifecycle.mjs",raw)
                self.assertIn("closeGuardedBrowser(browser)",raw)
                self.assertNotRegex(raw,r"await (?:page|context|browser)\.close\(")
                self.assertIn("await installQaNetworkGuard(context,origin",raw)
                # No custom route.continue(), page.route() or context.route() bypass.
                self.assertNotIn("route.continue(",raw)
                self.assertNotIn("page.route(",raw)
                self.assertNotIn("context.route(",raw)
                self.assertLess(raw.index("await installQaNetworkGuard"),raw.index("context.newPage"))
                subprocess.run(["node","--check",str(path)],check=True)

    def test_reviewer_adapter_preserves_fixed_transport_until_drain(self):
        raw=(ROOT/"scripts/night-qa-guard-lifecycle.mjs").read_text()
        self.assertIn("from './carvista-qa-network-guard.mjs'",raw)
        self.assertIn("installFixedGuard(facade,origin,onDecision)",raw)
        self.assertIn("await Promise.all([...state.pending])",raw)
        self.assertIn("route.abort('blockedbyclient')",raw)
        self.assertNotRegex(raw,r"\.(?:unroute|unrouteAll|continue)\(")
        self.assertLess(raw.index("state.phase=phase"),raw.index("await Promise.all([...state.pending])"))
        self.assertLess(raw.index("await Promise.all([...state.pending])"),raw.index("await close()"))
        for name in ("carvista-night-supplemental-run.sh","carvista-night-live-checks.sh"):
            shell=(ROOT/"scripts"/name).read_text()
            self.assertIn('git -C "$candidate" diff --exit-code HEAD -- scripts/carvista-qa-network-guard.mjs',shell)
            self.assertIn('cmp "$review/scripts/night-qa-guard-lifecycle.mjs" "$candidate/scripts/night-qa-guard-lifecycle.mjs"',shell)

    def test_live_break_even_api_reads_are_same_site_no_redirect(self):
        raw=(ROOT/"scripts/night-guarded-break-even-live.mjs").read_text()
        self.assertIn("maxRedirects:0",raw)
        self.assertIn("validateQaOrigin(origin.origin)",raw)
        self.assertIn("assert.match(href,",raw)


@unittest.skipUnless(PRE,"optional prior real ZIP; only shape test, not new run evidence")
class SupplementalContract(unittest.TestCase):
    def setUp(self):
        # These are synthetic future-shape fixtures derived from historical
        # reports. They are never persisted as evidence or passed into a real run.
        mapping={"official":"staged-selected-official.json","seo":"staged-seo-hubs.json",
                 "unplaced":"staged-unplaced-entry.json","handoff":"staged-purchase-handoff.json",
                 "entries":"staged-purchase-entries.json","gsc":"staged-gsc-priority-pages.json",
                 "growth":"staged-new-growth-interactions.json","evening":"staged-evening-content.json"}
        with zipfile.ZipFile(Path(PRE)/"previous-pre.zip") as z:
            self.reports={k:json.loads(z.read(v)) for k,v in mapping.items()}
        self.reports["official"].update(realAdClicks=0,realImpressions=0)
        self.reports["growth"]["source"]=s.SOURCE
        self.reports["evening"]["origin"]="http://127.0.0.1:4182"

    def test_reports_fixture_schema(self):
        s.validate_all(self.reports,"http://127.0.0.1:4182")

    def test_missing_report_rejected(self):
        del self.reports["seo"]
        with self.assertRaises(ValueError):s.validate_all(self.reports,"http://127.0.0.1:4182")

    def test_old_source_rejected(self):
        self.reports["growth"]["source"]="c8c691e7fc47df0e4b6baa8b8884818553fa29d0"
        with self.assertRaises(ValueError):s.validate_all(self.reports,"http://127.0.0.1:4182")

    def test_guard_breach_rejected(self):
        self.reports["official"]["realAdClicks"]=1
        with self.assertRaises(ValueError):s.validate_all(self.reports,"http://127.0.0.1:4182")

    def test_lost_condition_rejected(self):
        self.reports["seo"]["checked"].pop()
        with self.assertRaises(ValueError):s.validate_all(self.reports,"http://127.0.0.1:4182")

    def test_local_retry_rejected(self):
        self.reports["gsc"]["navigationRetries"]=[{"path":s.GSC[0],"width":375,"reason":"navigation-timeout","passed":True}]
        with self.assertRaises(ValueError):s.validate_all(self.reports,"http://127.0.0.1:4182")

    def test_same_run_receipt_binds_reports(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d)
            for name,r in self.reports.items():(root/(name+".json")).write_text(json.dumps(r))
            receipt=root/"receipt.json"
            receipt.write_text(json.dumps(dict(workflowSha="a"*40,runId="999",attempt="1",
                source=s.SOURCE,packageHash=s.PACKAGE,formalProductionPreapproval=False,
                sameRunReconstructionVerified=True,publicationPerformed=False)))
            proof=s.build_proof(root,receipt,"a"*40,"999","1","http://127.0.0.1:4182")
            self.assertFalse(proof["formalProductionPreapproval"])
            with self.assertRaises(ValueError):s.build_proof(root,receipt,"a"*40,"1000","1","http://127.0.0.1:4182")
            self.reports["evening"]["routeChecks"]=11
            (root/"evening.json").write_text(json.dumps(self.reports["evening"]))
            with self.assertRaises(ValueError):s.build_proof(root,receipt,"a"*40,"999","1","http://127.0.0.1:4182")


if __name__=="__main__":unittest.main()
