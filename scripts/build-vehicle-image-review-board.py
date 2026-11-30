"""Build an offline, grouped review board without changing source images.

The board is an inspection aid. Filename-derived years are prompts, never proof.
Only a reviewer who compares an individual image with a dated manufacturer
source may change the verification registry to VERIFIED.
"""

import csv
import html
import re
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REGISTRY = ROOT / "docs/product/vehicle-image-verification-registry.tsv"
OUTPUT = ROOT / "docs/product/vehicle-image-review-board.html"
WORKLIST = ROOT / "docs/product/vehicle-image-review-worklist.tsv"

with REGISTRY.open(encoding="utf-8", newline="") as source:
    rows = list(csv.DictReader(source, delimiter="\t"))

groups = defaultdict(list)
worklist = []
for row in rows:
    if row["status"] not in ("HOLD", "PARTIAL", "MISMATCH", "UNVERIFIED"):
        continue
    parts = row["path"].split("/")
    model = parts[3] if len(parts) > 4 else parts[-1].split(".")[0]
    groups[(row["manufacturer"], model)].append(row)
    name = Path(row["path"]).stem.upper()
    # Hints come from filenames and cannot establish the actual vehicle spec.
    codes = [code for code in re.findall(r"(?<![A-Z0-9])[A-Z]{2,5}\d{1,3}[A-Z]?(?![A-Z0-9])", name) if not code.startswith("GEN")]
    years = re.findall(r"(?<!\d)(?:19|20)\d{2}(?!\d)", name)
    worklist.append({
        "path": row["path"], "manufacturer": row["manufacturer"], "model_group": model,
        "model_code_hint_unverified": "|".join(codes), "year_hint_unverified": "|".join(years),
        "official_source_url": row["evidence_url"], "official_source_scope": row["evidence_scope"],
        "visual_features_observed": "未記録", "comparison_result": "判断不能",
        "reason": row["notes"], "reviewed_at": "未実施",
    })

with WORKLIST.open("w", encoding="utf-8", newline="") as target:
    writer = csv.DictWriter(target, fieldnames=list(worklist[0]), delimiter="\t", lineterminator="\n")
    writer.writeheader()
    writer.writerows(worklist)

cards = []
for (maker, model), items in sorted(groups.items()):
    cards.append(f'<section id="{html.escape(maker + "-" + model)}"><h2>{html.escape(maker)} / {html.escape(model)} <small>{len(items)}件</small></h2><div class="grid">')
    for row in items:
        path = row["path"]
        local = "../../public" + path
        # The reference is a starting page for a manufacturer/model family.
        # It is deliberately labeled as insufficient for an individual match.
        cards.append(
            '<article>'
            f'<img loading="lazy" src="{html.escape(local, quote=True)}" alt="照合待ち {html.escape(Path(path).name, quote=True)}">'
            f'<h3>{html.escape(Path(path).name)}</h3>'
            f'<p>掲載: {html.escape(row["pages"])}</p>'
            f'<p>型式・年式・外観特徴: 個別資料で未確定</p>'
            f'<p>判定: 要確認（{html.escape(row["status"])}）</p>'
            f'<p><a href="{html.escape(row["evidence_url"], quote=True)}" target="_blank" rel="noopener noreferrer">メーカー資料の起点</a> · {html.escape(row["evidence_scope"])}</p>'
            f'<p>根拠不足: {html.escape(row["notes"])}</p>'
            '</article>'
        )
    cards.append('</div></section>')

style = '''<style>
body{font:15px/1.55 system-ui,sans-serif;background:#f5f5f2;color:#17212b;margin:0 auto;padding:24px;max-width:1600px}
h1{font-size:clamp(22px,3vw,34px)}nav{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0 32px}
nav a{padding:6px 10px;background:#fff;color:#064e6b;border-radius:5px}
section{margin:28px 0}h2{border-bottom:2px solid #75808a;padding-bottom:8px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px}
article{background:white;padding:12px;border:1px solid #d9dddf;border-radius:8px;overflow-wrap:anywhere}
article img{width:100%;height:170px;object-fit:contain;background:#f1f2f3}
article h3{font-size:15px}article p{margin:7px 0;font-size:13px}small{font-size:14px}
</style>'''
nav = ' '.join(f'<a href="#{html.escape(m + "-" + model, quote=True)}">{html.escape(m)} / {html.escape(model)} ({len(items)})</a>' for (m, model), items in sorted(groups.items()))
document = ('<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            '<meta name="robots" content="noindex"><title>車両画像の仕様照合ボード</title>' + style +
            f'<h1>車両画像の仕様照合ボード: 未完了 {sum(map(len, groups.values()))}件</h1>'
            '<p>メーカー・車種をまとめて比較するためのローカル画面。型式、年式、灯火、グリル、バンパーを公式写真と個別に照合する。類似やファイル名だけでVERIFIEDにしない。</p>'
            f'<nav>{nav}</nav>' + ''.join(cards) + '</html>')
OUTPUT.write_text(document, encoding="utf-8")
print(f"Review board: {len(groups)} groups, {sum(map(len, groups.values()))} pending images, {OUTPUT}; {WORKLIST}")
