#!/usr/bin/env python3
"""Offline, deterministic HTML preservation + static UX metrics gate.

No browser or external requests; static metrics intentionally do NOT establish
actual display/scroll/performance/accessibility or user task time.
"""
from __future__ import annotations
import argparse
import collections
import csv
import hashlib
import json
import re
import sys
import unicodedata
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from lxml import etree, html

ROOT = Path(__file__).resolve().parent
ORIGIN = "https://carvista.jp"
SKIP = {"script", "style", "noscript", "template"}
BLOCK = {"p", "li", "dd", "dt", "figcaption", "td", "th", "h1", "h2", "h3", "h4"}
SPACE = re.compile(r"\s+")
HIDDEN_STYLE = re.compile(r"(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)(?:\s*!important)?\s*(?:;|$)", re.I)
SENT = re.compile(r"[。！？!?\n]+")


def norm(s):
    return SPACE.sub(" ", unicodedata.normalize("NFKC", s)).strip()


def size(s):
    return len(SPACE.sub("", s))


def route(path):
    return "/" if path == "index.html" else "/" + path


def local_path(url):
    path = urlsplit(url).path
    return path.lstrip("/") or "index.html"


def read_expected(sitemap):
    root = etree.parse(str(sitemap))
    urls = root.xpath("//*[local-name()='loc']/text()")
    paths = [local_path(url) for url in urls]
    if len(set(paths)) != len(paths):
        raise ValueError("duplicate sitemap URL")
    if any(urlsplit(x).scheme != "https" or urlsplit(x).hostname != "carvista.jp" for x in urls):
        raise ValueError("unexpected sitemap origin")
    return dict(zip(paths, urls))


def read_locks(lockfile):
    data = json.loads(lockfile.read_text())
    paths = [local_path(x["path"]) for x in data["lockReview"]]
    if len(paths) != 27 or len(set(paths)) != 27:
        raise ValueError("lock manifest must contain exactly 27 distinct paths")
    return set(paths)


def parse(data):
    return html.document_fromstring(data, parser=html.HTMLParser(encoding="utf-8", recover=True))


def tag(e):
    return e.tag.lower() if isinstance(e.tag, str) else ""


def own_hidden(e):
    return not tag(e) or tag(e) in SKIP or "hidden" in e.attrib or bool(HIDDEN_STYLE.search(e.get("style", "")))


def visible_walk(e):
    if own_hidden(e):
        return
    yield e
    for child in e:
        if tag(e) == "details" and "open" not in e.attrib and tag(child) != "summary":
            continue
        yield from visible_walk(child)


def static_text(e):
    if own_hidden(e):
        return ""
    parts = []
    if e.text and not (tag(e) == "details" and "open" not in e.attrib):
        parts.append(e.text)
    for child in e:
        if tag(e) == "details" and "open" not in e.attrib:
            if tag(child) == "summary":
                parts.append(static_text(child))
        else:
            parts.append(static_text(child))
            if child.tail:
                parts.append(child.tail)
    return " ".join(parts)


def ux_metrics(doc):
    main = doc.find(".//main")
    if main is None:
        main = doc.find(".//body")
    if main is None:
        raise ValueError("missing main/body")
    visible = list(visible_walk(main))
    txt = norm(static_text(main))
    sentences = collections.Counter()
    paragraphs = 0
    max_paragraph = 0
    duplicate_blocks = collections.Counter()
    for e in visible:
        if tag(e) not in BLOCK:
            continue
        # Avoid counting text twice (e.g. paragraph inside li).
        if any(tag(c) in BLOCK for c in e.iterdescendants()):
            continue
        p = norm(static_text(e))
        if size(p) >= 12:
            duplicate_blocks[p] += 1
        if tag(e) == "p":
            paragraphs += 1
            max_paragraph = max(max_paragraph, size(p))
        sentences.update(re.sub(r"\s+", "", norm(s)) for s in SENT.split(p) if size(norm(s)) >= 12)
    dup = sum(size(s) * (n - 1) for s, n in sentences.items() if n > 1)
    block_dup = sum(size(s) * (n - 1) for s, n in duplicate_blocks.items() if n > 1)
    return {
        "visible_text_chars": size(txt),
        "duplicate_sentence_chars": dup,
        "duplicate_block_chars": block_dup,
        "paragraphs": paragraphs,
        "max_paragraph_chars": max_paragraph,
        "visible_images": sum(tag(e) == "img" and e.get("width") != "1" for e in visible),
        "visible_tables": sum(tag(e) == "table" for e in visible),
        "visible_svg": sum(tag(e) == "svg" for e in visible),
        "visible_meters": sum(tag(e) in {"meter", "progress"} for e in visible),
        "visible_forms": sum(tag(e) == "form" for e in visible),
        "closed_details": sum(1 for e in main.iter("details") if "open" not in e.attrib),
        "visible_h1": sum(tag(e) == "h1" for e in visible),
    }


def element_identity(e):
    """Canonical DOM structure; attributes sorted, preserve content (incl. creative text)."""
    return [tag(e), sorted(e.attrib.items()), e.text or "", [[element_identity(c), c.tail or ""] for c in e if tag(c)]]


def canonical_json(o):
    return json.dumps(o, sort_keys=True, ensure_ascii=False, separators=(",", ":"))


def jsonld(doc):
    result = []
    for x in doc.xpath("//script[@type='application/ld+json']"):
        result.append(canonical_json(json.loads(x.text or "")))
    return collections.Counter(result)


def seo(doc):
    return {
        "title": [norm(x.text_content()) for x in doc.xpath("//head/title")],
        "canonical": [x.get("href", "") for x in doc.xpath("//head/link[contains(concat(' ',normalize-space(@rel),' '),' canonical ')]")],
        "meta": collections.Counter(canonical_json(sorted(x.attrib.items())) for x in doc.xpath("//head/meta")),
        "jsonld": jsonld(doc),
    }


def urls(doc):
    links = collections.Counter(x.get("href") for x in doc.xpath("//a[@href]") if x.get("href"))
    images = collections.Counter()
    for x in doc.xpath("//img|//picture/source"):
        if x.get("src"):
            images[x.get("src")] += 1
        for candidate in x.get("srcset", "").split(","):
            # Ignore tokenization for inline data URLs; compare full srcset separately.
            if candidate.strip():
                images["srcset:" + candidate.strip()] += 1
    return links, images


def affiliate_url(u):
    if not u:
        return False
    try:
        host = urlsplit(u).hostname or ""
        return host == "a8.net" or host.endswith(".a8.net")
    except ValueError:
        return False


def ad_context(e):
    """Static relative order only; CSS may alter the perceived order."""
    root = e.getroottree().getroot()
    main = root.find(".//main")
    nodes = list(root.iter())
    position = nodes.index(e)
    def order(tagname):
        relevant = (main if main is not None else root).find(".//" + tagname)
        return "none" if relevant is None else ("before" if position < nodes.index(relevant) else "after")
    return {"inside_main": main is not None and main in e.iterancestors(),
            "h1": order("h1"), "form": order("form"), "footer": order("footer")}


def ad_signatures(doc):
    ads = collections.Counter()
    disclosures = collections.Counter()
    selected = doc.xpath("//*[@data-referral or @data-partner or (@data-offer and @data-slot)]")
    # Include unwrapped approved anchors/pixels independently to catch omissions.
    for e in selected:
        attrs = sorted((k, v) for k, v in e.attrib.items() if k.startswith("data-"))
        anchors = [x.get("href", "") for x in e.xpath("descendant-or-self::a[@href]")]
        pixels = [x.get("src", "") for x in e.xpath("descendant-or-self::img[@src]")]
        if not any(affiliate_url(u) for u in anchors + pixels) and "data-referral" not in e.attrib and "data-partner" not in e.attrib:
            continue
        closed_ancestor = any(tag(x) == "details" and "open" not in x.attrib for x in e.iterancestors())
        hidden_ancestor = any(own_hidden(x) for x in e.iterancestors()) or own_hidden(e)
        creative = [element_identity(x) for x in e.xpath("descendant-or-self::a[@href]|descendant-or-self::img[@src]") if affiliate_url(x.get("href") or x.get("src"))]
        ads[canonical_json([attrs, creative, closed_ancestor, hidden_ancestor, ad_context(e)])] += 1
    for e in doc.xpath("//a[@href]|//img[@src]"):
        if affiliate_url(e.get("href") or e.get("src")):
            ads[canonical_json(["creative", element_identity(e),
              any(tag(x) == "details" and "open" not in x.attrib for x in e.iterancestors()),
              own_hidden(e) or any(own_hidden(x) for x in e.iterancestors())])] += 1
    # Some live routes mount advertisements dynamically. Preserve the existing
    # mount contract and its visible placement even when no A8 URL is in HTML.
    managed_roots = doc.xpath("//*[@data-managed-affiliate-root]")
    for e in managed_roots:
        ads[canonical_json(["managed-root", element_identity(e),
            any(tag(x) == "details" and "open" not in x.attrib for x in e.iterancestors()),
            own_hidden(e) or any(own_hidden(x) for x in e.iterancestors()), ad_context(e)])] += 1
    for e in doc.xpath("//*[@data-affiliate-page-disclosure or contains(concat(' ',normalize-space(@class),' '),' comparison-referral ') or contains(concat(' ',normalize-space(@class),' '),' affiliate-disclosure ') or contains(concat(' ',normalize-space(@class),' '),' affiliate-page-disclosure ') or contains(concat(' ',normalize-space(@class),' '),' referral-disclosure ')]"):
        disclosures[canonical_json([norm(e.text_content()),
            any(tag(x) == "details" and "open" not in x.attrib for x in e.iterancestors()),
            own_hidden(e) or any(own_hidden(x) for x in e.iterancestors())])] += 1
    return ads, disclosures, len([e for e in doc.xpath("//a[@href]") if affiliate_url(e.get("href"))]), len(managed_roots)


def diff_counter(before, after):
    return {"removed": dict(before - after), "added": dict(after - before)}


def exact_keyset(before, after):
    return {"removed": sorted(set(before) - set(after)), "added": sorted(set(after) - set(before))}


def inspect_pair(path, before_bytes, after_bytes, expected, locks):
    b, a = parse(before_bytes), parse(after_bytes)
    before, after = ux_metrics(b), ux_metrics(a)
    problems = []
    if path in locks and before_bytes != after_bytes:
        problems.append("locked-byte-change")
    bs, afs = seo(b), seo(a)
    for key in bs:
        if bs[key] != afs[key]:
            problems.append("seo-" + key + "-changed")
    if bs["canonical"] != [expected] or afs["canonical"] != [expected]:
        problems.append("canonical-invalid")
    if not bs["jsonld"] or not afs["jsonld"]:
        problems.append("jsonld-missing")
    if len(b.xpath("//h1")) != 1 or len(a.xpath("//h1")) != 1:
        problems.append("h1-count-invalid")
    bl, bi = urls(b)
    al, ai = urls(a)
    links, images = exact_keyset(bl, al), exact_keyset(bi, ai)
    # Additional links/images are reported, not automatically a loss; duplicates
    # may be consolidated without losing their URL. Exact count differences exposed.
    if links["removed"]:
        problems.append("link-url-lost")
    if images["removed"]:
        problems.append("image-url-lost")
    bads, bdisc, bn, bmanaged = ad_signatures(b)
    aads, adisc, an, amanaged = ad_signatures(a)
    # Managed ads depend on external JS. Keep old script URLs in the candidate
    # for those routes; static checks cannot prove new scripts behave identically.
    bscript = {e.get("src") for e in b.xpath("//script[@src]")}
    ascript = {e.get("src") for e in a.xpath("//script[@src]")}
    scripts_missing = sorted(bscript - ascript)
    if bmanaged and scripts_missing:
        problems.append("managed-ad-script-url-lost")
    if bads != aads:
        problems.append("ad-dom-or-visibility-changed")
    if bdisc != adisc:
        problems.append("ad-disclosure-changed")
    return {
        "path": route(path), "locked": path in locks,
        "bytes_identical": before_bytes == after_bytes,
        "sha256_before": hashlib.sha256(before_bytes).hexdigest(),
        "sha256_after": hashlib.sha256(after_bytes).hexdigest(),
        "before": before, "after": after, "problems": problems,
        "links": {**links, "unique_before": len(bl), "unique_after": len(al),
                  "count_before": sum(bl.values()), "count_after": sum(al.values())},
        "images": {**images, "unique_before": len(bi), "unique_after": len(ai),
                   "count_before": sum(bi.values()), "count_after": sum(ai.values())},
        "affiliate_anchors_before": bn, "affiliate_anchors_after": an,
        "managed_roots_before": bmanaged, "managed_roots_after": amanaged,
        "script_urls_removed": scripts_missing,
        "ads_diff": diff_counter(bads, aads), "disclosure_diff": diff_counter(bdisc, adisc),
    }


def run(raw, candidate, expected, locks):
    raw_files = {x.relative_to(raw).as_posix() for x in raw.rglob("*.html")}
    cand_files = {x.relative_to(candidate).as_posix() for x in candidate.rglob("*.html")}
    expected_paths = set(expected)
    problems = {
        "raw_missing": sorted(expected_paths - raw_files),
        "candidate_missing": sorted(expected_paths - cand_files),
        "raw_extra": sorted(raw_files - expected_paths),
        "candidate_extra": sorted(cand_files - expected_paths),
        "lock_outside_sitemap": sorted(locks - expected_paths),
    }
    pages = []
    for path in sorted(expected_paths & raw_files & cand_files):
        try:
            pages.append(inspect_pair(path, (raw / path).read_bytes(), (candidate / path).read_bytes(), expected[path], locks))
        except (ValueError, TypeError, etree.Error, OSError) as exc:
            pages.append({"path": route(path), "locked": path in locks, "problems": ["parse-or-read-error"], "error": str(exc)})
    good = [p for p in pages if "before" in p]
    totals = {k: {side: sum(p[side][k] for p in good) for side in ("before", "after")} for k in ux_metrics(parse(b"<html><body><main></main></body></html>"))}
    counts = collections.Counter(problem for p in pages for problem in p["problems"])
    passed = not any(problems.values()) and not counts and len(pages) == len(expected)
    return {
        "status": "PASS" if passed else "FAIL",
        "scope": "Offline static HTML only. Computed CSS/hydrated DOM, scroll, LCP/CLS/INP, keyboard, screenshots and user timing NOT measured.",
        "expected_urls": len(expected), "audited_pairs": len(pages), "parsed_pairs": len(good),
        "lock_count": len(locks), "locked_byte_identical": sum(p.get("locked") and p.get("bytes_identical", False) for p in good),
        "affiliate_anchors_before": sum(p["affiliate_anchors_before"] for p in good),
        "affiliate_anchors_after": sum(p["affiliate_anchors_after"] for p in good),
        "managed_roots_before": sum(p["managed_roots_before"] for p in good),
        "managed_roots_after": sum(p["managed_roots_after"] for p in good),
        "file_problems": problems, "page_problem_counts": dict(counts), "totals": totals, "pages": pages
    }


def write_csv(report, path):
    metric_names = list(report["totals"])
    with path.open("w", encoding="utf-8-sig", newline="") as f:
        cols = ["path", "locked", "bytes_identical", "problems", "affiliate_anchors_before", "affiliate_anchors_after", "managed_roots_before", "managed_roots_after"] + [
            side + "_" + metric for metric in metric_names for side in ("before", "after")]
        writer = csv.DictWriter(f, fieldnames=cols)
        writer.writeheader()
        for p in report["pages"]:
            row = {k: p.get(k, "") for k in cols}
            row["problems"] = ";".join(p["problems"])
            for side in ("before", "after"):
                for metric, value in p.get(side, {}).items():
                    row[side + "_" + metric] = value
            writer.writerow(row)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--raw", type=Path, default=ROOT / "raw")
    parser.add_argument("--candidate", type=Path, default=ROOT / "candidate")
    parser.add_argument("--sitemap", type=Path, default=ROOT / "sitemap.xml")
    parser.add_argument("--locks", type=Path, default=ROOT.parent.parent / "docs/operations/seo-growth-27-lock-review-20261220.json")
    parser.add_argument("--json", type=Path, default=ROOT / "verify-ux-results.json")
    parser.add_argument("--csv", type=Path, default=ROOT / "verify-ux-pages.csv")
    args = parser.parse_args()
    report = run(args.raw, args.candidate, read_expected(args.sitemap), read_locks(args.locks))
    args.json.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    write_csv(report, args.csv)
    print(json.dumps({k: v for k, v in report.items() if k != "pages"}, ensure_ascii=False, indent=2))
    return 0 if report["status"] == "PASS" else 1


if __name__ == "__main__":
    sys.exit(main())
