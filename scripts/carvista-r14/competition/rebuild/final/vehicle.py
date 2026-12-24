"""New vehicle chapter model using the native, hydrated components."""
from lxml import html
def transform(source):
    doc=html.document_fromstring(source,parser=html.HTMLParser(encoding='utf-8',remove_comments=False))
    body=doc.find('body')
    if body.get('data-cv-rebuild-vehicle') is not None:return source
    body.set('data-cv-rebuild-vehicle','')
    return html.tostring(doc,encoding='unicode',doctype='<!doctype html>',method='html')
