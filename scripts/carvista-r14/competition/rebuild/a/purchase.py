"""Compact decision workspace. Preserve native user inputs, calculation and data."""
from lxml import html

def transform(source):
    d=html.document_fromstring(source)
    main=d.xpath('//main')[0];main.set('data-cv-rebuild-a','')
    header=main.xpath('./header')[0]
    copy=html.Element('div',{'class':'cv-a-buy-intro'})
    for element in header.xpath('./h1|./p'):copy.append(element)
    header.insert(0,copy)
    header.xpath('.//p')[0].text='外観・型式・燃費を比較。購入費と維持費も、自分の条件で試算できます。'
    return html.tostring(d,encoding='unicode',doctype='<!doctype html>',method='html')
