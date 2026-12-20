"""Offline unit tests. Set CARVISTA_QA_EVIDENCE_DIR for pinned real ZIP integration tests."""
from datetime import datetime, timezone
import importlib.util
import json
import os
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
import zipfile

SCRIPT = Path(__file__).resolve().parents[1] / "scripts/verify-carvista-night-qa-reuse.py"
spec = importlib.util.spec_from_file_location("gate", SCRIPT)
g = importlib.util.module_from_spec(spec)
spec.loader.exec_module(g)
NOW = datetime(2026, 12, 20, 14, 41, tzinfo=timezone.utc)
FIXTURES = os.environ.get("CARVISTA_QA_EVIDENCE_DIR")


class UnitTests(unittest.TestCase):
    def test_package_digest_exact_algorithm(self):
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            (root / "z.txt").write_bytes(b"z")
            (root / "a").mkdir()
            (root / "a/x").write_bytes(b"x")
            self.assertEqual(g.package_digest(root), {"files": 2,
                "digest":g.sha(g.canon([["a/x",1,g.sha(b"x")],["z.txt",1,g.sha(b"z")]]))})
            (root / "a/x").write_bytes(b"y")
            self.assertNotEqual(g.package_digest(root)["digest"],
                g.sha(g.canon([["a/x",1,g.sha(b"x")],["z.txt",1,g.sha(b"z")]])))

    def test_package_rejects_audit_manifest(self):
        with tempfile.TemporaryDirectory() as d:
            (Path(d)/"phase-n-release-manifest.json").write_text("{}")
            with self.assertRaisesRegex(ValueError,"audit manifest"):
                g.package_digest(d)

    def test_package_rejects_symlink(self):
        with tempfile.TemporaryDirectory() as d:
            (Path(d)/"link").symlink_to("/tmp")
            with self.assertRaisesRegex(ValueError,"symlink"):
                g.package_digest(d)

    def test_wrong_dispatch_context_fails_before_package_read(self):
        base = ["does-not-exist",NOW,"a"*40,"999","1","refs/heads/main",
                "a"*40,g.SOURCE,g.ROLLBACK,"missing","missing"]
        for i,bad in {2:"b"*40,3:str(g.PINS["qa"][0]),4:"2",5:"refs/heads/feature",
                      6:"b"*40,7:g.PREVIOUS,8:"different"}.items():
            args = base.copy()
            args[i] = bad
            with self.subTest(i=i), self.assertRaises(ValueError):
                g.receipt(*args)

    def test_expired_receipt(self):
        with self.assertRaisesRegex(ValueError,"expired"):
            g.receipt("missing",g.EXPIRES,"a"*40,"999","1","refs/heads/main",
                      "a"*40,g.SOURCE,g.ROLLBACK,"missing","missing")

    def test_bool_is_not_count(self):
        with self.assertRaises(ValueError):
            g.same(False,0,"count")

    def test_bad_zip_rejected_before_unpack(self):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d)/"bad.zip"
            p.write_bytes(b"not a zip")
            with self.assertRaisesRegex(ValueError,"ZIP digest"):
                g.archive(p,g.PINS["qa"])


@unittest.skipUnless(FIXTURES,"optional pinned GitHub ZIP fixtures")
class RealEvidenceTests(unittest.TestCase):
    def setUp(self):
        self.root = Path(FIXTURES)
        self.qa = g.archive(self.root/"qa.zip",g.PINS["qa"])
        prev = g.archive(self.root/"previous.zip",g.PINS["previous"])
        pre = g.archive(self.root/"previous-pre.zip",g.PINS["previous-pre"])
        self.public,self.held = g.check_previous(prev,pre)

    def test_real_pinned_archives(self):
        proof = g.verify_archives(self.root,NOW)
        self.assertEqual(proof["packageHash"],g.PACKAGE)
        self.assertFalse(proof["formalProductionPreapproval"])
        self.assertFalse(proof["activeWorkerVerified"])

    def test_semantic_tamper_is_rejected(self):
        cases = [("worker-ads.json","realAdClicks",1),("worker-ads.json","authorizedInspectionPages",1),
                 ("worker-proof.json","workflowSha","b"*40),("worker-proof.json","formalProductionPreapproval",True),
                 ("worker-proof.json","packageHash",{"files":1596,"digest":"0"*64}),
                 ("worker-http.json","excluded",24),("worker-browser.json","stagedPages",1017),
                 ("worker-reviewed-routes.json","externalAllowed",1),("worker-visibility.json","realAdImpressions",1)]
        for filename,key,value in cases:
            changed = self.qa.copy()
            doc = json.loads(changed[filename])
            doc[key] = value
            changed[filename] = g.canon(doc)
            with self.subTest(filename=filename,key=key), self.assertRaises(ValueError):
                g.check_qa(changed,self.public,self.held)

    def test_wrong_run_attempt_and_repo_rejected(self):
        run = g.read_json(self.root/"qa-run.json")
        artifact = g.read_json(self.root/"qa-artifact.json")
        for key,bad in [("run_attempt",2),("head_sha","c"*40),("conclusion","failure"),
                        ("head_repository",{"id":0})]:
            with self.subTest(key=key), self.assertRaises(ValueError):
                g.metadata(g.PINS["qa"],{**run,key:bad},artifact,NOW)

    def test_wrong_artifact_and_expired_rejected(self):
        run = g.read_json(self.root/"qa-run.json")
        artifact = g.read_json(self.root/"qa-artifact.json")
        for key,bad in [("expired",True),("id",1),("digest","sha256:"+"0"*64)]:
            with self.subTest(key=key), self.assertRaises(ValueError):
                g.metadata(g.PINS["qa"],run,{**artifact,key:bad},NOW)
        with self.assertRaises(ValueError):
            g.metadata(g.PINS["qa"],run,artifact,datetime(2026,12,27,14,33,31,tzinfo=timezone.utc))

    def test_receipt_context_and_live_sitemap(self):
        # The real 1,596-file package is not in an evidence ZIP. Exercise the
        # binding with a mocked digest only; the real ZIP/sitemap stay pinned.
        with tempfile.TemporaryDirectory() as d:
            root=Path(d)
            live=root/"live.xml"
            live.write_bytes(self.qa["live-sitemap.xml"])
            (root/"sitemap.xml").write_bytes(self.qa["staged-sitemap.xml"])
            args=[self.root,NOW,"a"*40,"999","1","refs/heads/main",
                  "a"*40,g.SOURCE,g.ROLLBACK,live,root]
            with patch.object(g,"package_digest",return_value=g.PACKAGE):
                one=g.receipt(*args)
                self.assertTrue(one["sameRunReconstructionVerified"])
                self.assertFalse(one["formalProductionPreapproval"])
                self.assertFalse(one["activeWorkerVerified"])
                args[3]="1000"
                self.assertNotEqual(g.receipt(*args),one)
                live.write_text("<urlset/>")
                with self.assertRaises(ValueError):
                    g.receipt(*args)
            with patch.object(g,"package_digest",return_value={"files":1596,"digest":"0"*64}):
                with self.assertRaisesRegex(ValueError,"reconstructed assets"):
                    g.receipt(*args)

    def test_production_previous_proof_exact(self):
        prev = g.archive(self.root/"previous.zip",g.PINS["previous"])
        pre = g.archive(self.root/"previous-pre.zip",g.PINS["previous-pre"])
        changed = prev.copy()
        changed["deployed-worker-version.txt"] = b"not-the-reviewed-worker"
        with self.assertRaises(ValueError):
            g.check_previous(changed,pre)
        changed = pre.copy()
        doc = json.loads(changed["proof.json"]); doc["runId"]="1"
        changed["proof.json"] = g.canon(doc)
        with self.assertRaises(ValueError):
            g.check_previous(prev,changed)


if __name__ == "__main__":
    unittest.main()
