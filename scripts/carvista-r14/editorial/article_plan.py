#!/usr/bin/env python3
"""Article-level evidence selection for CarVista's existing editorial source.

Every selected cell, check and excerpt comes from that article's source DOM.
Hand-edited diagrams use explicit assertions against source passages. No
network, invented facts, unverified imagery or synthetic spec values.
"""
from hashlib import sha256
from pathlib import Path
from collections import Counter
import json,re
from lxml import etree

def txt(e):
    return ' '.join(e.text_content().split())
def norm(s):
    return ' '.join(s.split())
def q(s):
    return re.sub(r'\s+','',s)
def make(tag, parent=None, text=None, **attrs):
    e=etree.Element(tag,{k.rstrip('_').replace('_','-'):str(v) for k,v in attrs.items()})
    if text is not None:e.text=str(text)
    if parent is not None:parent.append(e)
    return e
TOPICS={
 'seating':('定員','座席','席数','乗り','人乗','車いす','乗車','スロープ','シート','後席','福祉','介助'),
 'dimension':('車庫','駐車','全高','全幅','全長','寸法','高さ','幅','小回り','旋回','屋根','ゲート','荷室'),
 'fuel':('燃料','燃費','ハイブリッド','ガソリン','HEV','エンジン','動力','電費','給油','駆動'),
 'cost':('購入','予算','価格','費用','見積','ローン','残価','総額','税','修理','維持'),
 'identity':('型式','年式','世代','初代','前期','後期','改良','発売','外観','見分け','識別','分類'),
 'equipment':('装備','グレード','ライト','照明','ドア','ナビ','電源','安全','HID','ホイール','タイヤ','電動','標準','用品'),
}
SOURCE_SKIP=('公式資料','公式出典','関連','次に','画像と公式','画像の限界','比較に使う画像','メーカー写真','写真の限界','写真と対象','出典','メーカー公式','語句','運営情報')
NUM=re.compile(r'\d[\d,.]*(?:\s*(?:km/L|km／L|km|mm|kg|万円|円|m|L|W|kW|人|名|年|月|％|%|インチ))')
def section_head(n):
    h=n.xpath('./h2[1]') if n is not None else []
    return txt(h[0]) if h else ''
def get_tables(m):
    out=[]
    for pos,t in enumerate(m.xpath('./section//table')):
        sec=t.xpath('ancestor::section[1]')[0]
        rs=[]
        for row in t.xpath('./tr|./thead/tr|./tbody/tr|./tfoot/tr'):
            cells=row.xpath('./th|./td')
            if not cells:continue
            rs.append(([txt(c) for c in cells],all(c.tag=='th' and c.get('scope')!='row' for c in cells)))
        if not rs:continue
        header=rs[0][0] if rs[0][1] else []
        data=[row for row,_ in rs[int(bool(header)):]]
        out.append({'index':pos,'heading':section_head(sec),'columns':header,'rows':data,'node':sec,
                    'notes':[txt(p) for p in sec.xpath('./p') if txt(p)]})
    return out
def topics(title):
    return sorted(TOPICS,key=lambda k:-sum(1 for w in TOPICS[k] if w in title))
def row_score(row, title, keys):
    if not row or not any(row[1:]):return -999
    key=row[0]
    # Prefer title-linked attributes. Numeric values remain in their source
    # rows, with units and full conditions; no extraction across unlike rows.
    score=4*sum(1 for word in TOPICS[keys[0]] if word in key)+sum(2 for word in TOPICS[keys[1]] if word in key)
    score+=5*sum(1 for token in TOPICS[keys[0]] if token in title and token in key)
    vals=row[1:]
    score+=4 if any(NUM.search(v) for v in vals) else 0
    score+=2 if len(vals)>1 and len(set(vals))>1 else 0
    score-=sum(len(v) for v in vals)/120
    if len(key)>40:score-=3
    if any(len(v)>210 for v in vals):score-=5
    return score
def selection(t,title,keys):
    rows=t['rows']; valid=[]
    for i,r in enumerate(rows):
        if len(r)<2 or len(r)>5 or not all(v.strip() for v in r):continue
        if len(r[0])>56 or sum(len(x) for x in r)>375:continue
        # Keep a row's whole cell, not a shortened assertion.
        valid.append((i,r,row_score(r,title,keys)))
    if not valid:return [],-999
    # Stable selection with visible exact values, keep original row ordering.
    n=3 if len(t['columns'])==3 else 2
    if '世代' in t['columns'] and len(valid)<=5:n=len(valid)
    top=sorted(valid,key=lambda x:(-x[2],x[0]))[:n]
    if len(top)==1 and len(valid)>1:top=valid[:2]
    return sorted(top,key=lambda x:x[0]),sum(x[2] for x in top)/len(top)

def manual_plan(title, body, tables):
    """Human-authored editorial arrangements with required findings in body.
    A failed assertion deliberately drops to source-derived presentation and
    marks the exception in the audit; it never silently asserts stale facts.
    """
    spec=None
    if title.startswith('2026年N-BOXスロープの通常とCUSTOM'):
        spec={'key':'nbox-2026-slope-equipment','mode':'price-feature','heading':'同じ駆動で比べると、49万7,500円差',
          'proof':['通常スロープFF1,946,000円','4WD2,078,000円','CUSTOMスロープFF2,443,500円','4WD2,575,500円','497,500円差','左側パワースライドドアが標準','左右パワースライドドア','9インチHonda CONNECTナビ＋ETC2.0はメーカーオプション','LEDバックドアランプ','非課税本体へ消費税を再加算せず','運転席ハイトアジャスター','スーパーフレックススロープ'],
          'prices':[{'label':'通常 FF','value':1946000},{'label':'CUSTOM FF','value':2443500},{'label':'通常 4WD','value':2078000},{'label':'CUSTOM 4WD','value':2575500}],
          'columns':['装備','通常スロープ','CUSTOMスロープ'],
          'rows':[['電動ドア','左側が標準','左右が標準'],['9インチナビ＋ETC2.0','メーカーオプション','標準装備'],['共通の福祉機構','スーパーフレックススロープ・電動ウインチ','スーパーフレックススロープ・電動ウインチ']],
          'note':'2026年7月の発売時・非課税本体。消費税を再加算せず、用品、登録、保険などは別に見積もります。実車のスロープ機構・耐荷重と装備状態は公式資料・現車で確認してください。'}
    elif 'N-BOXスロープ' in title and '4人' in title and '3人' in title and '2026年' in title:
        spec={'key':'nbox-2026-slope-seats','mode':'seat-count','heading':'車いす乗車は「通常席2名＋車いす1名」',
          'proof':['4名（通常時／車いす乗車時3名）','通常席2名＋車いす1名','2列目を格納','通常席4人に車いす席を足さない'],
          'note':'人数の整理図です（実際の座席配置・車いす寸法を表す図ではありません）。対象は2026年7月改良の通常／CUSTOMスロープ。本人の車いすと荷物、固定方法、後方展開を実車で確認。'}
    elif 'N-BOX' in title and '2025年' in title and '2026年' in title and 'スロープ' in title:
        spec={'key':'nbox-slope-year-price','mode':'year-price','heading':'同じ駆動でも、年次で本体価格が異なる',
          'proof':['1,915,000円','2,036,000円','2,153,000円','2,274,000円','1,946,000円','2,078,000円','2,443,500円','2,575,500円','通常FF31,000円／4WD42,000円','CUSTOM FF290,500円／4WD301,500円'],
          'columns':['候補','2025年4月発売時','2026年7月発売時','本体差'],
          'rows':[['通常 FF','1,915,000円','1,946,000円','31,000円'],['通常 4WD','2,036,000円','2,078,000円','42,000円'],['CUSTOM FF','2,153,000円','2,443,500円','290,500円'],['CUSTOM 4WD','2,274,000円','2,575,500円','301,500円']],
          'note':'消費税非課税の発売時本体価格です。装備・改良・価格時点が異なるため、装置単体の価格や中古相場としては扱いません。'}
    elif title.startswith('N-BOXの型式・年式一覧'):
        spec={'key':'nbox-generation-code','mode':'image-timeline','heading':'発売月と末尾の型式で3世代を確認',
          'proof':['2011年12月','2017年9月','2023年10月','JF1','JF2','JF3','JF4','JF5','JF6'],
          'timeline':[{'name':'初代','date':'2011年12月','ff':'JF1','four':'JF2','image':'/images/cars/n-box/gen1-2011.webp'},
                      {'name':'2代目','date':'2017年9月','ff':'JF3','four':'JF4','image':'/images/cars/n-box/gen2-2017.webp'},
                      {'name':'3代目','date':'2023年10月','ff':'JF5','four':'JF6','image':'/images/cars/n-box/gen3-2023.webp'}],
          'note':'各世代の国内発売月。制作ビジュアルは外観の参考で、型式・改良前後・装備の証明には使えません。発売時期、初度登録、製造時期は一致しない場合があります。'}
    elif 'ヴォクシー' in title and '2010年' in title and 'EDGE' in title:
        spec={'key':'voxy-2010-gs','mode':'spec-compare','heading':'8人乗りはZ G’s。ZS系は7人乗り',
          'proof':['Z G’s・2010年6月','FF・8人、1600kg','HIDはオプション','16インチアルミ標準','261.5万円','ZS G’s・2010年6月','FF・7人、1610kg','HID標準','283.5万円','ZS G’s EDGE・2010年6月','FF・7人、1620kg','18インチアルミ標準','315万円','JC08 13.6km/L','4640×1720×1820mm'],
          'columns':['確認項目','Z G’s','ZS G’s','ZS G’s EDGE'],
          'rows':[['乗車定員','8人','7人','7人'],['HID','オプション','標準','標準'],['アルミ','16インチ','16インチ','18インチ'],['発売時の新車価格','261.5万円','283.5万円','315万円']],
          'note':'2010年6月・FFの3仕様。全長×全幅×全高は共通4640×1720×1820mm、JC08公表燃費13.6km/L。年次・定員・実車装備は書面と現物を照合。中古相場ではありません。'}
    elif 'ヴォクシー' in title and '型式' in title and '80系' in title and '90系' in title:
        spec={'key':'voxy-80-90-code','mode':'dual-code','heading':'80系・90系は動力と駆動で区別',
          'proof':['ZRR80G／ZRR80W','ZRR85G／ZRR85W','ZWR80G','2014年資料には設定なし','MZRA90W','MZRA95W','ZWR90W','ZWR95W（E-Four）'],
          'groups':[{'name':'80系（2014年発売資料）','columns':['動力','2WD（FF）','4WD'],'rows':[['ガソリン','ZRR80G／ZRR80W','ZRR85G／ZRR85W'],['ハイブリッド','ZWR80G','2014年資料には設定なし']]},
                     {'name':'90系（2023年11月資料）','columns':['動力','2WD（FF）','4WD'],'rows':[['ガソリン','MZRA90W','MZRA95W'],['ハイブリッド','ZWR90W','ZWR95W（E-Four）']]}],
          'note':'トヨタの2014年・2023年資料の記載範囲。全期間・全仕様の網羅表ではなく、登録月から製造時期を確定できません。'}
    elif title.startswith('ヴォクシー90系S-G・S-Z'):
        spec={'key':'voxy-90-grade-seat','mode':'spec-compare','heading':'2022年発売時、8人乗りを選べる仕様はここ',
          'proof':['S-Zはガソリン2WD／4WDもハイブリッド2WD／E-Fourも7人乗り','S-Gはガソリン2WD／4WDとハイブリッド2WDに7人・8人乗り','ハイブリッドE-Fourは7人乗り','S-Gには7人乗りと8人乗りの個別仕様','S-Zの掲載仕様は7人乗り'],
          'columns':['動力・駆動','S-G','S-Z'],
          'rows':[['ガソリン 2WD／4WD','7・8人','7人'],['ハイブリッド 2WD','7・8人','7人'],['ハイブリッド E-Four','7人','7人']],
          'note':'トヨタの2022年発売時仕様表。2026年5月改良後のハイブリッドFFは別の資料・表で確認します。購入車の定員は車検証で確定し、チャイルドシートを置いた実車で通路と座席を試してください。'}
    elif title.startswith('シエンタ10系ハイブリッドXの5人乗り・7人乗り'):
        spec={'key':'sienta-10-5-7-seat','mode':'spec-compare','heading':'同じ車体サイズ。5人か7人かは使い方で決める',
          'proof':['5人乗りは発売時本体価格238万円、1330kg・WLTC 28.8km/L','7人乗りは242万円、1350kg・28.5km/L','4260×1695×1695mm','公表室内長は2030/2545mm','515mm差をそのまま荷室長'],
          'columns':['確認項目','5人乗り','7人乗り'],
          'rows':[['発売時本体価格','238万円','242万円'],['車両重量','1330kg','1350kg'],['WLTC公表燃費','28.8km/L','28.5km/L'],['公表室内長','2030mm','2545mm']],
          'note':'2022年8月 ハイブリッドX・FF。同じ型式や外寸でも座席配置が異なり、公表室内長の差を荷室長の差と読みません。発売時本体価格は中古相場ではありません。'}
    elif title.startswith('2025年ステップワゴンAIR EX'):
        spec={'key':'stepwgn-air-ex-seats','mode':'spec-compare','heading':'7人・8人の選択肢を、動力・駆動で確認',
          'proof':['FF7人3,543,100円','4WD7人3,763,100円','4WD8人3,785,100円','FF7人3,938,000円','8人3,960,000円','e:HEV 4WDやガソリンFF8人をこの表へ補いません','22,000円','2列目オットマンはキャプテンシート用'],
          'columns':['2025年発売時 AIR EX','7人乗り','8人乗り'],
          'rows':[['ガソリン FF','3,543,100円','掲載なし'],['ガソリン 4WD','3,763,100円','3,785,100円'],['e:HEV FF','3,938,000円','3,960,000円']],
          'note':'Hondaの2025年発売価格表。掲載のない仕様は推測で補いません。同じ動力・駆動での8人仕様の本体差は22,000円。2列目オットマンはキャプテンシート用、8人ベンチの装備ではありません。'}
    elif title.startswith('RAV4 50系2019年型XとG Z package'):
        spec={'key':'rav4-2019-4wd-choice','mode':'spec-compare','heading':'同じ4WDでも、駆動機構と駐車支援に違い',
          'proof':['X・4WD 2,835,000円','3,348,000円','差513,000円','Xはダイナミックトルクコントロール4WD','G“Z package”はダイナミックトルクベクタリングAWD','Xは17インチ','G“Z package”は19インチ','パーキングサポートブレーキはG“Z package”標準、Xはメーカーオプション設定'],
          'columns':['比較項目','X 4WD','G“Z package”'],
          'rows':[['駆動機構','ダイナミックトルクコントロール4WD','ダイナミックトルクベクタリングAWD'],['純正タイヤ','17インチ','19インチ'],['パーキングサポートブレーキ','メーカーオプション','標準'],['発売時本体価格','2,835,000円','3,348,000円']],
          'note':'2019年4月発売時の2.0Lガソリン4WD。価格差513,000円は北海道・沖縄価格や諸費用を含みません。安全支援の装着と作動条件は年式の公式資料と現車確認が必要です。'}
    elif 'ヴォクシー' in title and '90系' in title and 'ガソリン' in title and 'ハイブリッド' in title and '約8.4年' in body:
        spec={'key':'voxy-90-gas-hybrid','mode':'spec-compare','heading':'燃料費だけで35万円差を埋める試算は約8.4年',
          'proof':['6BA-MZRA90W','6AA-ZWR90W','35万円','燃料180円/L','年1万km','約8.4年','15.0 km/L','23.0 km/L'],
          'columns':['確認項目','2022年1月 S-Z ガソリン 2WD・7人','2022年1月 ハイブリッド S-Z 2WD・7人'],
          'rows':[['WLTC公表燃費','15.0 km/L','23.0 km/L'],['型式','6BA-MZRA90W','6AA-ZWR90W']],
          'note':'発売時本体差と公表WLTCを使う限られた試算（燃料180円/L・年1万km）。実燃費、保険・税・整備、実際の見積や中古価格は別途比較します。'}
    if spec:
        missing=[s for s in spec['proof'] if q(s) not in q(body)]
        if missing:return None,{'key':spec['key'],'missing':missing}
        if spec['mode']=='image-timeline':
            # Registry must actually include generation assets. Source files
            # are checked at review/build time, not assumed from filenames.
            repo=Path(__file__).resolve().parents[3]
            registry=repo/'src/n-box-generations.js'
            known=registry.read_text() if registry.exists() else ''
            missing=[i['image'] for i in spec['timeline'] if i['image'] not in known or not (repo/'public'/i['image'][1:]).is_file()]
            if missing:return None,{'key':spec['key'],'missingImageRegistry':missing}
        return spec,None
    return None,None

def compile_plan(m):
    title=txt(m.xpath('./header/h1')[0]);body=txt(m)
    answer=m.xpath('./section[contains(concat(" ",normalize-space(@class)," ")," guide-answer ")]')[0]
    answer_text=[txt(p) for p in answer.xpath('./p|./strong|./div') if txt(p)]
    tables=get_tables(m)
    keys=topics(title)
    manual,failed=manual_plan(title,body,tables)
    plan={'title':title,'topic':keys[0],'source_hash':sha256(body.encode()).hexdigest(),
          'conclusion':answer_text,
          'heading_count':len(m.xpath('./section/h2')),
          'source_tables':len(tables),
          'existing_numeric_visuals':[{'heading':txt(f.xpath('.//strong')[0]) if f.xpath('.//strong') else f.get('aria-label',''),'rows':[txt(li) for li in f.xpath('.//li')],'note':txt(f.xpath('./figcaption')[0]) if f.xpath('./figcaption') else ''} for f in answer.xpath('./figure[@data-cv-phase2-visual]')],
          'images':[{'src':i.get('src'),'alt':i.get('alt','')} for i in m.xpath('.//img') if i.get('src')],
          'sources':[{'href':a.get('href'),'label':txt(a)} for a in m.xpath('.//ul[contains(concat(" ",normalize-space(@class)," ")," sources ")]//a[@href]')],
          'action_links':[{'href':a.get('href'),'label':txt(a)} for a in m.xpath('.//*[contains(concat(" ",normalize-space(@class)," ")," guide-actions ")]//a[@href]')],
          'review':'hands-on-editorial' if manual else 'automated-source-content-analysis'}
    if manual:plan.update(manual);return plan
    if failed:plan['manual_validation_failure']=failed
    candidates=[]
    for t in tables:
        selected,score=selection(t,title,keys)
        # Prefer comparative numeric tables rather than ancillary action lists.
        if t['columns'] and len(t['columns'])>=3:score+=3
        if selected:candidates.append((score,t,selected))
    if candidates:
        _,t,rows=max(candidates,key=lambda z:z[0])
        cols=t['columns']
        chosen=[r for _,r,_ in rows]
        same_width=bool(cols) and all(len(r)==len(cols) for r in chosen)
        # Wide tables often include detailed references/official links.
        # A compact fact layout preserves text of all selected cells rather
        # than stretching a 5-column grid beyond a mobile viewport.
        mode='numeric-compare' if same_width and 3<=len(cols)<=4 and all(len(x)<85 for r in chosen for x in r) and any(NUM.search(x) for r in chosen for x in r[1:]) else ('paired-table' if same_width and 3<=len(cols)<=4 and all(len(x)<85 for r in chosen for x in r) else 'fact-pairs')
        if same_width and '世代' in cols and len(chosen)<=5:mode='source-timeline'
        plan.update({'mode':mode,'heading':t['heading'] or '比較で確認すること','table_index':t['index'],
            'columns':cols,'rows':chosen,'selected_row_indices':[i for i,_,_ in rows],
            'source_note':next((n for n in t['notes'] if len(n)<=230),''),
            'source_section':t['heading']})
        return plan
    # No suitable tabular evidence: expose actual ordered checks, or
    # distinct article-specific headings and short complete sentence excerpts.
    for ol in m.xpath('./section//ol'):
        steps=[txt(li) for li in ol.xpath('./li') if txt(li)]
        if 2<=len(steps)<=6 and all(len(s)<=230 for s in steps):
            sec=ol.xpath('ancestor::section[1]')[0]
            plan.update({'mode':'decision-flow','heading':section_head(sec) or '確認する順番','steps':steps,'source_section':section_head(sec)})
            return plan
    cards=[]
    for sec in m.xpath('./section'):
        head=section_head(sec)
        if not head or sec is answer or any(x in head for x in SOURCE_SKIP):continue
        if sec.xpath('./p'):
            for p in sec.xpath('./p'):
                whole=txt(p)
                # A complete sentence, including its punctuation, only.
                end=whole.find('。')
                quote=whole[:end+1] if end>=0 else whole
                if 12<=len(quote)<=175 and '照合済み制作画像はありません' not in quote:cards.append([head,quote]);break
        if len(cards)==3:break
    if cards:plan.update({'mode':'decision-notes','heading':'この記事の確認ポイント','rows':cards})
    else:plan.update({'mode':'context-only','heading':'本文で確認できる内容','rows':[]})
    return plan

def render_table(parent,columns,rows):
    table=make('table',parent,class_='cv14-evidence-table')
    if columns:
        thead=make('thead',table); tr=make('tr',thead)
        for col in columns:make('th',tr,col,scope='col')
    tbody=make('tbody',table)
    for row in rows:
        tr=make('tr',tbody)
        make('th',tr,row[0],scope='row')
        for i,cell in enumerate(row[1:],1):make('td',tr,cell,data_col=columns[i] if i<len(columns) else '')
    return table

def render_plan(plan):
    mode=plan['mode']
    if mode=='context-only':return None
    section=make('section',class_='cv14-evidence cv14-evidence--'+mode,data_cv14_added='',aria_label=plan['heading'])
    make('h2',section,plan['heading'])
    if mode=='price-feature':
        grid=make('div',section,class_='cv14-price-chart')
        maximum=max(i['value'] for i in plan['prices'])
        for i in plan['prices']:
            item=make('div',grid,class_='cv14-price-row')
            make('span',item,i['label'],class_='cv14-price-label')
            make('strong',item,f"{i['value']:,}円")
            rail=make('div',item,class_='cv14-price-track',aria_hidden='true')
            make('span',rail,style=f"width:{i['value']/maximum*100:.2f}%")
        render_table(section,plan['columns'],plan['rows'])
    elif mode=='seat-count':
        grid=make('div',section,class_='cv14-seat-pair')
        for label,number,names in [('通常時','4名',['通常席','通常席','通常席','通常席']),('車いす乗車時','3名',['通常席','通常席','車いす'])]:
            card=make('div',grid,class_='cv14-seat-count')
            make('h3',card,label)
            make('strong',card,number,class_='cv14-seat-number')
            group=make('div',card,class_='cv14-seat-grid')
            for name in names:make('span',group,name,class_='cv14-seat-person'+(' cv14-wheelchair' if name=='車いす' else ''))
    elif mode=='image-timeline':
        grid=make('ol',section,class_='cv14-model-timeline')
        for i in plan['timeline']:
            card=make('li',grid)
            make('span',card,i['date'],class_='cv14-timeline-date')
            make('img',card,src=i['image'],alt=i['name']+'の制作ビジュアル',width='1408',height='668',loading='lazy',decoding='async')
            make('h3',card,i['name'])
            key=make('dl',card,class_='cv14-model-codes')
            for k,v in [('FF',i['ff']),('4WD',i['four'])]:
                make('dt',key,k);make('dd',key,v)
    elif mode=='dual-code':
        grid=make('div',section,class_='cv14-evidence-pair')
        for g in plan['groups']:
            box=make('div',grid)
            make('h3',box,g['name'])
            render_table(box,g['columns'],g['rows'])
    elif mode in {'numeric-compare','paired-table','spec-compare','year-price','source-timeline'}:
        render_table(section,plan['columns'],plan['rows'])
    elif mode=='decision-flow':
        ol=make('ol',section,class_='cv14-decision-flow')
        for step in plan['steps']:make('li',ol,step)
    elif mode in {'fact-pairs','decision-notes'}:
        dl=make('dl',section,class_='cv14-fact-pairs')
        cols=plan.get('columns',[])
        for row in plan['rows']:
            item=make('div',dl)
            make('dt',item,row[0])
            dd=make('dd',item)
            for k,value in enumerate(row[1:],1):
                if len(row)>2 and len(cols)>k:make('span',dd,cols[k],class_='cv14-fact-label')
                make('p',dd,value)
    note=plan.get('note') or plan.get('source_note') or '本文の記載から抜粋した確認ポイントです。詳細な条件・出典は記事後半で確認できます。'
    make('p',section,note,class_='cv14-evidence-note')
    return section
