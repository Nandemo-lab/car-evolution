"""Add a route-scoped marker without reserializing the original document."""
import re
def transform(source):
    m=re.search(r'<body\b[^>]*>',source,re.I)
    if not m or 'data-cv-representative="purchase"' not in m.group():
        raise ValueError('purchase route marker missing')
    return source[:m.start()]+m.group()[:-1]+' data-cv-journey="purchase">'+source[m.end():]
