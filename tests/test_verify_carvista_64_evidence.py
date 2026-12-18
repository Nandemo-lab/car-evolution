import importlib.util
import tempfile
import unittest
from pathlib import Path

script = Path(__file__).resolve().parents[1]/"scripts"/"verify-carvista-64-evidence.py"
spec = importlib.util.spec_from_file_location("verify",script)
verify = importlib.util.module_from_spec(spec)
spec.loader.exec_module(verify)
class VerifyEvidence(unittest.TestCase):
    def test_noncanonical_sitemap_refused(self):
        with self.assertRaises(ValueError):
            verify.sitemap(b'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://example.com/</loc></url></urlset>')
    def test_empty_and_tampered_pins_fail_closed(self):
        with tempfile.TemporaryDirectory() as tmp:
            p=Path(tmp)/"a.zip"
            for data in (b"",b"not actual pinned bytes"):
                p.write_bytes(data)
                with self.assertRaises(ValueError):
                    verify.open_pin(p,"candidate")
    def test_typed_exact_fields(self):
        for record in ({},{"count":63},{"count":True}):
            with self.assertRaises(ValueError):
                verify.fields(record,{"count":64},"candidate")
        verify.fields({"count":64},{"count":64},"candidate")
    def test_pins_distinct(self):
        self.assertEqual(len({p["artifact"] for p in verify.PINS.values()}),3)
        self.assertEqual(len({p["sha256"] for p in verify.PINS.values()}),3)
if __name__=="__main__":
    unittest.main()
