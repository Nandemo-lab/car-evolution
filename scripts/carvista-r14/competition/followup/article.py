"""Source-bound comparison summary. No invented interior imagery or measurements."""
from lxml import html
import re
def transform(source):
 m=re.search(r'<main\b[^>]*\bdata-family-editorial[^>]*>.*?</main>',source,re.S)
 if not m:raise ValueError('family article main missing')
 root=html.fromstring(m.group())
 visual=root.xpath('./section[@id="family-appearance"]')[0];spec=root.xpath('./section[@id="family-specs"]')[0]
 table=spec.xpath('.//table')[0];row=table.xpath('.//tbody/tr[1]')[0]
 vals=[''.join(e.itertext()).strip() for e in row.xpath('./td')]
 labels=[''.join(e.itertext()).strip() for e in table.xpath('./thead/tr/th[position()>1]')]
 if vals!=['7人','8人'] or not ('S-G' in labels[0] and 'X' in labels[1]):raise ValueError('verified specifications differ; do not infer')
 summary=html.fragment_fromstring('''<section class="family-seat-decision" aria-labelledby="family-seat-title">
 <h2 id="family-seat-title">3列目を使うなら、先に定員を確認</h2>
 <p class="family-seat-scope">2022年発売時・ガソリンFFの代表仕様は定員が異なります。</p>
 <div class="family-seat-pair">
  <div><span>ヴォクシー S-G・2WD</span><strong>7<small>人</small></strong></div>
  <div><span>セレナ X・FF</span><strong>8<small>人</small></strong></div>
 </div>
 <a class="family-seat-source" href="#family-specs">公表寸法・型式・メーカー資料を確認 ↓</a>
 <div class="family-seat-test"><h3>同じ6人が乗る条件で、ここを試す</h3>
 <ol><li><strong>2列目</strong><span>チャイルドシートを付ける</span></li><li><strong>3列目</strong><span>後ろへ移れるか確認</span></li><li><strong>荷室</strong><span>乗車人数と荷物を両立できるか</span></li></ol>
 <p>確認手順の図解です。実車の座席配置図ではありません。通路幅や荷室の実測・優劣は未確認のため、同じ定員・同じ人数の実車で確かめます。</p>
 </div></section>''')
 visual.addnext(summary)
 # Condense redundant top wording while keeping original title, article text,
 # source links and creation-image disclosure in the document.
 return source[:m.start()]+html.tostring(root,encoding='unicode',method='html')+source[m.end():]
