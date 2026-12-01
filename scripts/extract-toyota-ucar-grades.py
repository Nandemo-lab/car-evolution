#!/usr/bin/env python3
"""Extract *review candidates* from Toyota's individual U-car grade pages.

Usage: python3 scripts/extract-toyota-ucar-grades.py URL [URL ...] > /tmp/grades.json

The output is evidence for manual, column-by-column review. This script never
edits the comparison registry, interprets an old 10/15 result as JC08/WLTC,
or infers fuel costs for a plug-in hybrid.
"""

import concurrent.futures
import html
import json
import re
import sys
import urllib.request
from urllib.parse import urlparse

URL_PATTERN = re.compile(
    r"^/ucar/catalog/brand-TOYOTA/car-([A-Z0-9_]+)/([0-9]{6})/([0-9]+)/$"
)


def clean(fragment):
    return " ".join(html.unescape(re.sub(r"<[^>]*>", "", fragment)).split())


def field(pattern, page, name):
    match = re.search(pattern, page, re.S)
    if not match:
        raise ValueError(f"{name} absent from the individual grade page")
    return clean(match.group(1))


def extract(url):
    parsed = urlparse(url)
    match = URL_PATTERN.fullmatch(parsed.path)
    if parsed.scheme != "https" or parsed.netloc != "toyota.jp" or not match:
        raise ValueError("only individual official Toyota U-car grade URLs are accepted")
    with urllib.request.urlopen(url, timeout=35) as response:
        page = response.read().decode("utf-8")
    heading = field(r'<h3 class="c-heading-07">(.*?)</h3>', page, "grade")
    released = field(r'<p class="released-date">(.*?)</p>', page, "release date")
    section = re.search(r'<dl class="list-data">(.*?)</dl>', page, re.S)
    if not section:
        raise ValueError("basic specification section absent")
    # Read key/value pairs from their original markup, not from stripped prose.
    raw_section = section.group(1)
    basic = {clean(k): clean(v) for k, v in re.findall(r"<dt[^>]*>(.*?)</dt>\s*<dd[^>]*>(.*?)</dd>", raw_section, re.S)}
    details = {
        clean(k): clean(v)
        for k, v in re.findall(
            r'<p class="box-property__label">(.*?)</p>\s*<p class="box-property__text">(.*?)</p>',
            page,
            re.S,
        )
    }
    wltc = re.search(
        r'<p class="box-property__label">WLTCモード燃費</p>\s*<p class="box-property-wltc__text">(.*?)</p>',
        page,
        re.S,
    )
    month = match[2]
    if not released.startswith(f"{month[:4]}年") or f"{int(month[4:])}月発売" not in released:
        raise ValueError("source path month does not match the stated release")
    required = ["型式", "全長×全幅×全高", "乗車定員", "車両重量", "ホイールベース ※1"]
    if any(not basic.get(key) for key in required):
        raise ValueError("mandatory grade fields absent: " + ", ".join(key for key in required if not basic.get(key)))
    return {
        "source": url,
        "model": match[1],
        "releaseMonth": month,
        "gradeHeading": heading,
        "released": released,
        "typeCode": basic["型式"],
        "dimensionsMm": basic["全長×全幅×全高"],
        "wheelbaseMm": basic["ホイールベース ※1"],
        "seats": basic["乗車定員"],
        "weightKg": basic["車両重量"],
        "doors": basic.get("ドア数"),
        "engine": details.get("エンジン型式"),
        "engineDisplacement": details.get("総排気量 ※2"),
        "turningRadiusM": details.get("最小回転半径"),
        "transmission": details.get("トランスミッション"),
        "jc08": details.get("JC08モード燃費"),
        "wltc": clean(wltc.group(1)) if wltc else None,
        "needsReview": True,
    }


def main(urls):
    if not urls:
        raise SystemExit(__doc__)
    with concurrent.futures.ThreadPoolExecutor(max_workers=min(8, len(urls))) as pool:
        candidates = list(pool.map(extract, urls))
    json.dump(candidates, sys.stdout, ensure_ascii=False, indent=2)
    sys.stdout.write("\n")


if __name__ == "__main__":
    main(sys.argv[1:])
