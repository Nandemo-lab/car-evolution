#!/usr/bin/env python3
"""Extract only individually confirmed Subaru U-Car 2007–08 Legacy rows.

This writes review JSON, not registered specifications. A failed fetch or an
ambiguous/missing value aborts; review the output before committing JS data.
"""

import concurrent.futures
import hashlib
import html
import json
import pathlib
import re
import subprocess
import sys

MODELS = {
    'wagon': ('10452001', '200305', 'レガシィツーリングワゴン'),
    'b4': ('10451010', '200306', 'レガシィＢ４'),
    'outback': ('10452012', '200310', 'レガシィアウトバック'),
}


def fetch(url):
    cache = pathlib.Path('/tmp/subaru-official-cache') / (hashlib.sha256(url.encode()).hexdigest() + '.html')
    if cache.is_file():
        return cache.read_text()
    for _ in range(2):
        result = subprocess.run(['curl', '-fsSL', '--retry', '2', '--max-time', '30', url],
                                capture_output=True)
        if result.returncode == 0:
            content = result.stdout.decode('utf-8', errors='replace')
            cache.parent.mkdir(exist_ok=True)
            cache.write_text(content)
            return content
    raise RuntimeError(f'official page unavailable: {url}: {result.stderr[-200:]!r}')


def clean(fragment):
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]*>', '', fragment))).strip()


def fields(page):
    return {clean(key): clean(value) for key, value in re.findall(
        r'<th\b[^>]*>(.*?)</th>\s*<td\b[^>]*>(.*?)</td>', page, re.S | re.I)}


def index_rows(model, years, since_override=None):
    code, since, title = MODELS[model]
    since = since_override or since
    url = f'https://ucar.subaru.jp/php/catalog/model.php?car_cd={code}&getyear={since}'
    page = fetch(url)
    sections = re.findall(r'<section id="anc(\d{6})">(.*?)</section>', page, re.S)
    rows = []
    for ym, section in sections:
        if ym[:4] not in years:
            continue
        for grade_id in re.findall(r'grade\.php\?cat_id=(\d+)', section):
            rows.append((model, ym, grade_id))
    assert len(rows) == len(set(rows)), f'duplicate official index entries: {model}'
    return rows


def extract(entry):
    model, ym, grade_id = entry
    url = f'https://ucar.subaru.jp/php/catalog/grade.php?cat_id={grade_id}'
    page = fetch(url)
    heading = clean(re.search(r'<h1>(.*?)</h1>', page, re.S | re.I).group(1))
    expected = MODELS[model][2]
    assert expected in heading and f'{ym[:4]}年{int(ym[4:])}月' in heading, (url, heading, ym)
    f = fields(page)
    required = ['乗員定員', '型式', '全長×全幅×全高', 'ホイールベース', '車両重量',
                'エンジン型式', '最高出力', '総排気量', '使用燃料', 'タイヤサイズ(前)',
                '最小回転半径', '駆動方式', 'トランスミッション']
    missing = [key for key in required if not f.get(key)]
    assert not missing, (url, missing)
    dimensions = re.fullmatch(r'(\d+)×(\d+)×(\d+)mm', f['全長×全幅×全高'])
    assert dimensions and f['乗員定員'] == '5名', (url, f['全長×全幅×全高'], f['乗員定員'])
    assert f['駆動方式'] == 'フルタイム４WD', (url, f['駆動方式'])
    assert re.fullmatch(r'\d+(?:\.\d+)?m', f['最小回転半径']), (url, f['最小回転半径'])
    assert re.fullmatch(r'\d+mm', f['ホイールベース']) and re.fullmatch(r'\d+kg', f['車両重量']), url
    assert f['トランスミッション'] in ('４AT', '５AT', '５MT', '６MT', 'CVT（無段変速車）'), (url, f['トランスミッション'])
    return {'id': f'subaru-{ym}-legacy-{model}-{grade_id}', 'grade': heading,
            'code': f['型式'], 'length': int(dimensions[1]), 'width': int(dimensions[2]),
            'height': int(dimensions[3]), 'wheelbase': int(f['ホイールベース'][:-2]),
            'weight': int(f['車両重量'][:-2]), 'turningRadius': float(f['最小回転半径'][:-1]),
            'seats': 5, 'drive': '4WD',
            'powertrain': f"{f['エンジン型式']} {f['総排気量']} {f['最高出力'].split('/')[0]}・{f['トランスミッション']}",
            'tireSize': f['タイヤサイズ(前)'], 'source': url,
            'evidence': {'release': ym, 'fuel': f['使用燃料'], 'officialHeading': heading}}


def main():
    years = tuple(sys.argv[2].split(',')) if len(sys.argv) > 2 else ('2007', '2008')
    assert years and all(re.fullmatch(r'20\d\d', y) for y in years)
    since_override = sys.argv[3] if len(sys.argv) > 3 else None
    rows = [row for model in MODELS for row in index_rows(model, years, since_override)]
    assert len(rows) >= 35, f'official index unexpectedly shrank: {len(rows)}'
    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
        reviewed = list(pool.map(extract, rows))
    assert len(reviewed) == len({row['id'] for row in reviewed})
    destination = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/subaru-legacy-2007-08-reviewed.json')
    destination.write_text(json.dumps(reviewed, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps({'reviewed': len(reviewed), 'byYear': {
        year: sum(row['evidence']['release'].startswith(year) for row in reviewed)
        for year in years}}, ensure_ascii=False))


if __name__ == '__main__':
    main()
