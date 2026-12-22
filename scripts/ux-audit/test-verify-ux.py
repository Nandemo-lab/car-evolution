#!/usr/bin/env python3
import importlib.util
import pathlib
import tempfile
import unittest

spec = importlib.util.spec_from_file_location("verify_ux", pathlib.Path(__file__).with_name("verify-ux.py"))
v = importlib.util.module_from_spec(spec)
spec.loader.exec_module(v)

BASE = """<!DOCTYPE html><html lang=ja><head>
<title>CarVista</title><meta name="description" content="test"><link rel=canonical href="https://carvista.jp/">
<script type="application/ld+json">{"@type":"WebPage","name":"Test"}</script>
</head><body><main><h1>比較</h1>
<p>この説明は十二文字を確実に超える文章です。</p>
<p>この説明は十二文字を確実に超える文章です。</p>
<a href="/test.html">詳細</a><img src="/car.webp" alt="車">
<details><summary>追加詳細</summary><p>非表示の長い説明は数えられないこと。</p></details>
<details open><summary>PR案内</summary><p class=comparison-referral>PR・広告</p>
<div data-referral=valuation data-partner=a8_a data-slot=example data-placement=guide><a href="https://px.a8.net/svt/ejp?a8mat=foo">提携先</a><img src="https://www10.a8.net/0.gif?a8mat=foo" width=1 height=1 alt=""></div></details></main></body></html>""".encode()

def inspect(new, locks=()):
    return v.inspect_pair("index.html", BASE, new, "https://carvista.jp/", set(locks))

class VerifyUX(unittest.TestCase):
    def test_identical(self):
        p = inspect(BASE)
        self.assertFalse(p["problems"])
        self.assertEqual(p["affiliate_anchors_before"], 1)
        self.assertTrue(p["bytes_identical"])
        self.assertGreater(p["before"]["duplicate_sentence_chars"], 0)
        self.assertNotIn("非表示の長い説明", v.static_text(v.parse(BASE).find(".//main")))
        self.assertIn("追加詳細", v.static_text(v.parse(BASE).find(".//main")))

    def test_compaction_allowed(self):
        p = inspect(BASE.replace(b"<p>", b"<p hidden>", 1))
        self.assertFalse(p["problems"])
        self.assertLess(p["after"]["visible_text_chars"], p["before"]["visible_text_chars"])
        self.assertEqual(p["after"]["duplicate_sentence_chars"], 0)

    def test_lock(self):
        self.assertIn("locked-byte-change", inspect(BASE+b" ", ["index.html"])["problems"])

    def test_seo(self):
        self.assertIn("seo-title-changed", inspect(BASE.replace(b"<title>CarVista", b"<title>Else"))["problems"])
        self.assertIn("seo-meta-changed", inspect(BASE.replace(b'content="test"', b'content="changed"'))["problems"])
        self.assertIn("seo-jsonld-changed", inspect(BASE.replace(b'"name":"Test"', b'"name":"Else"'))["problems"])

    def test_urls(self):
        p = inspect(BASE.replace(b'href="/test.html"', b'href="/other.html"').replace(b'/car.webp', b'/other.webp'))
        self.assertIn("link-url-lost", p["problems"])
        self.assertIn("image-url-lost", p["problems"])

    def test_ad_closed(self):
        self.assertIn("ad-dom-or-visibility-changed", inspect(BASE.replace(b"<details open>", b"<details>"))["problems"])

    def test_ad_mutation(self):
        p = inspect(BASE.replace(b'data-slot=example', b'data-slot=changed'))
        self.assertIn("ad-dom-or-visibility-changed", p["problems"])

    def test_disclosure(self):
        p = inspect(BASE.replace("PR・広告".encode(), "おすすめ".encode()))
        self.assertIn("ad-disclosure-changed", p["problems"])

    def test_managed_ad_root(self):
        raw = BASE.replace(b"</main>", b"<div data-managed-affiliate-root></div></main>").replace(b"</head>", b'<script src="/ads.js"></script></head>')
        changed = raw.replace(b'data-managed-affiliate-root', b"data-new-root")
        p = v.inspect_pair("index.html", raw, changed, "https://carvista.jp/", set())
        self.assertIn("ad-dom-or-visibility-changed", p["problems"])
        self.assertEqual(p["managed_roots_before"], 1)
        removed_script = raw.replace(b'<script src="/ads.js"></script>', b'')
        p = v.inspect_pair("index.html", raw, removed_script, "https://carvista.jp/", set())
        self.assertIn("managed-ad-script-url-lost", p["problems"])

    def test_scope(self):
        with tempfile.TemporaryDirectory() as d:
            raw, candidate = pathlib.Path(d, "raw"), pathlib.Path(d, "candidate")
            raw.mkdir(); candidate.mkdir()
            (raw / "index.html").write_bytes(BASE)
            (candidate / "extra.html").write_bytes(BASE)
            report = v.run(raw, candidate, {"index.html":"https://carvista.jp/"}, set())
            self.assertEqual(report["status"], "FAIL")
            self.assertEqual(report["file_problems"]["candidate_missing"], ["index.html"])
            self.assertEqual(report["file_problems"]["candidate_extra"], ["extra.html"])

if __name__ == "__main__":
    unittest.main()
