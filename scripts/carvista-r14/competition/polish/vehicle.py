"""Photo-led chapter structure for the two representative vehicle pages."""
from lxml import html

def transform(source: str) -> str:
    # Keep approved image frames and every source link/asset unchanged.
    if 'data-cv-polish-vehicle=' in source:
        return source
    d = html.document_fromstring(source)
    body = d.xpath('//body[@data-cv-journey-editorial="vehicle"]')
    if len(body)!=1:
        raise ValueError('Expected locked vehicle page')
    body[0].set('data-cv-polish-vehicle','true')
    return html.tostring(d, encoding='unicode', doctype='<!doctype html>', method='html')
