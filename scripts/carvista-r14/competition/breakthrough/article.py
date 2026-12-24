"""Single-page editorial addendum: source-confirmed seat counts per row."""
from lxml import html, etree

TOYOTA = 'https://toyota.jp/pages/contents/carlineup/archive/voxy/2022-01/pdf/voxy_main_s_202201_202504.pdf#page=3'
NISSAN = 'https://history.nissan.co.jp/ARCHIVES/PDF/SERENA/C28/20221128/serena_specsheet.pdf#page=2'

def transform(source):
    doc=html.document_fromstring(source,parser=html.HTMLParser(encoding='utf-8',remove_comments=False))
    if doc.xpath('//*[@data-seat-diagram]'):return source
    cards=doc.xpath('//section[contains(@class,"family-seat-decision")]/div[contains(@class,"family-seat-pair")]/div')
    if len(cards)!=2:raise ValueError('Representative seat comparison absent')
    for card,needle,counts,url,name in zip(cards,('ヴォクシー S-G・2WD','セレナ X・FF'),((2,2,3),(2,3,3)),(TOYOTA,NISSAN),('トヨタ 公式カタログ','日産 主要装備一覧')):
        if needle not in card.text_content() or str(sum(counts)) not in card.text_content():raise ValueError('Seat grade or fact changed')
        layout=etree.Element('div',{'class':'family-seat-layout','data-seat-diagram':'source-verified','role':'img','aria-label':f'{needle}：前席{counts[0]}人、2列目{counts[1]}人、3列目{counts[2]}人。縮尺なしの定員模式図。'})
        rows=[]
        for i,count in enumerate(counts):
            row=etree.SubElement(layout,'div',{'class':'family-seat-row','aria-hidden':'true'})
            etree.SubElement(row,'span',{'class':'family-seat-row-label'}).text=f'{i+1}列目'
            seats=etree.SubElement(row,'span',{'class':'family-seat-symbols'})
            pos=(1,3) if count==2 else (1,2,3)
            for j in pos:
                etree.SubElement(seats,'i',{'class':f'family-seat-symbol family-seat-pos-{j}'+(' family-seat-center' if i==1 and j==2 else '')})
            etree.SubElement(row,'b').text=str(count)+'人'
        card.append(layout)
        citation=etree.SubElement(card,'a',{'class':'family-seat-citation','href':url,'target':'_blank','rel':'noopener noreferrer'})
        citation.text=name+'（PDF）'
    pair=cards[0].getparent()
    caption=etree.Element('p',{'class':'family-seat-diagram-caption'});caption.text='座席数の模式図（縮尺なし）。セレナは中央の可動式シートを2列目に置いた場合。座席・通路・荷室の幅や形状は表しません。'
    pair.addnext(caption)
    return html.tostring(doc,encoding='unicode',doctype='<!doctype html>',method='html')
