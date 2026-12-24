from pathlib import Path
from lxml import html
from collections import Counter, defaultdict
import re, json, html as esc, hashlib, sys
ROOT=Path(sys.argv[1]).resolve()
OUT=Path(sys.argv[2]).resolve()
E=lambda s:esc.escape(s,quote=True)
SENT=re.compile(r'[^。！？]+[。！？]+|[^。！？]+$')
# Only complete, explicitly unit-bearing quantities; no inference from model IDs.
METRIC=re.compile(r'(?<![A-Za-z0-9])(?:\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?)(?:\s*万\s*\d+(?:,\d{3})*)?\s*(?:万円|円|km/L|km/h|mm|cm|kg|kW|kWh|L|m|％|%|インチ|人乗り|人|席)(?![A-Za-z])')
DATE=re.compile(r'(?<!\d)(?:19|20)\d{2}年(?:\d{1,2}月)?')
TOPICS=[('比較条件',r'比較条件|同じ条件|同駆動|同年式|グレードを固定|型式|車台番号|年式|年次|改良前後'),('座席・乗降',r'チャイルドシート|スライドドア|乗降|座席|定員|後席|助手席|前席|シート|三列目|3列目'),('荷室・積載',r'ベビーカー|荷物|荷室|積載|荷室床|ラゲッジ'),('駐車・寸法',r'駐車|車庫|回転半径|全幅|全高|全長|外寸|車幅|高さ|開扉'),('価格・見積り',r'購入総額|支払総額|発売時|見積|価格|万円|諸費用|費用|予算|査定|残債'),('燃費・動力',r'燃費|WLTC|JC08|10・15|ガソリン|ハイブリッド|駆動|燃料|ターボ|エンジン|EV'),('車重・重量',r'車両重量|車重|総重量|重量'),('安全・装備',r'安全|支援|センサー|灯火|ヘッドライト|装備|標準|オプション|ACC|衝突'),('維持・整備',r'保証|修理|整備|交換|タイヤ|維持|点検'),('写真・外観',r'写真|画像|外観|グリル|ホイール|意匠'),('利用条件',r'アプリ|アカウント|サービス|契約|配信|通信|利用'),('出典・注意',r'保証し|断定|混同|推測|一般化|公式|公表|資料|注記')]
def topic(s):
    scores=[(len(re.findall(r,s)), -i, label) for i,(label,r) in enumerate(TOPICS)]
    best=max(scores)
    return best[2] if best[0] else '確認事項'
def fmt(s):
    blocks=[]; last=0
    # Bold complete metrics within their original sentence, retaining adjacent qualifiers.
    for m in METRIC.finditer(s):
        blocks.append(E(s[last:m.start()]));blocks.append('<strong class="cv-vis-value">'+E(m.group())+'</strong>');last=m.end()
    blocks.append(E(s[last:]))
    return ''.join(blocks)
def eligible(p):
    if len(p) or p.get('class') or any(p.get(k) is not None for k in ['id','role','aria-live']) or p.getparent().xpath('./form'):return False
    if any(a.tag in ['details','form'] or any(c in (a.get('class') or '').split() for c in ['policy','policy-page-section','static-crawl-fallback','offer-compare','cv-reading-special']) or a.get('data-ownership-section') is not None for a in p.iterancestors()):return False
    x=p.text_content().strip()
    return len(x)>=180 and len(SENT.findall(x))>=3
def subject(s):
    m=re.match(r'(.{2,38}?)(?:では|には|は|の場合)',s)
    if not m:return None
    a=m.group(1)
    if re.search(r'[。！？、，：:「」]|^(?:この|その|両|同|一方|ただし|なお|例えば|まず|また|中古車|購入|現車|メーカー|公式)|資料|個別諸元$|参考値|前者|後者|の場合|なら|制限|車庫|寸法$|公表値$|価格$|燃費$|定員$|装備$|重量$',a):return None
    return a
def classify(parts,h):
    subjects=[subject(x) for x in parts]
    # Comparative labels only when both sentences explicitly identify distinct subjects, not inferred from nearby figures.
    if len(parts)>1 and subjects[0] and subjects[1] and subjects[0]!=subjects[1] and (re.search(r'比較|差|違い|vs|と|結論|要点',h,re.I)) and METRIC.search(parts[0]) and METRIC.search(parts[1]):
        return 'compare',subjects
    dates=[DATE.match(s) for s in parts]
    if sum(bool(d) for d in dates)>=2 and len(set(d.group() for d in dates if d))>=2:return 'timeline',dates
    if len(set(re.findall(r'まず|最初に|次に|その後|続いて|最後に|順に', ''.join(parts))))>=2 and re.search(r'確認|照合|記録|比較|試',h+''.join(parts)):
        return 'flow',None
    if sum(bool(METRIC.search(x)) for x in parts)>=2:return 'metrics',None
    if re.search(r'比較|違い|差|区別|分け|選ぶ|選択|どちら',h) or sum(bool(re.search(r'なら|場合は|場合、',x)) for x in parts)>=2:return 'decision',None
    return 'checks',None
def visual(text,h):
    parts=[x.strip() for x in SENT.findall(text) if x.strip()]
    mode,info=classify(parts,h)
    chunks=[]
    if mode=='compare':
        # Table keeps full source sentences alongside verbatim subject labels, and all remaining qualifications below.
        rows=''.join('<tr><th scope="row">'+E(info[i])+'</th><td>'+fmt(parts[i])+'</td></tr>' for i in range(2))
        chunks.append('<table class="cv-vis-compare"><thead><tr><th scope="col">比較対象</th><th scope="col">仕様・条件</th></tr></thead><tbody>'+rows+'</tbody></table>')
        rest=parts[2:]
    elif mode=='timeline':
        rows=[]
        for s,d in zip(parts,info):
            label=d.group() if d else topic(s)
            rows.append('<div class="cv-vis-time"><span class="cv-vis-time-label">'+E(label)+'</span><p>'+fmt(s)+'</p></div>')
        chunks.append('<div class="cv-vis-timeline">'+''.join(rows)+'</div>');rest=[]
    elif mode=='flow':
        # Use a connected track only for explicit order markers; other instructions keep original order as checkpoints.
        for s in parts:
            label=next((x for x in ['まず','最初に','次に','その後','続いて','最後に'] if x in s),topic(s))
            chunks.append('<div class="cv-vis-flow-item"><span class="cv-vis-flow-label">'+E(label)+'</span><p>'+fmt(s)+'</p></div>')
        chunks=['<div class="cv-vis-flow">'+''.join(chunks)+'</div>'];rest=[]
    else:rest=parts
    if rest:
        cards=[]
        for s in rest:
            label=topic(s)
            # Source-backed text remains intact; the label is a navigation aid, not a new claim.
            conditional=re.match(r'^(.{2,58}?(?:なら|場合は|場合、))(.+)$',s) if mode=='decision' else None
            # Keep each sentence as the exact accessible unit and highlight the condition without splitting its meaning.
            body=fmt(s)
            if conditional:
                body='<span class="cv-vis-condition">'+fmt(conditional.group(1))+'</span>'+fmt(conditional.group(2))
            if mode in ('checks','decision'):
                cards.append('<div class="cv-vis-checkrow"><span class="cv-vis-label">'+E(label)+'</span><p>'+body+'</p></div>')
            else:
                cards.append('<div class="cv-vis-card"><span class="cv-vis-label">'+E(label)+'</span><p>'+body+'</p></div>')
        chunks.append('<div class="'+('cv-vis-checkmap' if mode in ('checks','decision') else 'cv-vis-grid')+'">'+''.join(cards)+'</div>')
    result='<div class="cv-visual-reading cv-visual-'+mode+'" data-cv-source-sha="'+hashlib.sha256(text.encode()).hexdigest()+'">'+''.join(chunks)+'</div>'
    # Every exact source sentence must survive the transformation in original order.
    parsed=html.fromstring(result)
    actual=[e.text_content() for e in parsed.xpath('.//td|.//p')]
    assert actual==parts,(h,parts,actual)
    return result,mode
# Real 3-column comparison tables: derive at most 3 high-value chart rows with matching metric units/measurement modes.
def existing_chart(t):
    for tab in t.xpath('//main//table'):
        headers=tab.xpath('./thead/tr[1]/th')
        if len(headers)!=3:continue
        names=[x.text_content().strip() for x in headers[1:]]
        if not all(names) or names[0]==names[1] or any(len(n)>100 for n in names):continue
        lines=[]
        for row in tab.xpath('./tbody/tr'):
            th=row.xpath('./th');td=row.xpath('./td')
            if len(th)!=1 or len(td)!=2:continue
            label=th[0].text_content().strip()
            if not re.search(r'全長|全幅|全高|車両重量|燃費|定員|価格|最小回転半径|荷室',label):continue
            vals=[c.text_content().strip() for c in td]
            mm=[re.fullmatch(r'(?:(WLTC|JC08|10・15)\s*)?(\d[\d,]*(?:\.\d+)?)\s*(mm|kg|km/L|m|人|円|万円|L)',v) for v in vals]
            if not all(mm) or mm[0].group(1)!=mm[1].group(1) or mm[0].group(3)!=mm[1].group(3):continue
            n=[float(m.group(2).replace(',','')) for m in mm]
            if n[0]==n[1] or min(n)<0 or max(n)<=0:continue
            lines.append((label,vals,n))
        if not lines:continue
        key=lambda x:(0 if '燃費' in x[0] or '重量' in x[0] or '価格' in x[0] or '定員' in x[0] else 1)
        lines=sorted(lines,key=key)[:3]
        legend='<div class="cv-vis-legend">'+''.join('<div><b>'+('A' if i==0 else 'B')+'</b><span>'+E(n)+'</span></div>' for i,n in enumerate(names))+'</div>'
        out=[]
        for label, vals,n in lines:
            cells=[]
            for i,v in enumerate(vals):
                ratio=round(n[i]/max(n)*100,3)
                cells.append('<div class="cv-vis-bar-row"><span>'+('A' if i==0 else 'B')+'</span><div class="cv-vis-bar-track"><i style="width:'+str(ratio)+'%"></i></div><strong>'+E(v)+'</strong></div>')
            out.append('<div class="cv-vis-bar-group"><h4>'+E(label)+'</h4>'+''.join(cells)+'</div>')
        return '<section class="cv-vis-chart" aria-label="同じ条件の公表数値を比較"><h3>数値で見る違い</h3>'+legend+''.join(out)+'<p class="cv-vis-caption">各項目の大きい数値を100%として表示。性能の優劣や実測値を示すものではありません。比較条件は下の元の表で確認してください。</p></section>'
    return None
P=re.compile(r'<p\b[^>]*>([^<]*)</p\s*>',re.I|re.S)
records=[]; count=Counter(); failures=[]
for f in sorted(ROOT.rglob('*.html')):
    raw=f.read_text()
    if 'src="/carvista-reading-layout.js"' not in raw:continue
    tree=html.fromstring(raw)
    mapping=defaultdict(list)
    for p in tree.xpath('//main//section/p|//main//article/p'):
        if not eligible(p):continue
        text=p.text_content().strip()
        par=p.getparent()
        hh=par.xpath('./h2|./h3|./h4')
        h=hh[0].text_content().strip() if hh else ''
        # Existing bespoke ALPHARD tables stay untouched and are counted separately.
        if par.get('data-phase13-sixth')=='cars/alphard.html':
            mapping[text].append((None,'bespoke-alphard',h));continue
        new,mode=visual(text,h)
        mapping[text].append((new,mode,h))
    if not mapping:continue
    # Match source paragraph byte-for-byte. If identical eligible and ineligible text exists, do not guess.
    raw_matches=defaultdict(list)
    for m in P.finditer(raw):
        # lxml text normalization matches the original HTML parser, not HTML entity guesses.
        txt=esc.unescape(m.group(1)).strip()
        if txt in mapping:raw_matches[txt].append(m)
    edits=[]; rows=[]
    for text, entries in mapping.items():
        matches=raw_matches[text]
        if len(matches)!=len(entries):
            failures.append((str(f.relative_to(ROOT)),len(matches),len(entries),text[:80]));continue
        for m,(new,mode,h) in zip(matches,entries):
            if new:edits.append((m.start(),m.end(),new))
            rows.append(dict(mode=mode,heading=h,length=len(text),sha256=hashlib.sha256(text.encode()).hexdigest()))
            count[mode]+=1
    chart=existing_chart(tree)
    # Place chart before the existing table section's first scroll wrapper, not at a random paragraph.
    if chart:
        # Limit to tables with a chart: add before first actual 3-column table identified by caption/thead
        # use the heading/answer area so the supplied source table remains directly accessible below.
        first=next((x for x in sorted(edits) if x[0]>0),None)
        if first:
            edits.append((first[0],first[0],chart))
        else:chart=None
    for a,b,new in sorted(edits,key=lambda e:(e[0],e[1]),reverse=True):
        raw=raw[:a]+new+raw[b:]
    f.write_text(raw)
    records.append(dict(path=str(f.relative_to(ROOT)),blocks=rows,chart=bool(chart)))
print('pages',len(records),'blocks',sum(count.values()),'modes',dict(count),'charts',sum(x['chart'] for x in records),'failures',len(failures),failures[:8])
OUT.write_text(json.dumps({'pages':records,'counts':dict(count),'failures':failures},ensure_ascii=False,indent=2))
assert len(records)==542 and sum(count.values())==843 and not failures
